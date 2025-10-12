/**
 * Publication Service for Publish3D
 * Manages publication workflow and coordination
 */

import { Publication } from '../models/Publication.js';
import { SocialMediaService } from './SocialMediaService.js';
import { logger } from '../utils/logger.js';

export class PublicationService {
    constructor() {
        this.socialMediaService = new SocialMediaService();
        this.publications = new Map(); // In-memory storage for demo
        this.scheduledPublications = new Map();
    }

    /**
     * Create a new publication
     * @param {Object} publicationData - Publication data
     * @returns {Publication} Created publication
     */
    async createPublication(publicationData) {
        try {
            const publication = new Publication(publicationData);
            
            // Validate publication data
            const validation = publication.validate();
            if (!validation.isValid) {
                throw new Error(`Publication validation failed: ${validation.errors.join(', ')}`);
            }

            // Generate ID if not provided
            if (!publication.id) {
                publication.id = this.generateId();
            }

            // Store publication
            this.publications.set(publication.id, publication);

            logger.info('Publication created', {
                publicationId: publication.id,
                userId: publication.userId,
                status: publication.status
            });

            return publication;

        } catch (error) {
            logger.error('Failed to create publication', {
                error: error.message,
                data: publicationData
            });
            throw error;
        }
    }

    /**
     * Get publication by ID
     * @param {string} publicationId - Publication ID
     * @returns {Publication|null} Publication or null
     */
    async getPublication(publicationId) {
        return this.publications.get(publicationId) || null;
    }

    /**
     * Get publications by user ID
     * @param {string} userId - User ID
     * @param {Object} options - Query options
     * @returns {Array} Publications array
     */
    async getUserPublications(userId, options = {}) {
        const {
            limit = 20,
            offset = 0,
            status = null
        } = options;

        let publications = Array.from(this.publications.values())
            .filter(pub => pub.userId === userId);

        // Filter by status if specified
        if (status) {
            publications = publications.filter(pub => pub.status === status);
        }

        // Sort by creation date (newest first)
        publications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        // Apply pagination
        return publications.slice(offset, offset + limit);
    }

    /**
     * Update publication status
     * @param {string} publicationId - Publication ID
     * @param {string} newStatus - New status
     * @param {string} errorMessage - Error message if failed
     * @param {string} platformPostId - Platform post ID if published
     * @returns {Publication|null} Updated publication
     */
    async updatePublicationStatus(publicationId, newStatus, errorMessage = null, platformPostId = null) {
        try {
            const publication = await this.getPublication(publicationId);
            if (!publication) {
                throw new Error('Publication not found');
            }

            publication.updateStatus(newStatus, errorMessage, platformPostId);
            
            // Update storage
            this.publications.set(publication.id, publication);

            logger.info('Publication status updated', {
                publicationId,
                oldStatus: publication.status,
                newStatus,
                platformPostId
            });

            return publication;

        } catch (error) {
            logger.error('Failed to update publication status', {
                publicationId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Publish content to multiple platforms
     * @param {string} publicationId - Publication ID
     * @param {Array} socialAccounts - Social accounts to publish to
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishContent(publicationId, socialAccounts, content) {
        try {
            const publication = await this.getPublication(publicationId);
            if (!publication) {
                throw new Error('Publication not found');
            }

            if (!publication.isReadyToPublish()) {
                throw new Error('Publication is not ready to be published');
            }

            const results = [];
            let successCount = 0;
            let failureCount = 0;

            // Publish to each platform
            for (const socialAccount of socialAccounts) {
                try {
                    const result = await this.socialMediaService.publishContent(socialAccount, content);
                    
                    if (result.success) {
                        successCount++;
                        results.push({
                            platform: socialAccount.platform,
                            success: true,
                            postId: result.postId,
                            url: result.url
                        });
                    } else {
                        failureCount++;
                        results.push({
                            platform: socialAccount.platform,
                            success: false,
                            error: result.error
                        });
                    }

                } catch (error) {
                    failureCount++;
                    results.push({
                        platform: socialAccount.platform,
                        success: false,
                        error: error.message
                    });
                }
            }

            // Update publication status based on results
            if (successCount > 0 && failureCount === 0) {
                await this.updatePublicationStatus(publicationId, 'published', null, results[0].postId);
            } else if (successCount > 0 && failureCount > 0) {
                await this.updatePublicationStatus(publicationId, 'published', 'Partial success', results[0].postId);
            } else {
                await this.updatePublicationStatus(publicationId, 'failed', 'All platforms failed');
            }

            logger.info('Multi-platform publication completed', {
                publicationId,
                successCount,
                failureCount,
                totalPlatforms: socialAccounts.length
            });

            return {
                success: successCount > 0,
                results,
                successCount,
                failureCount,
                publicationId
            };

        } catch (error) {
            logger.error('Multi-platform publication failed', {
                publicationId,
                error: error.message
            });

            // Update publication status to failed
            await this.updatePublicationStatus(publicationId, 'failed', error.message);

            throw error;
        }
    }

    /**
     * Schedule publication
     * @param {string} publicationId - Publication ID
     * @param {Date} scheduledAt - Scheduled date
     * @returns {Publication} Updated publication
     */
    async schedulePublication(publicationId, scheduledAt) {
        try {
            const publication = await this.getPublication(publicationId);
            if (!publication) {
                throw new Error('Publication not found');
            }

            if (new Date(scheduledAt) <= new Date()) {
                throw new Error('Scheduled date must be in the future');
            }

            publication.status = 'scheduled';
            publication.scheduledAt = scheduledAt;
            publication.updatedAt = new Date();

            // Store in scheduled publications
            this.scheduledPublications.set(publicationId, {
                publication,
                scheduledAt: new Date(scheduledAt)
            });

            // Update main storage
            this.publications.set(publication.id, publication);

            logger.info('Publication scheduled', {
                publicationId,
                scheduledAt
            });

            return publication;

        } catch (error) {
            logger.error('Failed to schedule publication', {
                publicationId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Cancel scheduled publication
     * @param {string} publicationId - Publication ID
     * @returns {Publication} Updated publication
     */
    async cancelScheduledPublication(publicationId) {
        try {
            const publication = await this.getPublication(publicationId);
            if (!publication) {
                throw new Error('Publication not found');
            }

            if (publication.status !== 'scheduled') {
                throw new Error('Publication is not scheduled');
            }

            publication.cancel();

            // Remove from scheduled publications
            this.scheduledPublications.delete(publicationId);

            // Update main storage
            this.publications.set(publication.id, publication);

            logger.info('Scheduled publication cancelled', {
                publicationId
            });

            return publication;

        } catch (error) {
            logger.error('Failed to cancel scheduled publication', {
                publicationId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Retry failed publication
     * @param {string} publicationId - Publication ID
     * @param {Array} socialAccounts - Social accounts to retry
     * @param {Object} content - Content to publish
     * @returns {Object} Retry result
     */
    async retryPublication(publicationId, socialAccounts, content) {
        try {
            const publication = await this.getPublication(publicationId);
            if (!publication) {
                throw new Error('Publication not found');
            }

            if (!publication.canRetry()) {
                throw new Error('Publication cannot be retried');
            }

            // Reset publication for retry
            publication.retry();

            // Attempt publication again
            const result = await this.publishContent(publicationId, socialAccounts, content);

            logger.info('Publication retry completed', {
                publicationId,
                success: result.success
            });

            return result;

        } catch (error) {
            logger.error('Publication retry failed', {
                publicationId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Process scheduled publications
     * @returns {Array} Processed publications
     */
    async processScheduledPublications() {
        const now = new Date();
        const readyPublications = [];

        // Find publications ready to be published
        for (const [publicationId, scheduledData] of this.scheduledPublications) {
            if (scheduledData.scheduledAt <= now) {
                readyPublications.push(scheduledData.publication);
            }
        }

        const results = [];

        // Process each ready publication
        for (const publication of readyPublications) {
            try {
                // This would typically involve getting the content and social accounts
                // For now, we'll just update the status
                await this.updatePublicationStatus(publication.id, 'pending', null, null);
                
                // Remove from scheduled publications
                this.scheduledPublications.delete(publication.id);

                results.push({
                    publicationId: publication.id,
                    success: true
                });

            } catch (error) {
                results.push({
                    publicationId: publication.id,
                    success: false,
                    error: error.message
                });
            }
        }

        if (results.length > 0) {
            logger.info('Scheduled publications processed', {
                count: results.length,
                results
            });
        }

        return results;
    }

    /**
     * Get publication statistics
     * @param {string} userId - User ID
     * @returns {Object} Publication statistics
     */
    async getPublicationStats(userId) {
        const publications = Array.from(this.publications.values())
            .filter(pub => pub.userId === userId);

        const stats = {
            total: publications.length,
            pending: 0,
            published: 0,
            failed: 0,
            scheduled: 0,
            cancelled: 0
        };

        publications.forEach(pub => {
            stats[pub.status]++;
        });

        return stats;
    }

    /**
     * Delete publication
     * @param {string} publicationId - Publication ID
     * @returns {boolean} Success status
     */
    async deletePublication(publicationId) {
        try {
            const publication = await this.getPublication(publicationId);
            if (!publication) {
                return false;
            }

            // Remove from all storage
            this.publications.delete(publicationId);
            this.scheduledPublications.delete(publicationId);

            logger.info('Publication deleted', {
                publicationId
            });

            return true;

        } catch (error) {
            logger.error('Failed to delete publication', {
                publicationId,
                error: error.message
            });
            return false;
        }
    }

    /**
     * Generate unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return 'pub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Get all publications (for admin purposes)
     * @returns {Array} All publications
     */
    async getAllPublications() {
        return Array.from(this.publications.values());
    }

    /**
     * Get scheduled publications
     * @returns {Array} Scheduled publications
     */
    async getScheduledPublications() {
        return Array.from(this.scheduledPublications.values()).map(data => data.publication);
    }

    /**
     * Clean up old publications
     * @param {number} maxAge - Maximum age in days
     * @returns {number} Number of publications cleaned up
     */
    async cleanupOldPublications(maxAge = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - maxAge);

        let cleanedCount = 0;

        for (const [publicationId, publication] of this.publications) {
            if (new Date(publication.createdAt) < cutoffDate && publication.isCompleted()) {
                this.publications.delete(publicationId);
                this.scheduledPublications.delete(publicationId);
                cleanedCount++;
            }
        }

        if (cleanedCount > 0) {
            logger.info('Old publications cleaned up', {
                count: cleanedCount,
                maxAge
            });
        }

        return cleanedCount;
    }
}


