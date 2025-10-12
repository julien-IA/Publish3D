/**
 * Local Storage Service for Publish3D frontend
 * Manages local storage of CV data, works, and user preferences
 * Implements RGPD-compliant local-first data storage
 */

class LocalStorageService {
    constructor() {
        this.storageKeys = {
            cvData: 'publish3d_cv_data',
            works: 'publish3d_works',
            userPreferences: 'publish3d_user_preferences',
            publicationHistory: 'publish3d_publication_history',
            socialAccounts: 'publish3d_social_accounts',
            protectionSettings: 'publish3d_protection_settings'
        };
        
        this.maxStorageSize = 50 * 1024 * 1024; // 50MB limit
        this.compressionEnabled = true;
    }

    /**
     * Check if localStorage is available
     * @returns {boolean} True if available
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }

    /**
     * Get storage usage information
     * @returns {Object} Storage usage data
     */
    getStorageInfo() {
        if (!this.isStorageAvailable()) {
            return { available: false, used: 0, free: 0 };
        }

        let used = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                used += localStorage[key].length + key.length;
            }
        }

        return {
            available: true,
            used: used,
            free: this.maxStorageSize - used,
            percentage: (used / this.maxStorageSize) * 100
        };
    }

    /**
     * Compress data using simple JSON compression
     * @param {Object} data - Data to compress
     * @returns {string} Compressed data
     */
    compress(data) {
        if (!this.compressionEnabled) {
            return JSON.stringify(data);
        }

        try {
            // Simple compression by removing unnecessary whitespace
            return JSON.stringify(data, null, 0);
        } catch (error) {
            console.warn('Compression failed, using uncompressed data:', error);
            return JSON.stringify(data);
        }
    }

    /**
     * Decompress data
     * @param {string} compressedData - Compressed data
     * @returns {Object} Decompressed data
     */
    decompress(compressedData) {
        try {
            return JSON.parse(compressedData);
        } catch (error) {
            console.error('Decompression failed:', error);
            return null;
        }
    }

    /**
     * Store data in localStorage
     * @param {string} key - Storage key
     * @param {Object} data - Data to store
     * @returns {boolean} Success status
     */
    setItem(key, data) {
        if (!this.isStorageAvailable()) {
            console.error('localStorage is not available');
            return false;
        }

        try {
            const compressedData = this.compress(data);
            const size = compressedData.length;

            // Check storage limit
            if (size > this.maxStorageSize) {
                console.error('Data size exceeds storage limit');
                return false;
            }

            localStorage.setItem(key, compressedData);
            
            // Log storage event for RGPD compliance
            this.logStorageEvent('store', key, size);
            
            return true;
        } catch (error) {
            console.error('Failed to store data:', error);
            return false;
        }
    }

    /**
     * Retrieve data from localStorage
     * @param {string} key - Storage key
     * @returns {Object|null} Retrieved data
     */
    getItem(key) {
        if (!this.isStorageAvailable()) {
            console.error('localStorage is not available');
            return null;
        }

        try {
            const compressedData = localStorage.getItem(key);
            if (!compressedData) {
                return null;
            }

            const data = this.decompress(compressedData);
            
            // Log storage event for RGPD compliance
            this.logStorageEvent('retrieve', key, compressedData.length);
            
            return data;
        } catch (error) {
            console.error('Failed to retrieve data:', error);
            return null;
        }
    }

    /**
     * Remove data from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} Success status
     */
    removeItem(key) {
        if (!this.isStorageAvailable()) {
            console.error('localStorage is not available');
            return false;
        }

        try {
            localStorage.removeItem(key);
            
            // Log storage event for RGPD compliance
            this.logStorageEvent('remove', key, 0);
            
            return true;
        } catch (error) {
            console.error('Failed to remove data:', error);
            return false;
        }
    }

    /**
     * Clear all application data
     * @returns {boolean} Success status
     */
    clearAll() {
        if (!this.isStorageAvailable()) {
            console.error('localStorage is not available');
            return false;
        }

        try {
            Object.values(this.storageKeys).forEach(key => {
                localStorage.removeItem(key);
            });
            
            // Log storage event for RGPD compliance
            this.logStorageEvent('clear_all', 'all', 0);
            
            return true;
        } catch (error) {
            console.error('Failed to clear all data:', error);
            return false;
        }
    }

    /**
     * Log storage events for RGPD compliance
     * @param {string} action - Action performed
     * @param {string} key - Storage key
     * @param {number} size - Data size
     */
    logStorageEvent(action, key, size) {
        const event = {
            action,
            key,
            size,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };

        // Store in a separate log for RGPD compliance
        const logs = this.getItem('publish3d_storage_logs') || [];
        logs.push(event);
        
        // Keep only last 100 log entries
        if (logs.length > 100) {
            logs.splice(0, logs.length - 100);
        }
        
        this.setItem('publish3d_storage_logs', logs);
    }

    // CV Data Management
    /**
     * Save CV data
     * @param {Object} cvData - CV data to save
     * @returns {boolean} Success status
     */
    saveCVData(cvData) {
        return this.setItem(this.storageKeys.cvData, cvData);
    }

    /**
     * Load CV data
     * @returns {Object|null} CV data
     */
    loadCVData() {
        return this.getItem(this.storageKeys.cvData);
    }

    /**
     * Delete CV data
     * @returns {boolean} Success status
     */
    deleteCVData() {
        return this.removeItem(this.storageKeys.cvData);
    }

    // Works Management
    /**
     * Save works data
     * @param {Array} works - Works array to save
     * @returns {boolean} Success status
     */
    saveWorks(works) {
        return this.setItem(this.storageKeys.works, works);
    }

    /**
     * Load works data
     * @returns {Array|null} Works array
     */
    loadWorks() {
        return this.getItem(this.storageKeys.works) || [];
    }

    /**
     * Add a new work
     * @param {Object} work - Work to add
     * @returns {boolean} Success status
     */
    addWork(work) {
        const works = this.loadWorks();
        works.push({
            ...work,
            id: work.id || this.generateId(),
            createdAt: new Date().toISOString(),
            modifiedAt: new Date().toISOString()
        });
        return this.saveWorks(works);
    }

    /**
     * Update an existing work
     * @param {string} workId - Work ID
     * @param {Object} updates - Updates to apply
     * @returns {boolean} Success status
     */
    updateWork(workId, updates) {
        const works = this.loadWorks();
        const index = works.findIndex(work => work.id === workId);
        
        if (index === -1) {
            return false;
        }

        works[index] = {
            ...works[index],
            ...updates,
            modifiedAt: new Date().toISOString()
        };

        return this.saveWorks(works);
    }

    /**
     * Delete a work
     * @param {string} workId - Work ID
     * @returns {boolean} Success status
     */
    deleteWork(workId) {
        const works = this.loadWorks();
        const filteredWorks = works.filter(work => work.id !== workId);
        return this.saveWorks(filteredWorks);
    }

    // User Preferences Management
    /**
     * Save user preferences
     * @param {Object} preferences - Preferences to save
     * @returns {boolean} Success status
     */
    saveUserPreferences(preferences) {
        return this.setItem(this.storageKeys.userPreferences, preferences);
    }

    /**
     * Load user preferences
     * @returns {Object|null} User preferences
     */
    loadUserPreferences() {
        return this.getItem(this.storageKeys.userPreferences);
    }

    // Publication History Management
    /**
     * Save publication history
     * @param {Array} history - Publication history
     * @returns {boolean} Success status
     */
    savePublicationHistory(history) {
        return this.setItem(this.storageKeys.publicationHistory, history);
    }

    /**
     * Load publication history
     * @returns {Array|null} Publication history
     */
    loadPublicationHistory() {
        return this.getItem(this.storageKeys.publicationHistory) || [];
    }

    /**
     * Add publication to history
     * @param {Object} publication - Publication to add
     * @returns {boolean} Success status
     */
    addPublicationToHistory(publication) {
        const history = this.loadPublicationHistory();
        history.push({
            ...publication,
            id: publication.id || this.generateId(),
            timestamp: new Date().toISOString()
        });
        return this.savePublicationHistory(history);
    }

    // Social Accounts Management
    /**
     * Save social accounts
     * @param {Array} accounts - Social accounts
     * @returns {boolean} Success status
     */
    saveSocialAccounts(accounts) {
        return this.setItem(this.storageKeys.socialAccounts, accounts);
    }

    /**
     * Load social accounts
     * @returns {Array|null} Social accounts
     */
    loadSocialAccounts() {
        return this.getItem(this.storageKeys.socialAccounts) || [];
    }

    // Protection Settings Management
    /**
     * Save protection settings
     * @param {Object} settings - Protection settings
     * @returns {boolean} Success status
     */
    saveProtectionSettings(settings) {
        return this.setItem(this.storageKeys.protectionSettings, settings);
    }

    /**
     * Load protection settings
     * @returns {Object|null} Protection settings
     */
    loadProtectionSettings() {
        return this.getItem(this.storageKeys.protectionSettings);
    }

    // Utility Methods
    /**
     * Generate unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Export all data for portability
     * @returns {Object} All stored data
     */
    exportAllData() {
        const data = {};
        Object.entries(this.storageKeys).forEach(([key, storageKey]) => {
            data[key] = this.getItem(storageKey);
        });
        
        return {
            exportDate: new Date().toISOString(),
            version: '1.0.0',
            data
        };
    }

    /**
     * Import data from export
     * @param {Object} exportData - Exported data
     * @returns {boolean} Success status
     */
    importData(exportData) {
        try {
            if (!exportData.data || !exportData.version) {
                return false;
            }

            Object.entries(exportData.data).forEach(([key, value]) => {
                if (this.storageKeys[key] && value !== null) {
                    this.setItem(this.storageKeys[key], value);
                }
            });

            return true;
        } catch (error) {
            console.error('Failed to import data:', error);
            return false;
        }
    }
}

export const localStorageService = new LocalStorageService();


