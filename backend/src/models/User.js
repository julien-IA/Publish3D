/**
 * User model for Publish3D application
 * Represents an étudiant (student) user
 */

export class User {
    constructor(data) {
        this.id = data.id || null;
        this.email = data.email || '';
        this.displayName = data.displayName || '';
        this.createdAt = data.createdAt || new Date();
        this.lastLoginAt = data.lastLoginAt || null;
        this.preferences = data.preferences || {};
        this.rgpdConsent = data.rgpdConsent || false;
        this.rgpdConsentDate = data.rgpdConsentDate || null;
        this.status = data.status || 'pending';
    }

    /**
     * Validate user data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];

        // Email validation
        if (!this.email || !this.isValidEmail(this.email)) {
            errors.push('Valid email is required');
        }

        // Display name validation
        if (!this.displayName || this.displayName.length < 2 || this.displayName.length > 50) {
            errors.push('Display name must be between 2 and 50 characters');
        }

        // RGPD consent validation
        if (!this.rgpdConsent) {
            errors.push('RGPD consent is required');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Check if email format is valid
     * @param {string} email - Email to validate
     * @returns {boolean} True if valid
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Convert to database format
     * @returns {Object} Database-ready object
     */
    toDatabase() {
        return {
            id: this.id,
            email: this.email.toLowerCase().trim(),
            display_name: this.displayName.trim(),
            created_at: this.createdAt,
            last_login_at: this.lastLoginAt,
            preferences: JSON.stringify(this.preferences),
            rgpd_consent: this.rgpdConsent,
            rgpd_consent_date: this.rgpdConsentDate,
            status: this.status
        };
    }

    /**
     * Create from database format
     * @param {Object} dbData - Database data
     * @returns {User} User instance
     */
    static fromDatabase(dbData) {
        return new User({
            id: dbData.id,
            email: dbData.email,
            displayName: dbData.display_name,
            createdAt: dbData.created_at,
            lastLoginAt: dbData.last_login_at,
            preferences: typeof dbData.preferences === 'string' 
                ? JSON.parse(dbData.preferences) 
                : dbData.preferences,
            rgpdConsent: dbData.rgpd_consent,
            rgpdConsentDate: dbData.rgpd_consent_date,
            status: dbData.status
        });
    }

    /**
     * Update last login timestamp
     */
    updateLastLogin() {
        this.lastLoginAt = new Date();
    }

    /**
     * Check if user is active
     * @returns {boolean} True if user is active
     */
    isActive() {
        return this.status === 'active';
    }

    /**
     * Get user preferences with defaults
     * @returns {Object} User preferences
     */
    getPreferences() {
        return {
            defaultHashtags: ['#3D', '#animation'],
            privacyLevel: 'public',
            notificationSettings: {
                email: true,
                push: false
            },
            ...this.preferences
        };
    }
}



