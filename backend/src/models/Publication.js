/**
 * Publication model for Publish3D application
 * Represents a publication instance on a social media platform
 */

export class Publication {
    constructor(data) {
        this.id = data.id || null;
        this.userId = data.userId || null;
        this.socialAccountId = data.socialAccountId || null;
        this.localWorkId = data.localWorkId || '';
        this.platformPostId = data.platformPostId || '';
        this.status = data.status || 'pending';
        this.scheduledAt = data.scheduledAt || null;
        this.publishedAt = data.publishedAt || null;
        this.errorMessage = data.errorMessage || null;
        this.metadata = data.metadata || {};
        this.createdAt = data.createdAt || new Date();
        this.updatedAt = data.updatedAt || new Date();
    }

    /**
     * Valid publication statuses
     */
    static get VALID_STATUSES() {
        return ['pending', 'published', 'failed', 'scheduled', 'cancelled'];
    }

    /**
     * Validate publication data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];

        // User ID validation
        if (!this.userId) {
            errors.push('User ID is required');
        }

        // Social account ID validation
        if (!this.socialAccountId) {
            errors.push('Social account ID is required');
        }

        // Local work ID validation
        if (!this.localWorkId) {
            errors.push('Local work ID is required');
        }

        // Status validation
        if (!this.status || !Publication.VALID_STATUSES.includes(this.status)) {
            errors.push('Valid status is required');
        }

        // Scheduled date validation
        if (this.status === 'scheduled' && (!this.scheduledAt || new Date(this.scheduledAt) <= new Date())) {
            errors.push('Scheduled date must be in the future');
        }

        // Metadata validation
        if (this.metadata && typeof this.metadata !== 'object') {
            errors.push('Metadata must be an object');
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
            social_account_id: this.socialAccountId,
            local_work_id: this.localWorkId,
            platform_post_id: this.platformPostId,
            status: this.status,
            scheduled_at: this.scheduledAt,
            published_at: this.publishedAt,
            error_message: this.errorMessage,
            metadata: JSON.stringify(this.metadata),
            created_at: this.createdAt,
            updated_at: this.updatedAt
        };
    }

    /**
     * Create from database format
     * @param {Object} dbData - Database data
     * @returns {Publication} Publication instance
     */
    static fromDatabase(dbData) {
        return new Publication({
            id: dbData.id,
            userId: dbData.user_id,
            socialAccountId: dbData.social_account_id,
            localWorkId: dbData.local_work_id,
            platformPostId: dbData.platform_post_id,
            status: dbData.status,
            scheduledAt: dbData.scheduled_at,
            publishedAt: dbData.published_at,
            errorMessage: dbData.error_message,
            metadata: typeof dbData.metadata === 'string' 
                ? JSON.parse(dbData.metadata) 
                : dbData.metadata,
            createdAt: dbData.created_at,
            updatedAt: dbData.updated_at
        });
    }

    /**
     * Update publication status
     * @param {string} newStatus - New status
     * @param {string} errorMessage - Error message if failed
     * @param {string} platformPostId - Platform post ID if published
     */
    updateStatus(newStatus, errorMessage = null, platformPostId = null) {
        if (!Publication.VALID_STATUSES.includes(newStatus)) {
            throw new Error(`Invalid status: ${newStatus}`);
        }

        this.status = newStatus;
        this.updatedAt = new Date();

        if (newStatus === 'published') {
            this.publishedAt = new Date();
            if (platformPostId) {
                this.platformPostId = platformPostId;
            }
        } else if (newStatus === 'failed') {
            this.errorMessage = errorMessage;
        }
    }

    /**
     * Check if publication is ready to be published
     * @returns {boolean} True if ready
     */
    isReadyToPublish() {
        return this.status === 'pending' || 
               (this.status === 'scheduled' && new Date(this.scheduledAt) <= new Date());
    }

    /**
     * Check if publication is completed
     * @returns {boolean} True if completed
     */
    isCompleted() {
        return this.status === 'published' || this.status === 'failed' || this.status === 'cancelled';
    }

    /**
     * Get publication age in minutes
     * @returns {number} Age in minutes
     */
    getAgeInMinutes() {
        const now = new Date();
        const created = new Date(this.createdAt);
        return Math.floor((now - created) / (1000 * 60));
    }

    /**
     * Get time until scheduled publication
     * @returns {number|null} Minutes until scheduled, null if not scheduled
     */
    getTimeUntilScheduled() {
        if (this.status !== 'scheduled' || !this.scheduledAt) {
            return null;
        }

        const now = new Date();
        const scheduled = new Date(this.scheduledAt);
        const diff = scheduled - now;

        return diff > 0 ? Math.floor(diff / (1000 * 60)) : 0;
    }

    /**
     * Get publication summary
     * @returns {Object} Publication summary
     */
    getSummary() {
        return {
            id: this.id,
            status: this.status,
            platformPostId: this.platformPostId,
            scheduledAt: this.scheduledAt,
            publishedAt: this.publishedAt,
            errorMessage: this.errorMessage,
            age: this.getAgeInMinutes(),
            timeUntilScheduled: this.getTimeUntilScheduled()
        };
    }

    /**
     * Get metadata with defaults
     * @returns {Object} Metadata with defaults
     */
    getMetadata() {
        return {
            description: '',
            hashtags: [],
            tags: [],
            location: null,
            ...this.metadata
        };
    }

    /**
     * Add hashtags to metadata
     * @param {Array} hashtags - Hashtags to add
     */
    addHashtags(hashtags) {
        if (!Array.isArray(hashtags)) {
            hashtags = [hashtags];
        }

        const currentHashtags = this.getMetadata().hashtags || [];
        const newHashtags = [...new Set([...currentHashtags, ...hashtags])];
        
        this.metadata = {
            ...this.metadata,
            hashtags: newHashtags
        };
    }

    /**
     * Set description in metadata
     * @param {string} description - Description text
     */
    setDescription(description) {
        this.metadata = {
            ...this.metadata,
            description: description || ''
        };
    }

    /**
     * Get formatted description with hashtags
     * @returns {string} Formatted description
     */
    getFormattedDescription() {
        const metadata = this.getMetadata();
        const description = metadata.description || '';
        const hashtags = metadata.hashtags || [];
        
        if (hashtags.length === 0) {
            return description;
        }

        const hashtagString = hashtags.map(tag => 
            tag.startsWith('#') ? tag : `#${tag}`
        ).join(' ');

        return description ? `${description}\n\n${hashtagString}` : hashtagString;
    }

    /**
     * Check if publication can be retried
     * @returns {boolean} True if can be retried
     */
    canRetry() {
        return this.status === 'failed' && this.getAgeInMinutes() < 60; // Can retry within 1 hour
    }

    /**
     * Reset publication for retry
     */
    retry() {
        if (!this.canRetry()) {
            throw new Error('Publication cannot be retried');
        }

        this.status = 'pending';
        this.errorMessage = null;
        this.platformPostId = '';
        this.updatedAt = new Date();
    }

    /**
     * Cancel publication
     */
    cancel() {
        if (this.isCompleted()) {
            throw new Error('Cannot cancel completed publication');
        }

        this.status = 'cancelled';
        this.updatedAt = new Date();
    }
}


