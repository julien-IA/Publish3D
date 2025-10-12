/**
 * CV Service for Publish3D
 * Manages CV profiles and sharing functionality
 */

import { CVProfile } from '../models/CVProfile.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

export class CVService {
    constructor() {
        this.cvProfiles = new Map(); // In-memory storage for demo
        this.viewTracking = new Map(); // Track views for analytics
    }

    /**
     * Create a new CV profile
     * @param {Object} profileData - Profile data
     * @returns {CVProfile} Created profile
     */
    async createCVProfile(profileData) {
        try {
            const profile = new CVProfile(profileData);
            
            // Validate profile data
            const validation = profile.validate();
            if (!validation.isValid) {
                throw new Error(`CV profile validation failed: ${validation.errors.join(', ')}`);
            }

            // Generate ID if not provided
            if (!profile.id) {
                profile.id = this.generateId();
            }

            // Store profile
            this.cvProfiles.set(profile.id, profile);

            logger.info('CV profile created', {
                profileId: profile.id,
                userId: profile.userId,
                shareToken: profile.shareToken
            });

            return profile;

        } catch (error) {
            logger.error('Failed to create CV profile', {
                error: error.message,
                data: profileData
            });
            throw error;
        }
    }

    /**
     * Get CV profile by ID
     * @param {string} profileId - Profile ID
     * @returns {CVProfile|null} Profile or null
     */
    async getCVProfile(profileId) {
        return this.cvProfiles.get(profileId) || null;
    }

    /**
     * Get CV profile by share token
     * @param {string} shareToken - Share token
     * @returns {CVProfile|null} Profile or null
     */
    async getCVProfileByShareToken(shareToken) {
        for (const profile of this.cvProfiles.values()) {
            if (profile.shareToken === shareToken) {
                return profile;
            }
        }
        return null;
    }

    /**
     * Get CV profile by user ID
     * @param {string} userId - User ID
     * @returns {CVProfile|null} Profile or null
     */
    async getCVProfileByUserId(userId) {
        for (const profile of this.cvProfiles.values()) {
            if (profile.userId === userId) {
                return profile;
            }
        }
        return null;
    }

    /**
     * Update CV profile
     * @param {string} profileId - Profile ID
     * @param {Object} updates - Updates to apply
     * @returns {CVProfile|null} Updated profile
     */
    async updateCVProfile(profileId, updates) {
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            // Apply updates
            Object.keys(updates).forEach(key => {
                if (profile.hasOwnProperty(key)) {
                    profile[key] = updates[key];
                }
            });

            // Update timestamp
            profile.lastUpdatedAt = new Date();

            // Validate updated profile
            const validation = profile.validate();
            if (!validation.isValid) {
                throw new Error(`CV profile validation failed: ${validation.errors.join(', ')}`);
            }

            // Store updated profile
            this.cvProfiles.set(profile.id, profile);

            logger.info('CV profile updated', {
                profileId,
                userId: profile.userId
            });

            return profile;

        } catch (error) {
            logger.error('Failed to update CV profile', {
                profileId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Delete CV profile
     * @param {string} profileId - Profile ID
     * @returns {boolean} Success status
     */
    async deleteCVProfile(profileId) {
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                return false;
            }

            // Remove profile
            this.cvProfiles.delete(profileId);

            // Remove view tracking
            this.viewTracking.delete(profileId);

            logger.info('CV profile deleted', {
                profileId,
                userId: profile.userId
            });

            return true;

        } catch (error) {
            logger.error('Failed to delete CV profile', {
                profileId,
                error: error.message
            });
            return false;
        }
    }

    /**
     * Generate new share token
     * @param {string} profileId - Profile ID
     * @returns {CVProfile|null} Updated profile
     */
    async regenerateShareToken(profileId) {
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            // Generate new token
            profile.shareToken = profile.generateShareToken();
            profile.lastUpdatedAt = new Date();

            // Store updated profile
            this.cvProfiles.set(profile.id, profile);

            logger.info('Share token regenerated', {
                profileId,
                userId: profile.userId
            });

            return profile;

        } catch (error) {
            logger.error('Failed to regenerate share token', {
                profileId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Track CV view
     * @param {string} shareToken - Share token
     * @param {Object} viewData - View data
     * @returns {Object} View tracking result
     */
    async trackCVView(shareToken, viewData = {}) {
        try {
            const profile = await this.getCVProfileByShareToken(shareToken);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            // Increment view count
            profile.incrementViewCount();

            // Track view details
            const viewId = this.generateId();
            const view = {
                id: viewId,
                profileId: profile.id,
                shareToken: shareToken,
                timestamp: new Date().toISOString(),
                ip: viewData.ip || 'unknown',
                userAgent: viewData.userAgent || 'unknown',
                referer: viewData.referer || 'direct'
            };

            // Store view tracking
            if (!this.viewTracking.has(profile.id)) {
                this.viewTracking.set(profile.id, []);
            }
            this.viewTracking.get(profile.id).push(view);

            // Keep only last 100 views per profile
            const views = this.viewTracking.get(profile.id);
            if (views.length > 100) {
                views.splice(0, views.length - 100);
            }

            // Update profile
            this.cvProfiles.set(profile.id, profile);

            logger.info('CV view tracked', {
                profileId: profile.id,
                shareToken: shareToken,
                viewCount: profile.viewCount
            });

            return {
                success: true,
                viewId: viewId,
                viewCount: profile.viewCount
            };

        } catch (error) {
            logger.error('Failed to track CV view', {
                shareToken,
                error: error.message
            });
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get CV analytics
     * @param {string} profileId - Profile ID
     * @returns {Object} Analytics data
     */
    async getCVAnalytics(profileId) {
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            const views = this.viewTracking.get(profileId) || [];
            const recentViews = views.filter(view => {
                const viewDate = new Date(view.timestamp);
                const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                return viewDate > weekAgo;
            });

            return {
                profileId: profile.id,
                viewCount: profile.viewCount,
                recentViews: recentViews.length,
                lastViewedAt: views.length > 0 ? views[views.length - 1].timestamp : null,
                isPublic: profile.isPublic,
                shareUrl: profile.getShareUrl(),
                analytics: profile.getAnalytics()
            };

        } catch (error) {
            logger.error('Failed to get CV analytics', {
                profileId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Get public CV data
     * @param {string} shareToken - Share token
     * @returns {Object} Public CV data
     */
    async getPublicCVData(shareToken) {
        try {
            const profile = await this.getCVProfileByShareToken(shareToken);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            if (!profile.isPublic) {
                throw new Error('CV profile is not public');
            }

            // Track view
            await this.trackCVView(shareToken);

            return {
                profile: {
                    id: profile.id,
                    metadata: profile.getMetadata(),
                    lastUpdatedAt: profile.lastUpdatedAt,
                    viewCount: profile.viewCount
                },
                shareToken: shareToken,
                isPublic: profile.isPublic
            };

        } catch (error) {
            logger.error('Failed to get public CV data', {
                shareToken,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Validate share token
     * @param {string} shareToken - Share token
     * @returns {Object} Validation result
     */
    async validateShareToken(shareToken) {
        try {
            if (!CVProfile.isValidShareToken(shareToken)) {
                return {
                    isValid: false,
                    error: 'Invalid share token format'
                };
            }

            const profile = await this.getCVProfileByShareToken(shareToken);
            if (!profile) {
                return {
                    isValid: false,
                    error: 'Share token not found'
                };
            }

            return {
                isValid: true,
                profile: profile
            };

        } catch (error) {
            logger.error('Failed to validate share token', {
                shareToken,
                error: error.message
            });
            return {
                isValid: false,
                error: error.message
            };
        }
    }

    /**
     * Get QR code data
     * @param {string} profileId - Profile ID
     * @param {string} baseUrl - Base URL for QR code
     * @returns {Object} QR code data
     */
    async getQRCodeData(profileId, baseUrl = 'https://publish3d.app') {
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            return profile.getQRCodeData(baseUrl);

        } catch (error) {
            logger.error('Failed to get QR code data', {
                profileId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Get all CV profiles (for admin purposes)
     * @returns {Array} All CV profiles
     */
    async getAllCVProfiles() {
        return Array.from(this.cvProfiles.values());
    }

    /**
     * Get CV profile statistics
     * @returns {Object} Statistics
     */
    async getCVProfileStats() {
        const profiles = Array.from(this.cvProfiles.values());
        
        const stats = {
            total: profiles.length,
            public: profiles.filter(p => p.isPublic).length,
            private: profiles.filter(p => !p.isPublic).length,
            totalViews: profiles.reduce((sum, p) => sum + p.viewCount, 0),
            averageViews: profiles.length > 0 ? Math.round(profiles.reduce((sum, p) => sum + p.viewCount, 0) / profiles.length) : 0
        };

        return stats;
    }

    /**
     * Clean up old profiles
     * @param {number} maxAge - Maximum age in days
     * @returns {number} Number of profiles cleaned up
     */
    async cleanupOldProfiles(maxAge = 365) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - maxAge);

        let cleanedCount = 0;

        for (const [profileId, profile] of this.cvProfiles) {
            if (new Date(profile.lastUpdatedAt) < cutoffDate) {
                this.cvProfiles.delete(profileId);
                this.viewTracking.delete(profileId);
                cleanedCount++;
            }
        }

        if (cleanedCount > 0) {
            logger.info('Old CV profiles cleaned up', {
                count: cleanedCount,
                maxAge
            });
        }

        return cleanedCount;
    }

    /**
     * Generate share token for CV profile
     * @param {string} profileId - Profile ID
     * @param {string} userId - User ID
     * @param {number} expiresIn - Expiration time in hours (optional)
     * @returns {Object} Share token data
     */
    async generateShareToken(profileId, userId, expiresIn = 24 * 30) { // Default 30 days
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            // Verify ownership
            if (profile.userId !== userId) {
                throw new Error('Unauthorized access to CV profile');
            }

            // Generate new token
            const token = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + expiresIn * 60 * 60 * 1000);

            // Update profile with new token
            profile.shareToken = token;
            profile.tokenExpiresAt = expiresAt;
            profile.lastUpdatedAt = new Date();

            // Store updated profile
            this.cvProfiles.set(profile.id, profile);

            logger.info('Share token generated', {
                profileId,
                userId,
                expiresAt
            });

            return {
                token,
                expiresAt,
                profileId
            };

        } catch (error) {
            logger.error('Failed to generate share token', {
                profileId,
                userId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Validate share token and get profile
     * @param {string} shareToken - Share token
     * @returns {Object} Validation result with profile
     */
    async getCVProfileByShareToken(shareToken) {
        try {
            // Find profile by share token
            for (const profile of this.cvProfiles.values()) {
                if (profile.shareToken === shareToken) {
                    // Check if token is expired
                    if (profile.tokenExpiresAt && new Date() > new Date(profile.tokenExpiresAt)) {
                        logger.warn('Share token expired', { shareToken });
                        return null;
                    }
                    return profile;
                }
            }
            return null;

        } catch (error) {
            logger.error('Failed to get CV profile by share token', {
                shareToken,
                error: error.message
            });
            return null;
        }
    }

    /**
     * Record view for analytics
     * @param {string} profileId - Profile ID
     * @returns {Object} View record result
     */
    async recordView(profileId) {
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                return { success: false, error: 'Profile not found' };
            }

            // Increment view count
            profile.incrementViewCount();

            // Track view details
            const viewId = this.generateId();
            const view = {
                id: viewId,
                profileId: profile.id,
                timestamp: new Date().toISOString(),
                ip: 'unknown', // Would be passed from request
                userAgent: 'unknown'
            };

            // Store view tracking
            if (!this.viewTracking.has(profile.id)) {
                this.viewTracking.set(profile.id, []);
            }
            this.viewTracking.get(profile.id).push(view);

            // Update profile
            this.cvProfiles.set(profile.id, profile);

            return { success: true, viewId, viewCount: profile.viewCount };

        } catch (error) {
            logger.error('Failed to record view', {
                profileId,
                error: error.message
            });
            return { success: false, error: error.message };
        }
    }

    /**
     * Get CV analytics for a profile
     * @param {string} profileId - Profile ID
     * @param {string} userId - User ID (for authorization)
     * @returns {Object} Analytics data
     */
    async getCVAnalytics(profileId, userId) {
        try {
            const profile = await this.getCVProfile(profileId);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            // Verify ownership
            if (profile.userId !== userId) {
                throw new Error('Unauthorized access to CV analytics');
            }

            const views = this.viewTracking.get(profileId) || [];
            const recentViews = views.filter(view => {
                const viewDate = new Date(view.timestamp);
                const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                return viewDate > weekAgo;
            });

            return {
                profileId: profile.id,
                viewCount: profile.viewCount,
                recentViews: recentViews.length,
                lastViewedAt: views.length > 0 ? views[views.length - 1].timestamp : null,
                isPublic: profile.isPublic,
                shareUrl: profile.getShareUrl(),
                analytics: profile.getAnalytics()
            };

        } catch (error) {
            logger.error('Failed to get CV analytics', {
                profileId,
                userId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Create or update CV profile
     * @param {string} userId - User ID
     * @param {Object} cvData - CV data
     * @returns {CVProfile} Created/updated profile
     */
    async createOrUpdateCVProfile(userId, cvData) {
        try {
            // Check if user already has a CV profile
            const existingProfile = await this.getCVProfileByUserId(userId);
            
            if (existingProfile) {
                // Update existing profile
                return await this.updateCVProfile(existingProfile.id, cvData);
            } else {
                // Create new profile
                const profileData = {
                    ...cvData,
                    userId: userId,
                    isPublic: false,
                    viewCount: 0
                };
                return await this.createCVProfile(profileData);
            }

        } catch (error) {
            logger.error('Failed to create or update CV profile', {
                userId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Update CV profile with authorization
     * @param {string} cvId - CV ID
     * @param {string} userId - User ID
     * @param {Object} cvData - CV data
     * @returns {CVProfile} Updated profile
     */
    async updateCVProfileWithAuth(cvId, userId, cvData) {
        try {
            const profile = await this.getCVProfile(cvId);
            if (!profile) {
                throw new Error('CV profile not found');
            }

            // Verify ownership
            if (profile.userId !== userId) {
                throw new Error('Unauthorized access to CV profile');
            }

            return await this.updateCVProfile(cvId, cvData);

        } catch (error) {
            logger.error('Failed to update CV profile', {
                cvId,
                userId,
                error: error.message
            });
            throw error;
        }
    }

    /**
     * Delete CV profile with authorization
     * @param {string} cvId - CV ID
     * @param {string} userId - User ID
     * @returns {boolean} Success status
     */
    async deleteCVProfileWithAuth(cvId, userId) {
        try {
            const profile = await this.getCVProfile(cvId);
            if (!profile) {
                return false;
            }

            // Verify ownership
            if (profile.userId !== userId) {
                throw new Error('Unauthorized access to CV profile');
            }

            return await this.deleteCVProfile(cvId);

        } catch (error) {
            logger.error('Failed to delete CV profile', {
                cvId,
                userId,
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
        return 'cvp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
}


