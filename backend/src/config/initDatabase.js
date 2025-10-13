const { sequelize } = require('./database');
const UserRegistration = require('../models/UserRegistration');

// Synchroniser les modèles avec la base de données
const syncDatabase = async () => {
  try {
    console.log('🔄 Synchronisation de la base de données...');
    
    // Forcer la synchronisation (supprime et recrée les tables)
    await sequelize.sync({ force: true });
    
    console.log('✅ Base de données synchronisée avec succès');
    
    // Créer un utilisateur de test
    try {
      const testUser = await UserRegistration.createUser({
        email: 'test@publish3d.com',
        password: 'Test123!',
        displayName: 'Utilisateur Test',
        rgpdConsent: true
      });
      
      console.log('✅ Utilisateur de test créé:', testUser.email);
    } catch (error) {
      console.log('ℹ️ Utilisateur de test déjà existant ou erreur:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la synchronisation:', error);
    throw error;
  }
};

// Fonction pour arrêter proprement la connexion
const closeConnection = async () => {
  try {
    await sequelize.close();
    console.log('✅ Connexion à la base de données fermée');
  } catch (error) {
    console.error('❌ Erreur lors de la fermeture:', error);
  }
};

module.exports = { syncDatabase, closeConnection };
