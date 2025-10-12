/**
 * Work model for Publish3D frontend
 * Represents a 3D creation stored locally
 */

export class Work {
    constructor(data) {
        this.id = data.id || this.generateId();
        this.title = data.title || '';
        this.description = data.description || '';
        this.filePath = data.filePath || '';
        this.fileSize = data.fileSize || 0;
        this.fileType = data.fileType || '';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.modifiedAt = data.modifiedAt || new Date().toISOString();
        this.tags = data.tags || [];
        this.protectionEnabled = data.protectionEnabled || false;
        this.watermarkSettings = data.watermarkSettings || {};
        this.metadata = data.metadata || {};
    }

    /**
     * Valid file types
     */
    static get VALID_FILE_TYPES() {
        return [
            'image/jpeg', 'image/png', 'image/webp', 'image/gif',
            'video/mp4', 'video/webm', 'video/quicktime'
        ];
    }

    /**
     * Generate unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return 'work_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Validate work data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];

        // Title validation
        if (!this.title || this.title.trim().length < 2) {
            errors.push('Title must be at least 2 characters long');
        }

        if (this.title && this.title.length > 100) {
            errors.push('Title must be less than 100 characters');
        }

        // File path validation
        if (!this.filePath) {
            errors.push('File path is required');
        }

        // File type validation
        if (!this.fileType || !Work.VALID_FILE_TYPES.includes(this.fileType)) {
            errors.push('Valid file type is required');
        }

        // File size validation
        if (this.fileSize <= 0) {
            errors.push('File size must be greater than 0');
        }

        // Tags validation
        if (this.tags && !Array.isArray(this.tags)) {
            errors.push('Tags must be an array');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Convert to storage format
     * @returns {Object} Storage-ready object
     */
    toStorage() {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            filePath: this.filePath,
            fileSize: this.fileSize,
            fileType: this.fileType,
            createdAt: this.createdAt,
            modifiedAt: this.modifiedAt,
            tags: this.tags,
            protectionEnabled: this.protectionEnabled,
            watermarkSettings: this.watermarkSettings,
            metadata: this.metadata
        };
    }

    /**
     * Create from storage format
     * @param {Object} storageData - Storage data
     * @returns {Work} Work instance
     */
    static fromStorage(storageData) {
        return new Work(storageData);
    }

    /**
     * Update work data
     * @param {Object} updates - Updates to apply
     */
    update(updates) {
        Object.keys(updates).forEach(key => {
            if (this.hasOwnProperty(key)) {
                this[key] = updates[key];
            }
        });
        this.modifiedAt = new Date().toISOString();
    }

    /**
     * Add tag
     * @param {string} tag - Tag to add
     */
    addTag(tag) {
        if (tag && !this.tags.includes(tag)) {
            this.tags.push(tag);
            this.modifiedAt = new Date().toISOString();
        }
    }

    /**
     * Remove tag
     * @param {string} tag - Tag to remove
     */
    removeTag(tag) {
        const index = this.tags.indexOf(tag);
        if (index > -1) {
            this.tags.splice(index, 1);
            this.modifiedAt = new Date().toISOString();
        }
    }

    /**
     * Set tags
     * @param {Array} tags - Tags array
     */
    setTags(tags) {
        if (Array.isArray(tags)) {
            this.tags = [...new Set(tags)]; // Remove duplicates
            this.modifiedAt = new Date().toISOString();
        }
    }

    /**
     * Enable protection
     * @param {Object} settings - Protection settings
     */
    enableProtection(settings = {}) {
        this.protectionEnabled = true;
        this.watermarkSettings = {
            text: '© Publish3D',
            position: 'bottom-right',
            opacity: 0.7,
            fontSize: 16,
            color: '#FFFFFF',
            ...settings
        };
        this.modifiedAt = new Date().toISOString();
    }

    /**
     * Disable protection
     */
    disableProtection() {
        this.protectionEnabled = false;
        this.watermarkSettings = {};
        this.modifiedAt = new Date().toISOString();
    }

    /**
     * Check if work is an image
     * @returns {boolean} True if image
     */
    isImage() {
        return this.fileType.startsWith('image/');
    }

    /**
     * Check if work is a video
     * @returns {boolean} True if video
     */
    isVideo() {
        return this.fileType.startsWith('video/');
    }

    /**
     * Get file extension
     * @returns {string} File extension
     */
    getFileExtension() {
        return this.filePath.split('.').pop().toLowerCase();
    }

    /**
     * Get formatted file size
     * @returns {string} Formatted file size
     */
    getFormattedFileSize() {
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        if (this.fileSize === 0) return '0 Bytes';
        const i = Math.floor(Math.log(this.fileSize) / Math.log(1024));
        return Math.round(this.fileSize / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    /**
     * Get work age in days
     * @returns {number} Age in days
     */
    getAgeInDays() {
        const now = new Date();
        const created = new Date(this.createdAt);
        return Math.floor((now - created) / (1000 * 60 * 60 * 24));
    }

    /**
     * Get work summary
     * @returns {Object} Work summary
     */
    getSummary() {
        return {
            id: this.id,
            title: this.title,
            fileType: this.fileType,
            fileSize: this.getFormattedFileSize(),
            tags: this.tags,
            protectionEnabled: this.protectionEnabled,
            age: this.getAgeInDays(),
            createdAt: this.createdAt,
            modifiedAt: this.modifiedAt
        };
    }

    /**
     * Get metadata with defaults
     * @returns {Object} Metadata with defaults
     */
    getMetadata() {
        return {
            author: '',
            copyright: '',
            license: 'All rights reserved',
            software: '',
            renderSettings: {},
            ...this.metadata
        };
    }

    /**
     * Set metadata
     * @param {Object} metadata - Metadata to set
     */
    setMetadata(metadata) {
        this.metadata = {
            ...this.metadata,
            ...metadata
        };
        this.modifiedAt = new Date().toISOString();
    }

    /**
     * Get watermark settings with defaults
     * @returns {Object} Watermark settings
     */
    getWatermarkSettings() {
        return {
            text: '© Publish3D',
            position: 'bottom-right',
            opacity: 0.7,
            fontSize: 16,
            color: '#FFFFFF',
            fontFamily: 'Arial, sans-serif',
            ...this.watermarkSettings
        };
    }

    /**
     * Update watermark settings
     * @param {Object} settings - New settings
     */
    updateWatermarkSettings(settings) {
        this.watermarkSettings = {
            ...this.watermarkSettings,
            ...settings
        };
        this.modifiedAt = new Date().toISOString();
    }

    /**
     * Check if work has been modified recently
     * @param {number} hours - Hours threshold
     * @returns {boolean} True if modified recently
     */
    isRecentlyModified(hours = 24) {
        const now = new Date();
        const modified = new Date(this.modifiedAt);
        const diffHours = (now - modified) / (1000 * 60 * 60);
        return diffHours < hours;
    }

    /**
     * Get work for publication
     * @returns {Object} Publication-ready work data
     */
    getForPublication() {
        return {
            id: this.id,
            title: this.title,
            description: this.description,
            filePath: this.filePath,
            fileType: this.fileType,
            tags: this.tags,
            protectionEnabled: this.protectionEnabled,
            watermarkSettings: this.getWatermarkSettings(),
            metadata: this.getMetadata()
        };
    }

    /**
     * Clone work
     * @returns {Work} Cloned work instance
     */
    clone() {
        const clonedData = this.toStorage();
        clonedData.id = this.generateId();
        clonedData.title = `${this.title} (Copy)`;
        clonedData.createdAt = new Date().toISOString();
        clonedData.modifiedAt = new Date().toISOString();
        return new Work(clonedData);
    }

    /**
     * Export work data
     * @returns {Object} Exportable work data
     */
    export() {
        return {
            version: '1.0.0',
            exportDate: new Date().toISOString(),
            work: this.toStorage()
        };
    }

    /**
     * Import work data
     * @param {Object} importData - Import data
     * @returns {Work} Imported work instance
     */
    static import(importData) {
        if (!importData.work) {
            throw new Error('Invalid import data');
        }

        const workData = importData.work;
        workData.id = new Work().generateId(); // Generate new ID
        workData.createdAt = new Date().toISOString();
        workData.modifiedAt = new Date().toISOString();

        return new Work(workData);
    }
}


