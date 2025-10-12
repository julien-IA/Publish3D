/**
 * Publication Service for Publish3D frontend
 * Handles publication workflow and API communication
 */

import axios from 'axios';
import { localStorageService } from './LocalStorageService.js';

class PublicationService {
    constructor() {
        this.apiBase = process.env.VITE_API_URL || 'http://localhost:3001/api/v1';
        this.timeout = 30000; // 30 seconds
    }

    /**
     * Create a new publication
     * @param {Object} publicationData - Publication data
     * @returns {Object} Publication result
     */
    async createPublication(publicationData) {
        try {
            const response = await axios.post(`${this.apiBase}/publications`, publicationData, {
                timeout: this.timeout,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to create publication:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Get user publications
     * @param {Object} options - Query options
     * @returns {Object} Publications result
     */
    async getPublications(options = {}) {
        try {
            const params = new URLSearchParams();
            
            if (options.limit) params.append('limit', options.limit);
            if (options.offset) params.append('offset', options.offset);
            if (options.status) params.append('status', options.status);

            const response = await axios.get(`${this.apiBase}/publications?${params}`, {
                timeout: this.timeout
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to get publications:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Get specific publication
     * @param {string} publicationId - Publication ID
     * @returns {Object} Publication result
     */
    async getPublication(publicationId) {
        try {
            const response = await axios.get(`${this.apiBase}/publications/${publicationId}`, {
                timeout: this.timeout
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to get publication:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Publish content to social media platforms
     * @param {string} publicationId - Publication ID
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishContent(publicationId, content) {
        try {
            const response = await axios.post(`${this.apiBase}/publications/${publicationId}/publish`, {
                content
            }, {
                timeout: this.timeout,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to publish content:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Schedule a publication
     * @param {string} publicationId - Publication ID
     * @param {Date} scheduledAt - Scheduled date
     * @returns {Object} Scheduling result
     */
    async schedulePublication(publicationId, scheduledAt) {
        try {
            const response = await axios.post(`${this.apiBase}/publications/${publicationId}/schedule`, {
                scheduledAt: scheduledAt.toISOString()
            }, {
                timeout: this.timeout,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to schedule publication:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Cancel scheduled publication
     * @param {string} publicationId - Publication ID
     * @returns {Object} Cancellation result
     */
    async cancelScheduledPublication(publicationId) {
        try {
            const response = await axios.delete(`${this.apiBase}/publications/${publicationId}/schedule`, {
                timeout: this.timeout
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to cancel scheduled publication:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Retry failed publication
     * @param {string} publicationId - Publication ID
     * @param {Object} content - Content to publish
     * @returns {Object} Retry result
     */
    async retryPublication(publicationId, content) {
        try {
            const response = await axios.post(`${this.apiBase}/publications/${publicationId}/retry`, {
                content
            }, {
                timeout: this.timeout,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to retry publication:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Get publication status
     * @param {string} publicationId - Publication ID
     * @returns {Object} Status result
     */
    async getPublicationStatus(publicationId) {
        try {
            const response = await axios.get(`${this.apiBase}/publications/${publicationId}/status`, {
                timeout: this.timeout
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to get publication status:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Delete publication
     * @param {string} publicationId - Publication ID
     * @returns {Object} Deletion result
     */
    async deletePublication(publicationId) {
        try {
            await axios.delete(`${this.apiBase}/publications/${publicationId}`, {
                timeout: this.timeout
            });

            return {
                success: true
            };

        } catch (error) {
            console.error('Failed to delete publication:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Get publication statistics
     * @returns {Object} Statistics result
     */
    async getPublicationStats() {
        try {
            const response = await axios.get(`${this.apiBase}/publications/stats`, {
                timeout: this.timeout
            });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('Failed to get publication stats:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Publish work to multiple platforms (local simulation)
     * @param {Object} work - Work to publish
     * @param {Array} accountIds - Social account IDs
     * @param {Object} content - Publication content
     * @returns {Object} Publication result
     */
    async publishWorkLocally(work, accountIds, content) {
        try {
            // Simulate publication process
            const publication = {
                id: `pub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                workId: work.id,
                workTitle: work.title,
                accountIds: accountIds,
                content: content,
                status: 'published',
                publishedAt: new Date().toISOString(),
                createdAt: new Date().toISOString()
            };

            // Save to local storage
            const history = localStorageService.loadPublicationHistory();
            history.push(publication);
            localStorageService.savePublicationHistory(history);

            // Simulate platform responses
            const results = accountIds.map(accountId => ({
                platform: this.getPlatformFromAccountId(accountId),
                success: Math.random() > 0.1, // 90% success rate
                postId: `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                url: `https://platform.com/post/${Math.random().toString(36).substr(2, 9)}`
            }));

            const successCount = results.filter(r => r.success).length;
            const failureCount = results.length - successCount;

            return {
                success: successCount > 0,
                publicationId: publication.id,
                results: results,
                successCount: successCount,
                failureCount: failureCount
            };

        } catch (error) {
            console.error('Failed to publish work locally:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Schedule work publication (local simulation)
     * @param {Object} work - Work to schedule
     * @param {Array} accountIds - Social account IDs
     * @param {Object} content - Publication content
     * @param {Date} scheduledAt - Scheduled date
     * @returns {Object} Scheduling result
     */
    async scheduleWorkLocally(work, accountIds, content, scheduledAt) {
        try {
            const publication = {
                id: `pub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                workId: work.id,
                workTitle: work.title,
                accountIds: accountIds,
                content: content,
                status: 'scheduled',
                scheduledAt: scheduledAt.toISOString(),
                createdAt: new Date().toISOString()
            };

            // Save to local storage
            const history = localStorageService.loadPublicationHistory();
            history.push(publication);
            localStorageService.savePublicationHistory(history);

            return {
                success: true,
                publicationId: publication.id,
                scheduledAt: scheduledAt
            };

        } catch (error) {
            console.error('Failed to schedule work locally:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get platform name from account ID (helper method)
     * @param {string} accountId - Account ID
     * @returns {string} Platform name
     */
    getPlatformFromAccountId(accountId) {
        // This would typically fetch from account data
        const platforms = ['instagram', 'linkedin', 'twitter', 'tiktok'];
        return platforms[Math.floor(Math.random() * platforms.length)];
    }

    /**
     * Process scheduled publications (local simulation)
     * @returns {Object} Processing result
     */
    async processScheduledPublications() {
        try {
            const history = localStorageService.loadPublicationHistory();
            const now = new Date();
            const processed = [];

            // Find scheduled publications ready to be published
            const readyPublications = history.filter(pub => 
                pub.status === 'scheduled' && 
                new Date(pub.scheduledAt) <= now
            );

            // Process each ready publication
            for (const publication of readyPublications) {
                try {
                    // Update status to published
                    publication.status = 'published';
                    publication.publishedAt = new Date().toISOString();

                    processed.push({
                        publicationId: publication.id,
                        success: true
                    });

                } catch (error) {
                    processed.push({
                        publicationId: publication.id,
                        success: false,
                        error: error.message
                    });
                }
            }

            // Save updated history
            if (processed.length > 0) {
                localStorageService.savePublicationHistory(history);
            }

            return {
                success: true,
                processed: processed
            };

        } catch (error) {
            console.error('Failed to process scheduled publications:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get publication history
     * @returns {Array} Publication history
     */
    getPublicationHistory() {
        try {
            return localStorageService.loadPublicationHistory();
        } catch (error) {
            console.error('Failed to get publication history:', error);
            return [];
        }
    }

    /**
     * Clear publication history
     * @returns {boolean} Success status
     */
    clearPublicationHistory() {
        try {
            return localStorageService.savePublicationHistory([]);
        } catch (error) {
            console.error('Failed to clear publication history:', error);
            return false;
        }
    }
}

export const publicationService = new PublicationService();


