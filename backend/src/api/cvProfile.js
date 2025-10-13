import express from 'express';
import { CVService } from '../services/CVService.js';
import { authenticateToken as auth } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

const cvService = new CVService();

/**
 * @route GET /api/cv-profile
 * @desc Récupérer le profil CV de l'utilisateur connecté
 * @access Private
 */
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cvProfile = await cvService.getCVProfileByUserId(userId);
    
    if (!cvProfile) {
      return res.status(404).json({ 
        success: false, 
        message: 'Profil CV non trouvé' 
      });
    }

    res.json({
      success: true,
      data: cvProfile
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du profil CV:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération du profil CV'
    });
  }
});

/**
 * @route POST /api/cv-profile
 * @desc Créer ou mettre à jour le profil CV de l'utilisateur connecté
 * @access Private
 */
router.post('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cvData = req.body;

    // Validation des données requises
    if (!cvData.personalInfo || !cvData.personalInfo.firstName || !cvData.personalInfo.lastName) {
      return res.status(400).json({
        success: false,
        message: 'Les informations personnelles sont requises'
      });
    }

    const cvProfile = await cvService.createOrUpdateCVProfile(userId, cvData);

    res.status(201).json({
      success: true,
      data: cvProfile,
      message: 'Profil CV créé/mis à jour avec succès'
    });
  } catch (error) {
    logger.error('Erreur lors de la création/mise à jour du profil CV:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création/mise à jour du profil CV'
    });
  }
});

/**
 * @route PUT /api/cv-profile/:id
 * @desc Mettre à jour un profil CV spécifique
 * @access Private
 */
router.put('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cvId = req.params.id;
    const cvData = req.body;

    const cvProfile = await cvService.updateCVProfileWithAuth(cvId, userId, cvData);

    if (!cvProfile) {
      return res.status(404).json({
        success: false,
        message: 'Profil CV non trouvé'
      });
    }

    res.json({
      success: true,
      data: cvProfile,
      message: 'Profil CV mis à jour avec succès'
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour du profil CV:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour du profil CV'
    });
  }
});

/**
 * @route DELETE /api/cv-profile/:id
 * @desc Supprimer un profil CV
 * @access Private
 */
router.delete('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cvId = req.params.id;

    const deleted = await cvService.deleteCVProfileWithAuth(cvId, userId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Profil CV non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Profil CV supprimé avec succès'
    });
  } catch (error) {
    logger.error('Erreur lors de la suppression du profil CV:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression du profil CV'
    });
  }
});

/**
 * @route POST /api/cv-profile/:id/share-token
 * @desc Générer un token de partage pour un profil CV
 * @access Private
 */
router.post('/:id/share-token', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cvId = req.params.id;
    const { expiresIn } = req.body; // Optionnel: durée de validité du token

    const shareToken = await cvService.generateShareToken(cvId, userId, expiresIn);

    if (!shareToken) {
      return res.status(404).json({
        success: false,
        message: 'Profil CV non trouvé'
      });
    }

    res.json({
      success: true,
      data: {
        shareToken,
        expiresAt: shareToken.expiresAt
      },
      message: 'Token de partage généré avec succès'
    });
  } catch (error) {
    logger.error('Erreur lors de la génération du token de partage:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la génération du token de partage'
    });
  }
});

/**
 * @route GET /api/cv-profile/shared/:token
 * @desc Accéder à un profil CV via un token de partage (accès public)
 * @access Public
 */
router.get('/shared/:token', async (req, res) => {
  try {
    const shareToken = req.params.token;

    const cvProfile = await cvService.getCVProfileByShareToken(shareToken);

    if (!cvProfile) {
      return res.status(404).json({
        success: false,
        message: 'Token de partage invalide ou expiré'
      });
    }

    // Enregistrer la vue pour les statistiques
    await cvService.recordView(cvProfile.id);

    res.json({
      success: true,
      data: cvProfile
    });
  } catch (error) {
    logger.error('Erreur lors de l\'accès au profil CV partagé:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'accès au profil CV'
    });
  }
});

/**
 * @route GET /api/cv-profile/:id/analytics
 * @desc Récupérer les statistiques d'un profil CV
 * @access Private
 */
router.get('/:id/analytics', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const cvId = req.params.id;

    const analytics = await cvService.getCVAnalytics(cvId, userId);

    if (!analytics) {
      return res.status(404).json({
        success: false,
        message: 'Profil CV non trouvé'
      });
    }

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des statistiques CV:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des statistiques'
    });
  }
});

export default router;
