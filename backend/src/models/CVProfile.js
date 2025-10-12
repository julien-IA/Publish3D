/**
 * CVProfile model for Publish3D application
 * Represents a shareable CV profile
 */

import crypto from 'crypto';

export class CVProfile {
    constructor(data) {
        this.id = data.id || null;
        this.userId = data.userId || null;
        this.shareToken = data.shareToken || this.generateShareToken();
        this.isPublic = data.isPublic || false;
        this.lastUpdatedAt = data.lastUpdatedAt || new Date();
        this.viewCount = data.viewCount || 0;
        this.metadata = data.metadata || {};
    }

    /**
     * Generate secure share token
     * @returns {string} Secure share token
     */
    generateShareToken() {
        return crypto.randomBytes(32).toString('hex');
    }

    /**
     * Validate CV profile data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];

        // User ID validation
        if (!this.userId) {
            errors.push('User ID is required');
        }

        // Share token validation
        if (!this.shareToken || this.shareToken.length < 32) {
            errors.push('Valid share token is required');
        }

        // Metadata validation
        if (this.metadata && typeof this.metadata !== 'object') {
            errors.push('Metadata must be an object');
        }

        // Metadata size validation
        if (this.metadata && JSON.stringify(this.metadata).length > 1024) {
            errors.push('Metadata size exceeds limit (1KB)');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Convert to database format
     * @returns {Object} Database-ready object
     */
    toDatabase() {
        return {
            id: this.id,
            user_id: this.userId,
            share_token: this.shareToken,
            is_public: this.isPublic,
            last_updated_at: this.lastUpdatedAt,
            view_count: this.viewCount,
            metadata: JSON.stringify(this.metadata)
        };
    }

    /**
     * Create from database format
     * @param {Object} dbData - Database data
     * @returns {CVProfile} CVProfile instance
     */
    static fromDatabase(dbData) {
        return new CVProfile({
            id: dbData.id,
            userId: dbData.user_id,
            shareToken: dbData.share_token,
            isPublic: dbData.is_public,
            lastUpdatedAt: dbData.last_updated_at,
            viewCount: dbData.view_count,
            metadata: typeof dbData.metadata === 'string' 
                ? JSON.parse(dbData.metadata) 
                : dbData.metadata
        });
    }

    /**
     * Update profile metadata
     * @param {Object} newMetadata - New metadata
     */
    updateMetadata(newMetadata) {
        this.metadata = {
            ...this.metadata,
            ...newMetadata
        };
        this.lastUpdatedAt = new Date();
    }

    /**
     * Set profile public status
     * @param {boolean} isPublic - Public status
     */
    setPublic(isPublic) {
        this.isPublic = isPublic;
        this.lastUpdatedAt = new Date();
    }

    /**
     * Increment view count
     */
    incrementViewCount() {
        this.viewCount++;
    }

    /**
     * Get share URL
     * @param {string} baseUrl - Base URL for sharing
     * @returns {string} Share URL
     */
    getShareUrl(baseUrl = 'https://publish3d.app') {
        return `${baseUrl}/cv/${this.shareToken}`;
    }

    /**
     * Get profile summary
     * @returns {Object} Profile summary
     */
    getSummary() {
        return {
            id: this.id,
            shareToken: this.shareToken,
            isPublic: this.isPublic,
            viewCount: this.viewCount,
            lastUpdatedAt: this.lastUpdatedAt,
            shareUrl: this.getShareUrl()
        };
    }

    /**
     * Get metadata with defaults
     * @returns {Object} Metadata with defaults
     */
    getMetadata() {
        return {
            title: 'CV Professionnel',
            description: 'Portfolio et CV d\'étudiant en animation 3D',
            tags: [],
            theme: 'modern',
            layout: 'standard',
            ...this.metadata
        };
    }

    /**
     * Check if profile is recently updated
     * @param {number} hours - Hours threshold
     * @returns {boolean} True if recently updated
     */
    isRecentlyUpdated(hours = 24) {
        const now = new Date();
        const updated = new Date(this.lastUpdatedAt);
        const diffHours = (now - updated) / (1000 * 60 * 60);
        return diffHours < hours;
    }

    /**
     * Get profile age in days
     * @returns {number} Age in days
     */
    getAgeInDays() {
        const now = new Date();
        const created = new Date(this.lastUpdatedAt);
        return Math.floor((now - created) / (1000 * 60 * 60 * 24));
    }

    /**
     * Validate share token format
     * @param {string} token - Token to validate
     * @returns {boolean} True if valid format
     */
    static isValidShareToken(token) {
        return token && typeof token === 'string' && token.length >= 32 && /^[a-f0-9]+$/i.test(token);
    }

    /**
     * Generate QR code data
     * @param {string} baseUrl - Base URL for QR code
     * @returns {Object} QR code data
     */
    getQRCodeData(baseUrl = 'https://publish3d.app') {
        return {
            url: this.getShareUrl(baseUrl),
            title: this.getMetadata().title,
            description: this.getMetadata().description
        };
    }

    /**
     * Get analytics data
     * @returns {Object} Analytics data
     */
    getAnalytics() {
        return {
            viewCount: this.viewCount,
            lastViewedAt: this.lastUpdatedAt,
            isPublic: this.isPublic,
            ageInDays: this.getAgeInDays(),
            recentlyUpdated: this.isRecentlyUpdated()
        };
    }

    /**
     * Clone profile
     * @returns {CVProfile} Cloned profile
     */
    clone() {
        const clonedData = {
            ...this,
            id: null,
            shareToken: this.generateShareToken(),
            viewCount: 0,
            lastUpdatedAt: new Date()
        };
        return new CVProfile(clonedData);
    }

    /**
     * Export profile data
     * @returns {Object} Exportable profile data
     */
    export() {
        return {
            version: '1.0.0',
            exportDate: new Date().toISOString(),
            profile: {
                id: this.id,
                shareToken: this.shareToken,
                isPublic: this.isPublic,
                lastUpdatedAt: this.lastUpdatedAt,
                viewCount: this.viewCount,
                metadata: this.metadata
            }
        };
    }

    /**
     * Import profile data
     * @param {Object} importData - Import data
     * @returns {CVProfile} Imported profile
     */
    static import(importData) {
        if (!importData.profile) {
            throw new Error('Invalid import data');
        }

        const profileData = importData.profile;
        profileData.id = null; // Generate new ID
        profileData.shareToken = new CVProfile().generateShareToken(); // Generate new token
        profileData.viewCount = 0; // Reset view count
        profileData.lastUpdatedAt = new Date(); // Update timestamp

        return new CVProfile(profileData);
    }
}


