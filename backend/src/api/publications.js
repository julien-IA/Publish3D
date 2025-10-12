/**
 * Publications API endpoints for Publish3D
 * Handles publication management and multi-platform publishing
 */

import express from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { PublicationService } from '../services/PublicationService.js';
import { SocialMediaService } from '../services/SocialMediaService.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

// Initialize services
const publicationService = new PublicationService();
const socialMediaService = new SocialMediaService();

// In-memory storage for demo (replace with database in production)
const socialAccounts = new Map();

/**
 * POST /publications
 * Create a new publication
 */
router.post('/', asyncHandler(async (req, res) => {
    const {
        socialAccountIds,
        localWorkId,
        metadata
    } = req.body;
    const userId = req.user.id;

    if (!socialAccountIds || !Array.isArray(socialAccountIds) || socialAccountIds.length === 0) {
        return res.status(400).json({
            error: {
                code: 'MISSING_SOCIAL_ACCOUNTS',
                message: 'At least one social account is required'
            }
        });
    }

    if (!localWorkId) {
        return res.status(400).json({
            error: {
                code: 'MISSING_WORK_ID',
                message: 'Local work ID is required'
            }
        });
    }

    try {
        // Validate social accounts
        const accounts = socialAccountIds.map(id => socialAccounts.get(id))
            .filter(account => account && account.userId === userId);

        if (accounts.length !== socialAccountIds.length) {
            return res.status(400).json({
                error: {
                    code: 'INVALID_SOCIAL_ACCOUNTS',
                    message: 'One or more social accounts are invalid'
                }
            });
        }

        // Check if accounts are ready for publishing
        const invalidAccounts = accounts.filter(account => !account.isReadyForPublishing());
        if (invalidAccounts.length > 0) {
            return res.status(400).json({
                error: {
                    code: 'ACCOUNTS_NOT_READY',
                    message: 'One or more social accounts are not ready for publishing',
                    details: invalidAccounts.map(account => ({
                        id: account.id,
                        platform: account.platform,
                        status: account.getStatus()
                    }))
                }
            });
        }

        // Create publication
        const publicationData = {
            userId: userId,
            socialAccountId: accounts[0].id, // Primary account
            localWorkId: localWorkId,
            metadata: metadata || {},
            status: 'pending'
        };

        const publication = await publicationService.createPublication(publicationData);

        logger.info('Publication created successfully', {
            publicationId: publication.id,
            userId,
            accountCount: accounts.length
        });

        res.status(201).json({
            publications: [{
                id: publication.id,
                socialAccountId: publication.socialAccountId,
                localWorkId: publication.localWorkId,
                status: publication.status,
                scheduledAt: publication.scheduledAt,
                metadata: publication.metadata
            }]
        });

    } catch (error) {
        logger.error('Publication creation failed', {
            userId,
            error: error.message
        });

        res.status(400).json({
            error: {
                code: 'PUBLICATION_CREATION_FAILED',
                message: error.message
            }
        });
    }
}));

/**
 * GET /publications
 * Get user's publications
 */
router.get('/', asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const {
        limit = 20,
        offset = 0,
        status = null
    } = req.query;

    try {
        const publications = await publicationService.getUserPublications(userId, {
            limit: parseInt(limit),
            offset: parseInt(offset),
            status: status
        });

        const formattedPublications = publications.map(pub => {
            const account = socialAccounts.get(pub.socialAccountId);
            return {
                id: pub.id,
                socialAccountId: pub.socialAccountId,
                platform: account?.platform || 'unknown',
                localWorkId: pub.localWorkId,
                status: pub.status,
                publishedAt: pub.publishedAt,
                platformPostId: pub.platformPostId,
                errorMessage: pub.errorMessage,
                metadata: pub.metadata,
                createdAt: pub.createdAt,
                updatedAt: pub.updatedAt
            };
        });

        res.json({
            publications: formattedPublications,
            pagination: {
                total: publications.length,
                limit: parseInt(limit),
                offset: parseInt(offset)
            }
        });

    } catch (error) {
        logger.error('Failed to get publications', {
            userId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'PUBLICATIONS_FETCH_FAILED',
                message: 'Failed to fetch publications'
            }
        });
    }
}));

/**
 * GET /publications/:publicationId
 * Get specific publication
 */
router.get('/:publicationId', asyncHandler(async (req, res) => {
    const { publicationId } = req.params;
    const userId = req.user.id;

    try {
        const publication = await publicationService.getPublication(publicationId);
        
        if (!publication || publication.userId !== userId) {
            return res.status(404).json({
                error: {
                    code: 'PUBLICATION_NOT_FOUND',
                    message: 'Publication not found'
                }
            });
        }

        const account = socialAccounts.get(publication.socialAccountId);

        res.json({
            publication: {
                id: publication.id,
                socialAccountId: publication.socialAccountId,
                platform: account?.platform || 'unknown',
                localWorkId: publication.localWorkId,
                status: publication.status,
                scheduledAt: publication.scheduledAt,
                publishedAt: publication.publishedAt,
                platformPostId: publication.platformPostId,
                errorMessage: publication.errorMessage,
                metadata: publication.metadata,
                createdAt: publication.createdAt,
                updatedAt: publication.updatedAt,
                summary: publication.getSummary()
            }
        });

    } catch (error) {
        logger.error('Failed to get publication', {
            userId,
            publicationId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'PUBLICATION_FETCH_FAILED',
                message: 'Failed to fetch publication'
            }
        });
    }
}));

/**
 * POST /publications/:publicationId/publish
 * Publish content to social media platforms
 */
router.post('/:publicationId/publish', asyncHandler(async (req, res) => {
    const { publicationId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content) {
        return res.status(400).json({
            error: {
                code: 'MISSING_CONTENT',
                message: 'Content is required'
            }
        });
    }

    try {
        const publication = await publicationService.getPublication(publicationId);
        
        if (!publication || publication.userId !== userId) {
            return res.status(404).json({
                error: {
                    code: 'PUBLICATION_NOT_FOUND',
                    message: 'Publication not found'
                }
            });
        }

        if (!publication.isReadyToPublish()) {
            return res.status(400).json({
                error: {
                    code: 'PUBLICATION_NOT_READY',
                    message: 'Publication is not ready to be published'
                }
            });
        }

        // Get social accounts for this publication
        const account = socialAccounts.get(publication.socialAccountId);
        if (!account) {
            return res.status(400).json({
                error: {
                    code: 'SOCIAL_ACCOUNT_NOT_FOUND',
                    message: 'Social account not found'
                }
            });
        }

        // Publish content
        const result = await publicationService.publishContent(
            publicationId,
            [account],
            content
        );

        logger.info('Publication completed', {
            publicationId,
            userId,
            success: result.success,
            successCount: result.successCount,
            failureCount: result.failureCount
        });

        res.json({
            success: result.success,
            results: result.results,
            successCount: result.successCount,
            failureCount: result.failureCount,
            publicationId: result.publicationId
        });

    } catch (error) {
        logger.error('Publication failed', {
            userId,
            publicationId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'PUBLICATION_FAILED',
                message: error.message
            }
        });
    }
}));

/**
 * POST /publications/:publicationId/schedule
 * Schedule a publication
 */
router.post('/:publicationId/schedule', asyncHandler(async (req, res) => {
    const { publicationId } = req.params;
    const { scheduledAt } = req.body;
    const userId = req.user.id;

    if (!scheduledAt) {
        return res.status(400).json({
            error: {
                code: 'MISSING_SCHEDULED_AT',
                message: 'Scheduled date is required'
            }
        });
    }

    try {
        const publication = await publicationService.getPublication(publicationId);
        
        if (!publication || publication.userId !== userId) {
            return res.status(404).json({
                error: {
                    code: 'PUBLICATION_NOT_FOUND',
                    message: 'Publication not found'
                }
            });
        }

        const scheduledPublication = await publicationService.schedulePublication(
            publicationId,
            new Date(scheduledAt)
        );

        logger.info('Publication scheduled successfully', {
            publicationId,
            userId,
            scheduledAt
        });

        res.json({
            publication: {
                id: scheduledPublication.id,
                status: scheduledPublication.status,
                scheduledAt: scheduledPublication.scheduledAt,
                updatedAt: scheduledPublication.updatedAt
            }
        });

    } catch (error) {
        logger.error('Publication scheduling failed', {
            userId,
            publicationId,
            error: error.message
        });

        res.status(400).json({
            error: {
                code: 'SCHEDULING_FAILED',
                message: error.message
            }
        });
    }
}));

/**
 * DELETE /publications/:publicationId/schedule
 * Cancel scheduled publication
 */
router.delete('/:publicationId/schedule', asyncHandler(async (req, res) => {
    const { publicationId } = req.params;
    const userId = req.user.id;

    try {
        const publication = await publicationService.getPublication(publicationId);
        
        if (!publication || publication.userId !== userId) {
            return res.status(404).json({
                error: {
                    code: 'PUBLICATION_NOT_FOUND',
                    message: 'Publication not found'
                }
            });
        }

        const cancelledPublication = await publicationService.cancelScheduledPublication(publicationId);

        logger.info('Scheduled publication cancelled successfully', {
            publicationId,
            userId
        });

        res.json({
            publication: {
                id: cancelledPublication.id,
                status: cancelledPublication.status,
                updatedAt: cancelledPublication.updatedAt
            }
        });

    } catch (error) {
        logger.error('Publication cancellation failed', {
            userId,
            publicationId,
            error: error.message
        });

        res.status(400).json({
            error: {
                code: 'CANCELLATION_FAILED',
                message: error.message
            }
        });
    }
}));

/**
 * POST /publications/:publicationId/retry
 * Retry failed publication
 */
router.post('/:publicationId/retry', asyncHandler(async (req, res) => {
    const { publicationId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content) {
        return res.status(400).json({
            error: {
                code: 'MISSING_CONTENT',
                message: 'Content is required'
            }
        });
    }

    try {
        const publication = await publicationService.getPublication(publicationId);
        
        if (!publication || publication.userId !== userId) {
            return res.status(404).json({
                error: {
                    code: 'PUBLICATION_NOT_FOUND',
                    message: 'Publication not found'
                }
            });
        }

        if (!publication.canRetry()) {
            return res.status(400).json({
                error: {
                    code: 'RETRY_NOT_ALLOWED',
                    message: 'Publication cannot be retried'
                }
            });
        }

        // Get social accounts for retry
        const account = socialAccounts.get(publication.socialAccountId);
        if (!account) {
            return res.status(400).json({
                error: {
                    code: 'SOCIAL_ACCOUNT_NOT_FOUND',
                    message: 'Social account not found'
                }
            });
        }

        const result = await publicationService.retryPublication(
            publicationId,
            [account],
            content
        );

        logger.info('Publication retry completed', {
            publicationId,
            userId,
            success: result.success
        });

        res.json({
            success: result.success,
            results: result.results,
            successCount: result.successCount,
            failureCount: result.failureCount,
            publicationId: result.publicationId
        });

    } catch (error) {
        logger.error('Publication retry failed', {
            userId,
            publicationId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'RETRY_FAILED',
                message: error.message
            }
        });
    }
}));

/**
 * GET /publications/:publicationId/status
 * Get publication status
 */
router.get('/:publicationId/status', asyncHandler(async (req, res) => {
    const { publicationId } = req.params;
    const userId = req.user.id;

    try {
        const publication = await publicationService.getPublication(publicationId);
        
        if (!publication || publication.userId !== userId) {
            return res.status(404).json({
                error: {
                    code: 'PUBLICATION_NOT_FOUND',
                    message: 'Publication not found'
                }
            });
        }

        res.json({
            publication: {
                id: publication.id,
                status: publication.status,
                publishedAt: publication.publishedAt,
                platformPostId: publication.platformPostId,
                errorMessage: publication.errorMessage,
                summary: publication.getSummary()
            }
        });

    } catch (error) {
        logger.error('Failed to get publication status', {
            userId,
            publicationId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'STATUS_FETCH_FAILED',
                message: 'Failed to fetch publication status'
            }
        });
    }
}));

/**
 * DELETE /publications/:publicationId
 * Delete publication
 */
router.delete('/:publicationId', asyncHandler(async (req, res) => {
    const { publicationId } = req.params;
    const userId = req.user.id;

    try {
        const publication = await publicationService.getPublication(publicationId);
        
        if (!publication || publication.userId !== userId) {
            return res.status(404).json({
                error: {
                    code: 'PUBLICATION_NOT_FOUND',
                    message: 'Publication not found'
                }
            });
        }

        const success = await publicationService.deletePublication(publicationId);

        if (success) {
            logger.info('Publication deleted successfully', {
                publicationId,
                userId
            });

            res.status(204).send();
        } else {
            res.status(500).json({
                error: {
                    code: 'DELETION_FAILED',
                    message: 'Failed to delete publication'
                }
            });
        }

    } catch (error) {
        logger.error('Publication deletion failed', {
            userId,
            publicationId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'DELETION_FAILED',
                message: 'Failed to delete publication'
            }
        });
    }
}));

/**
 * GET /publications/stats
 * Get publication statistics
 */
router.get('/stats', asyncHandler(async (req, res) => {
    const userId = req.user.id;

    try {
        const stats = await publicationService.getPublicationStats(userId);

        res.json({
            stats
        });

    } catch (error) {
        logger.error('Failed to get publication stats', {
            userId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'STATS_FETCH_FAILED',
                message: 'Failed to fetch publication statistics'
            }
        });
    }
}));

export default router;


