const express = require('express');
const router = express.Router();
const RegistrationService = require('../services/RegistrationService');
const { validateRegistration, validateLogin } = require('../middleware/validation');

/**
 * @route POST /api/registration/register
 * @desc Créer un nouveau compte utilisateur
 * @access Public
 */
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const { email, password, displayName, rgpdConsent } = req.body;

    const result = await RegistrationService.createUser({
      email,
      password,
      displayName,
      rgpdConsent
    });

    if (result.success) {
      res.status(201).json({
        success: true,
        message: result.message,
        user: result.user,
        token: result.token
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route POST /api/registration/login
 * @desc Authentifier un utilisateur
 * @access Public
 */
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await RegistrationService.authenticateUser(email, password);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        user: result.user,
        token: result.token
      });
    } else {
      res.status(401).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route POST /api/registration/verify-token
 * @desc Vérifier la validité d'un token
 * @access Public
 */
router.post('/verify-token', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token manquant',
        error: 'Token requis'
      });
    }

    const result = await RegistrationService.verifyToken(token);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        user: result.user
      });
    } else {
      res.status(401).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route POST /api/registration/forgot-password
 * @desc Demander une réinitialisation de mot de passe
 * @access Public
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email manquant',
        error: 'Email requis'
      });
    }

    const result = await RegistrationService.generatePasswordResetToken(email);

    if (result.success) {
      // En production, envoyer l'email avec le token
      // Pour le MVP, on retourne le token (à ne pas faire en production)
      res.status(200).json({
        success: true,
        message: 'Instructions de réinitialisation envoyées',
        resetToken: result.resetToken // À retirer en production
      });
    } else {
      res.status(404).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route POST /api/registration/reset-password
 * @desc Réinitialiser le mot de passe
 * @access Public
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Données manquantes',
        error: 'Token et nouveau mot de passe requis'
      });
    }

    const result = await RegistrationService.resetPassword(token, newPassword);

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

/**
 * @route GET /api/registration/check-email/:email
 * @desc Vérifier si un email est déjà utilisé
 * @access Public
 */
router.get('/check-email/:email', async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email manquant',
        error: 'Email requis'
      });
    }

    const UserRegistration = require('../models/UserRegistration');
    const existingUser = await UserRegistration.findByEmail(email);

    res.status(200).json({
      success: true,
      available: !existingUser,
      message: existingUser ? 'Email déjà utilisé' : 'Email disponible'
    });
  } catch (error) {
    console.error('Check email error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur',
      error: 'Une erreur inattendue s\'est produite'
    });
  }
});

module.exports = router;
