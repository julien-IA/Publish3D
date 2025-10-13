const { body, validationResult } = require('express-validator');

/**
 * Middleware de validation pour l'inscription
 */
const validateRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre'),
  
  body('displayName')
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Le nom d\'affichage doit contenir entre 2 et 50 caractères'),
  
  body('rgpdConsent')
    .isBoolean()
    .equals(true)
    .withMessage('Le consentement RGPD est obligatoire'),

  // Middleware de gestion des erreurs
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }
    next();
  }
];

/**
 * Middleware de validation pour la connexion
 */
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email invalide'),
  
  body('password')
    .notEmpty()
    .withMessage('Mot de passe requis'),

  // Middleware de gestion des erreurs
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }
    next();
  }
];

/**
 * Middleware de validation pour la réinitialisation de mot de passe
 */
const validatePasswordReset = [
  body('token')
    .notEmpty()
    .withMessage('Token de réinitialisation requis'),
  
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('Le nouveau mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le nouveau mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre'),

  // Middleware de gestion des erreurs
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }
    next();
  }
];

/**
 * Middleware de validation pour la mise à jour du profil
 */
const validateProfileUpdate = [
  body('displayName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Le nom d\'affichage doit contenir entre 2 et 50 caractères'),
  
  body('preferences')
    .optional()
    .isObject()
    .withMessage('Les préférences doivent être un objet'),

  // Middleware de gestion des erreurs
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }
    next();
  }
];

/**
 * Middleware de validation pour le changement de mot de passe
 */
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Mot de passe actuel requis'),
  
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('Le nouveau mot de passe doit contenir au moins 8 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le nouveau mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre'),

  // Middleware de gestion des erreurs
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Données de validation invalides',
        errors: errors.array()
      });
    }
    next();
  }
];

/**
 * Middleware de validation générique
 */
const validateRequest = (validations) => {
  return [
    ...validations,
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Données de validation invalides',
          errors: errors.array()
        });
      }
      next();
    }
  ];
};

module.exports = {
  validateRegistration,
  validateLogin,
  validatePasswordReset,
  validateProfileUpdate,
  validatePasswordChange,
  validateRequest
};
