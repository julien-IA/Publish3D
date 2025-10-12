/**
 * SocialAccount model for Publish3D application
 * Represents a linked social media account
 */

export class SocialAccount {
    constructor(data) {
        this.id = data.id || null;
        this.userId = data.userId || null;
        this.platform = data.platform || '';
        this.platformUserId = data.platformUserId || '';
        this.accessToken = data.accessToken || '';
        this.refreshToken = data.refreshToken || '';
        this.tokenExpiresAt = data.tokenExpiresAt || null;
        this.isActive = data.isActive || true;
        this.connectedAt = data.connectedAt || new Date();
        this.lastUsedAt = data.lastUsedAt || null;
    }

    /**
     * Valid platforms
     */
    static get VALID_PLATFORMS() {
        return ['instagram', 'linkedin', 'twitter', 'tiktok'];
    }

    /**
     * Validate social account data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];

        // User ID validation
        if (!this.userId) {
            errors.push('User ID is required');
        }

        // Platform validation
        if (!this.platform || !SocialAccount.VALID_PLATFORMS.includes(this.platform)) {
            errors.push('Valid platform is required');
        }

        // Platform user ID validation
        if (!this.platformUserId) {
            errors.push('Platform user ID is required');
        }

        // Access token validation
        if (!this.accessToken) {
            errors.push('Access token is required');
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
            platform: this.platform,
            platform_user_id: this.platformUserId,
            access_token: this.accessToken, // Will be encrypted before storage
            refresh_token: this.refreshToken, // Will be encrypted before storage
            token_expires_at: this.tokenExpiresAt,
            is_active: this.isActive,
            connected_at: this.connectedAt,
            last_used_at: this.lastUsedAt
        };
    }

    /**
     * Create from database format
     * @param {Object} dbData - Database data
     * @returns {SocialAccount} SocialAccount instance
     */
    static fromDatabase(dbData) {
        return new SocialAccount({
            id: dbData.id,
            userId: dbData.user_id,
            platform: dbData.platform,
            platformUserId: dbData.platform_user_id,
            accessToken: dbData.access_token, // Will be decrypted after retrieval
            refreshToken: dbData.refresh_token, // Will be decrypted after retrieval
            tokenExpiresAt: dbData.token_expires_at,
            isActive: dbData.is_active,
            connectedAt: dbData.connected_at,
            lastUsedAt: dbData.last_used_at
        });
    }

    /**
     * Check if token is expired
     * @returns {boolean} True if token is expired
     */
    isTokenExpired() {
        if (!this.tokenExpiresAt) {
            return false;
        }
        return new Date() > new Date(this.tokenExpiresAt);
    }

    /**
     * Update last used timestamp
     */
    updateLastUsed() {
        this.lastUsedAt = new Date();
    }

    /**
     * Get platform display name
     * @returns {string} Human-readable platform name
     */
    getPlatformDisplayName() {
        const displayNames = {
            instagram: 'Instagram',
            linkedin: 'LinkedIn',
            twitter: 'Twitter',
            tiktok: 'TikTok'
        };
        return displayNames[this.platform] || this.platform;
    }

    /**
     * Get platform API base URL
     * @returns {string} API base URL
     */
    getApiBaseUrl() {
        const apiUrls = {
            instagram: 'https://graph.instagram.com',
            linkedin: 'https://api.linkedin.com/v2',
            twitter: 'https://api.twitter.com/2',
            tiktok: 'https://open-api.tiktok.com'
        };
        return apiUrls[this.platform] || '';
    }

    /**
     * Check if account is ready for publishing
     * @returns {boolean} True if ready
     */
    isReadyForPublishing() {
        return this.isActive && !this.isTokenExpired() && this.accessToken;
    }

    /**
     * Get account status
     * @returns {string} Account status
     */
    getStatus() {
        if (!this.isActive) {
            return 'inactive';
        }
        if (this.isTokenExpired()) {
            return 'expired';
        }
        return 'active';
    }
}



