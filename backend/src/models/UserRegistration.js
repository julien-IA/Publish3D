const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const UserRegistration = sequelize.define('UserRegistration', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
      notEmpty: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [8, 128], // Minimum 8 caractères
      notEmpty: true
    }
  },
  displayName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [2, 50], // Entre 2 et 50 caractères
      notEmpty: true
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'active', 'suspended'),
    defaultValue: 'pending'
  },
  emailVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  emailVerificationToken: {
    type: DataTypes.STRING,
    allowNull: true
  },
  passwordResetToken: {
    type: DataTypes.STRING,
    allowNull: true
  },
  passwordResetExpires: {
    type: DataTypes.DATE,
    allowNull: true
  },
  lastLoginAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  rgpdConsent: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    validate: {
      isTrue(value) {
        if (!value) {
          throw new Error('RGPD consent is required');
        }
      }
    }
  },
  rgpdConsentDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  preferences: {
    type: DataTypes.JSON,
    defaultValue: {
      language: 'fr',
      notifications: true,
      privacy: 'public'
    }
  }
}, {
  tableName: 'user_registrations',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      // Hacher le mot de passe avant la création
      if (user.password) {
        const saltRounds = 12;
        user.password = await bcrypt.hash(user.password, saltRounds);
      }
      
      // Définir la date de consentement RGPD
      if (user.rgpdConsent) {
        user.rgpdConsentDate = new Date();
      }
    },
    beforeUpdate: async (user) => {
      // Hacher le mot de passe si il a été modifié
      if (user.changed('password') && user.password) {
        const saltRounds = 12;
        user.password = await bcrypt.hash(user.password, saltRounds);
      }
    }
  }
});

// Méthodes d'instance
UserRegistration.prototype.validatePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

UserRegistration.prototype.toJSON = function() {
  const values = { ...this.get() };
  // Ne jamais exposer le mot de passe dans les réponses JSON
  delete values.password;
  delete values.emailVerificationToken;
  delete values.passwordResetToken;
  return values;
};

// Méthodes statiques
UserRegistration.findByEmail = function(email) {
  return this.findOne({ where: { email: email.toLowerCase() } });
};

UserRegistration.createUser = async function(userData) {
  const { email, password, displayName, rgpdConsent } = userData;
  
  // Vérifier que l'email n'existe pas déjà
  const existingUser = await this.findByEmail(email);
  if (existingUser) {
    throw new Error('Un compte avec cet email existe déjà');
  }
  
  // Créer l'utilisateur
  const user = await this.create({
    email: email.toLowerCase(),
    password,
    displayName,
    rgpdConsent,
    status: 'active' // Pour le MVP, on active directement
  });
  
  return user;
};

module.exports = UserRegistration;
