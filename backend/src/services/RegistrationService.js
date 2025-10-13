const UserRegistration = require('../models/UserRegistration');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class RegistrationService {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h';
  }

  /**
   * Créer un nouvel utilisateur
   */
  async createUser(userData) {
    try {
      const { email, password, displayName, rgpdConsent } = userData;

      // Validation des données
      this.validateUserData({ email, password, displayName, rgpdConsent });

      // Créer l'utilisateur
      const user = await UserRegistration.createUser({
        email,
        password,
        displayName,
        rgpdConsent
      });

      // Générer un token JWT
      const token = this.generateToken(user);

      return {
        success: true,
        user: user.toJSON(),
        token,
        message: 'Compte créé avec succès'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Erreur lors de la création du compte'
      };
    }
  }

  /**
   * Authentifier un utilisateur
   */
  async authenticateUser(email, password) {
    try {
      // Trouver l'utilisateur par email
      const user = await UserRegistration.findByEmail(email);
      if (!user) {
        return {
          success: false,
          error: 'Email ou mot de passe incorrect',
          message: 'Identifiants invalides'
        };
      }

      // Vérifier le statut du compte
      if (user.status !== 'active') {
        return {
          success: false,
          error: 'Compte non actif',
          message: 'Votre compte n\'est pas encore activé'
        };
      }

      // Vérifier le mot de passe
      const isPasswordValid = await user.validatePassword(password);
      if (!isPasswordValid) {
        return {
          success: false,
          error: 'Email ou mot de passe incorrect',
          message: 'Identifiants invalides'
        };
      }

      // Mettre à jour la dernière connexion
      await user.update({ lastLoginAt: new Date() });

      // Générer un token JWT
      const token = this.generateToken(user);

      return {
        success: true,
        user: user.toJSON(),
        token,
        message: 'Connexion réussie'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Erreur lors de l\'authentification'
      };
    }
  }

  /**
   * Vérifier un token JWT
   */
  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret);
      const user = await UserRegistration.findByPk(decoded.userId);
      
      if (!user || user.status !== 'active') {
        return {
          success: false,
          error: 'Token invalide',
          message: 'Session expirée'
        };
      }

      return {
        success: true,
        user: user.toJSON(),
        message: 'Token valide'
      };
    } catch (error) {
      return {
        success: false,
        error: 'Token invalide',
        message: 'Session expirée'
      };
    }
  }

  /**
   * Générer un token JWT
   */
  generateToken(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      displayName: user.displayName
    };

    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn,
      issuer: 'publish3d',
      audience: 'publish3d-users'
    });
  }

  /**
   * Valider les données utilisateur
   */
  validateUserData({ email, password, displayName, rgpdConsent }) {
    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      throw new Error('Email invalide');
    }

    // Validation mot de passe
    if (!password || password.length < 8) {
      throw new Error('Le mot de passe doit contenir au moins 8 caractères');
    }

    // Validation nom d'affichage
    if (!displayName || displayName.trim().length < 2 || displayName.trim().length > 50) {
      throw new Error('Le nom d\'affichage doit contenir entre 2 et 50 caractères');
    }

    // Validation consentement RGPD
    if (!rgpdConsent) {
      throw new Error('Le consentement RGPD est obligatoire');
    }
  }

  /**
   * Générer un token de réinitialisation de mot de passe
   */
  async generatePasswordResetToken(email) {
    try {
      const user = await UserRegistration.findByEmail(email);
      if (!user) {
        return {
          success: false,
          error: 'Utilisateur non trouvé',
          message: 'Aucun compte associé à cet email'
        };
      }

      // Générer un token sécurisé
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetExpires = new Date(Date.now() + 3600000); // 1 heure

      await user.update({
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires
      });

      return {
        success: true,
        resetToken,
        message: 'Token de réinitialisation généré'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Erreur lors de la génération du token'
      };
    }
  }

  /**
   * Réinitialiser le mot de passe
   */
  async resetPassword(token, newPassword) {
    try {
      const user = await UserRegistration.findOne({
        where: {
          passwordResetToken: token,
          passwordResetExpires: {
            [require('sequelize').Op.gt]: new Date()
          }
        }
      });

      if (!user) {
        return {
          success: false,
          error: 'Token invalide ou expiré',
          message: 'Le lien de réinitialisation n\'est plus valide'
        };
      }

      // Valider le nouveau mot de passe
      if (!newPassword || newPassword.length < 8) {
        return {
          success: false,
          error: 'Le mot de passe doit contenir au moins 8 caractères',
          message: 'Mot de passe invalide'
        };
      }

      // Mettre à jour le mot de passe
      await user.update({
        password: newPassword,
        passwordResetToken: null,
        passwordResetExpires: null
      });

      return {
        success: true,
        message: 'Mot de passe réinitialisé avec succès'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        message: 'Erreur lors de la réinitialisation du mot de passe'
      };
    }
  }
}

module.exports = new RegistrationService();
