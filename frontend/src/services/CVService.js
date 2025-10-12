/**
 * CV Service for Frontend
 * Manages CV data in local storage and API communication
 */

import { CVData } from '../models/CVData.js';
import { LocalStorageService } from './LocalStorageService.js';

export class CVService {
    constructor() {
        this.localStorage = new LocalStorageService();
        this.apiBaseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
    }

    /**
     * Get CV data from local storage
     * @returns {CVData|null} CV data or null
     */
    async getCVData() {
        try {
            const cvData = await this.localStorage.get('cvData');
            return cvData ? new CVData(cvData) : null;
        } catch (error) {
            console.error('Failed to get CV data from local storage:', error);
            return null;
        }
    }

    /**
     * Save CV data to local storage
     * @param {CVData} cvData - CV data to save
     * @returns {boolean} Success status
     */
    async saveCVData(cvData) {
        try {
            await this.localStorage.set('cvData', cvData.toJSON());
            return true;
        } catch (error) {
            console.error('Failed to save CV data to local storage:', error);
            return false;
        }
    }

    /**
     * Delete CV data from local storage
     * @returns {boolean} Success status
     */
    async deleteCVData() {
        try {
            await this.localStorage.remove('cvData');
            return true;
        } catch (error) {
            console.error('Failed to delete CV data from local storage:', error);
            return false;
        }
    }

    /**
     * Create or update CV profile via API
     * @param {CVData} cvData - CV data
     * @param {string} token - Auth token
     * @returns {Object} API response
     */
    async createOrUpdateCVProfile(cvData, token) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/cv-profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(cvData.toJSON())
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to create/update CV profile');
            }

            return result;
        } catch (error) {
            console.error('Failed to create/update CV profile:', error);
            throw error;
        }
    }

    /**
     * Get CV profile from API
     * @param {string} token - Auth token
     * @returns {Object} API response
     */
    async getCVProfile(token) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/cv-profile`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to get CV profile');
            }

            return result;
        } catch (error) {
            console.error('Failed to get CV profile:', error);
            throw error;
        }
    }

    /**
     * Update CV profile via API
     * @param {string} cvId - CV ID
     * @param {CVData} cvData - CV data
     * @param {string} token - Auth token
     * @returns {Object} API response
     */
    async updateCVProfile(cvId, cvData, token) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/cv-profile/${cvId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(cvData.toJSON())
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to update CV profile');
            }

            return result;
        } catch (error) {
            console.error('Failed to update CV profile:', error);
            throw error;
        }
    }

    /**
     * Delete CV profile via API
     * @param {string} cvId - CV ID
     * @param {string} token - Auth token
     * @returns {Object} API response
     */
    async deleteCVProfile(cvId, token) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/cv-profile/${cvId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to delete CV profile');
            }

            return result;
        } catch (error) {
            console.error('Failed to delete CV profile:', error);
            throw error;
        }
    }

    /**
     * Generate share token for CV profile
     * @param {string} cvId - CV ID
     * @param {string} token - Auth token
     * @param {number} expiresIn - Expiration time in hours
     * @returns {Object} API response
     */
    async generateShareToken(cvId, token, expiresIn = 24 * 30) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/cv-profile/${cvId}/share-token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ expiresIn })
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to generate share token');
            }

            return result;
        } catch (error) {
            console.error('Failed to generate share token:', error);
            throw error;
        }
    }

    /**
     * Get shared CV profile by token
     * @param {string} shareToken - Share token
     * @returns {Object} API response
     */
    async getSharedCVProfile(shareToken) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/cv-profile/shared/${shareToken}`, {
                method: 'GET'
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to get shared CV profile');
            }

            return result;
        } catch (error) {
            console.error('Failed to get shared CV profile:', error);
            throw error;
        }
    }

    /**
     * Get CV analytics
     * @param {string} cvId - CV ID
     * @param {string} token - Auth token
     * @returns {Object} API response
     */
    async getCVAnalytics(cvId, token) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/cv-profile/${cvId}/analytics`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Failed to get CV analytics');
            }

            return result;
        } catch (error) {
            console.error('Failed to get CV analytics:', error);
            throw error;
        }
    }

    /**
     * Generate QR code data for CV sharing
     * @param {string} shareToken - Share token
     * @param {string} baseUrl - Base URL for QR code
     * @returns {Object} QR code data
     */
    generateQRCodeData(shareToken, baseUrl = window.location.origin) {
        const shareUrl = `${baseUrl}/cv/shared/${shareToken}`;
        
        return {
            url: shareUrl,
            size: 200,
            format: 'png',
            errorCorrectionLevel: 'M'
        };
    }

    /**
     * Copy share URL to clipboard
     * @param {string} shareToken - Share token
     * @param {string} baseUrl - Base URL
     * @returns {Promise<boolean>} Success status
     */
    async copyShareUrlToClipboard(shareToken, baseUrl = window.location.origin) {
        try {
            const shareUrl = `${baseUrl}/cv/shared/${shareToken}`;
            await navigator.clipboard.writeText(shareUrl);
            return true;
        } catch (error) {
            console.error('Failed to copy share URL to clipboard:', error);
            return false;
        }
    }

    /**
     * Validate CV data
     * @param {CVData} cvData - CV data to validate
     * @returns {Object} Validation result
     */
    validateCVData(cvData) {
        const errors = [];

        // Validate personal info
        if (!cvData.personalInfo) {
            errors.push('Personal information is required');
        } else {
            if (!cvData.personalInfo.firstName) {
                errors.push('First name is required');
            }
            if (!cvData.personalInfo.lastName) {
                errors.push('Last name is required');
            }
            if (!cvData.personalInfo.email) {
                errors.push('Email is required');
            }
        }

        // Validate at least one section
        const hasContent = cvData.education.length > 0 || 
                          cvData.experience.length > 0 || 
                          cvData.skills.length > 0 || 
                          cvData.portfolio.length > 0;

        if (!hasContent) {
            errors.push('At least one section (education, experience, skills, or portfolio) is required');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Export CV data as JSON
     * @param {CVData} cvData - CV data to export
     * @returns {string} JSON string
     */
    exportCVDataAsJSON(cvData) {
        return JSON.stringify(cvData.toJSON(), null, 2);
    }

    /**
     * Import CV data from JSON
     * @param {string} jsonString - JSON string
     * @returns {CVData} CV data object
     */
    importCVDataFromJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            return new CVData(data);
        } catch (error) {
            console.error('Failed to import CV data from JSON:', error);
            throw new Error('Invalid JSON format');
        }
    }

    /**
     * Download CV data as file
     * @param {CVData} cvData - CV data to download
     * @param {string} filename - Filename
     */
    downloadCVDataAsFile(cvData, filename = 'cv-data.json') {
        const jsonString = this.exportCVDataAsJSON(cvData);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    }

    /**
     * Upload CV data from file
     * @param {File} file - File to upload
     * @returns {Promise<CVData>} CV data object
     */
    async uploadCVDataFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (event) => {
                try {
                    const cvData = this.importCVDataFromJSON(event.target.result);
                    resolve(cvData);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => {
                reject(new Error('Failed to read file'));
            };
            
            reader.readAsText(file);
        });
    }
}
