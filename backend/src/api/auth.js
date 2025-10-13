const express = require('express');
const router = express.Router();
const RegistrationService = require('../services/RegistrationService');
const { authenticateToken } = require('../middleware/auth');

/**
 * @route GET /api/auth/me
 * @desc Obtenir les informations de l'utilisateur connecté
 * @access Private
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    res.status(200).json({
      success: true,
      user: user,
      message: 'Informations utilisateur récupérées'
    });
  } catch (error) {
    console.error('Get user info error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route POST /api/auth/refresh
 * @desc Rafraîchir le token JWT
 * @access Private
 */
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    // Générer un nouveau token
    const newToken = RegistrationService.generateToken(user);
    
    res.status(200).json({
      success: true,
      token: newToken,
      user: user,
      message: 'Token rafraîchi avec succès'
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route POST /api/auth/logout
 * @desc Déconnecter l'utilisateur
 * @access Private
 */
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // Pour JWT, la déconnexion se fait côté client
    // On pourrait implémenter une blacklist de tokens ici
    
    res.status(200).json({
      success: true,
      message: 'Déconnexion réussie'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route PUT /api/auth/profile
 * @desc Mettre à jour le profil utilisateur
 * @access Private
 */
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { displayName, preferences } = req.body;
    const userId = req.user.id;
    
    const UserRegistration = require('../models/UserRegistration');
    const user = await UserRegistration.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
        error: 'Compte introuvable'
      });
    }
    
    // Mettre à jour les champs autorisés
    const updateData = {};
    if (displayName) {
      updateData.displayName = displayName;
    }
    if (preferences) {
      updateData.preferences = { ...user.preferences, ...preferences };
    }
    
    await user.update(updateData);
    
    res.status(200).json({
      success: true,
      user: user.toJSON(),
      message: 'Profil mis à jour avec succès'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route PUT /api/auth/password
 * @desc Changer le mot de passe
 * @access Private
 */
router.put('/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Données manquantes',
        error: 'Mot de passe actuel et nouveau mot de passe requis'
      });
    }
    
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe invalide',
        error: 'Le nouveau mot de passe doit contenir au moins 8 caractères'
      });
    }
    
    const UserRegistration = require('../models/UserRegistration');
    const user = await UserRegistration.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
        error: 'Compte introuvable'
      });
    }
    
    // Vérifier le mot de passe actuel
    const isCurrentPasswordValid = await user.validatePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Mot de passe actuel incorrect',
        error: 'Le mot de passe actuel ne correspond pas'
      });
    }
    
    // Mettre à jour le mot de passe
    await user.update({ password: newPassword });
    
    res.status(200).json({
      success: true,
      message: 'Mot de passe modifié avec succès'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route DELETE /api/auth/account
 * @desc Supprimer le compte utilisateur
 * @access Private
 */
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    const { password } = req.body;
    const userId = req.user.id;
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe requis',
        error: 'Confirmez votre mot de passe pour supprimer le compte'
      });
    }
    
    const UserRegistration = require('../models/UserRegistration');
    const user = await UserRegistration.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
        error: 'Compte introuvable'
      });
    }
    
    // Vérifier le mot de passe
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Mot de passe incorrect',
        error: 'Le mot de passe ne correspond pas'
      });
    }
    
    // Supprimer le compte
    await user.destroy();
    
    res.status(200).json({
      success: true,
      message: 'Compte supprimé avec succès'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

module.exports = router;
