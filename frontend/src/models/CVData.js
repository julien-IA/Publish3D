/**
 * CVData model for Publish3D frontend
 * Represents CV data stored locally
 */

export class CVData {
    constructor(data) {
        this.personalInfo = data.personalInfo || {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            postalCode: '',
            country: '',
            website: '',
            linkedin: '',
            github: ''
        };
        this.education = data.education || [];
        this.experience = data.experience || [];
        this.skills = data.skills || [];
        this.portfolio = data.portfolio || [];
        this.preferences = data.preferences || {
            theme: 'modern',
            layout: 'standard',
            language: 'fr',
            showContactInfo: true,
            showSocialLinks: true,
            showPortfolio: true
        };
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Validate CV data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];

        // Personal info validation
        if (!this.personalInfo.firstName || this.personalInfo.firstName.trim().length < 2) {
            errors.push('Le prénom est requis (minimum 2 caractères)');
        }

        if (!this.personalInfo.lastName || this.personalInfo.lastName.trim().length < 2) {
            errors.push('Le nom est requis (minimum 2 caractères)');
        }

        if (!this.personalInfo.email || !this.isValidEmail(this.personalInfo.email)) {
            errors.push('Une adresse email valide est requise');
        }

        // Education validation
        if (this.education.length === 0) {
            errors.push('Au moins une formation est requise');
        }

        // Skills validation
        if (this.skills.length === 0) {
            errors.push('Au moins une compétence est requise');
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
     * Convert to storage format
     * @returns {Object} Storage-ready object
     */
    toStorage() {
        return {
            personalInfo: this.personalInfo,
            education: this.education,
            experience: this.experience,
            skills: this.skills,
            portfolio: this.portfolio,
            preferences: this.preferences,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    /**
     * Create from storage format
     * @param {Object} storageData - Storage data
     * @returns {CVData} CVData instance
     */
    static fromStorage(storageData) {
        return new CVData(storageData);
    }

    /**
     * Update personal information
     * @param {Object} personalInfo - Personal information
     */
    updatePersonalInfo(personalInfo) {
        this.personalInfo = {
            ...this.personalInfo,
            ...personalInfo
        };
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Add education entry
     * @param {Object} education - Education entry
     */
    addEducation(education) {
        this.education.push({
            id: this.generateId(),
            ...education,
            createdAt: new Date().toISOString()
        });
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Update education entry
     * @param {string} educationId - Education ID
     * @param {Object} updates - Updates to apply
     */
    updateEducation(educationId, updates) {
        const index = this.education.findIndex(edu => edu.id === educationId);
        if (index !== -1) {
            this.education[index] = {
                ...this.education[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.updatedAt = new Date().toISOString();
        }
    }

    /**
     * Remove education entry
     * @param {string} educationId - Education ID
     */
    removeEducation(educationId) {
        this.education = this.education.filter(edu => edu.id !== educationId);
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Add experience entry
     * @param {Object} experience - Experience entry
     */
    addExperience(experience) {
        this.experience.push({
            id: this.generateId(),
            ...experience,
            createdAt: new Date().toISOString()
        });
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Update experience entry
     * @param {string} experienceId - Experience ID
     * @param {Object} updates - Updates to apply
     */
    updateExperience(experienceId, updates) {
        const index = this.experience.findIndex(exp => exp.id === experienceId);
        if (index !== -1) {
            this.experience[index] = {
                ...this.experience[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.updatedAt = new Date().toISOString();
        }
    }

    /**
     * Remove experience entry
     * @param {string} experienceId - Experience ID
     */
    removeExperience(experienceId) {
        this.experience = this.experience.filter(exp => exp.id !== experienceId);
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Add skill
     * @param {string} skill - Skill to add
     * @param {string} category - Skill category
     * @param {number} level - Skill level (1-5)
     */
    addSkill(skill, category = 'general', level = 3) {
        this.skills.push({
            id: this.generateId(),
            name: skill,
            category: category,
            level: level,
            createdAt: new Date().toISOString()
        });
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Update skill
     * @param {string} skillId - Skill ID
     * @param {Object} updates - Updates to apply
     */
    updateSkill(skillId, updates) {
        const index = this.skills.findIndex(skill => skill.id === skillId);
        if (index !== -1) {
            this.skills[index] = {
                ...this.skills[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.updatedAt = new Date().toISOString();
        }
    }

    /**
     * Remove skill
     * @param {string} skillId - Skill ID
     */
    removeSkill(skillId) {
        this.skills = this.skills.filter(skill => skill.id !== skillId);
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Add portfolio item
     * @param {string} workId - Work ID
     */
    addPortfolioItem(workId) {
        if (!this.portfolio.includes(workId)) {
            this.portfolio.push(workId);
            this.updatedAt = new Date().toISOString();
        }
    }

    /**
     * Remove portfolio item
     * @param {string} workId - Work ID
     */
    removePortfolioItem(workId) {
        this.portfolio = this.portfolio.filter(id => id !== workId);
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Update preferences
     * @param {Object} preferences - New preferences
     */
    updatePreferences(preferences) {
        this.preferences = {
            ...this.preferences,
            ...preferences
        };
        this.updatedAt = new Date().toISOString();
    }

    /**
     * Get full name
     * @returns {string} Full name
     */
    getFullName() {
        return `${this.personalInfo.firstName} ${this.personalInfo.lastName}`.trim();
    }

    /**
     * Get contact information
     * @returns {Object} Contact information
     */
    getContactInfo() {
        return {
            email: this.personalInfo.email,
            phone: this.personalInfo.phone,
            address: this.personalInfo.address,
            city: this.personalInfo.city,
            postalCode: this.personalInfo.postalCode,
            country: this.personalInfo.country,
            website: this.personalInfo.website,
            linkedin: this.personalInfo.linkedin,
            github: this.personalInfo.github
        };
    }

    /**
     * Get skills by category
     * @returns {Object} Skills grouped by category
     */
    getSkillsByCategory() {
        const skillsByCategory = {};
        this.skills.forEach(skill => {
            if (!skillsByCategory[skill.category]) {
                skillsByCategory[skill.category] = [];
            }
            skillsByCategory[skill.category].push(skill);
        });
        return skillsByCategory;
    }

    /**
     * Get CV summary
     * @returns {Object} CV summary
     */
    getSummary() {
        return {
            fullName: this.getFullName(),
            email: this.personalInfo.email,
            educationCount: this.education.length,
            experienceCount: this.experience.length,
            skillsCount: this.skills.length,
            portfolioCount: this.portfolio.length,
            lastUpdated: this.updatedAt,
            age: this.getAgeInDays()
        };
    }

    /**
     * Get CV age in days
     * @returns {number} Age in days
     */
    getAgeInDays() {
        const now = new Date();
        const created = new Date(this.createdAt);
        return Math.floor((now - created) / (1000 * 60 * 60 * 24));
    }

    /**
     * Check if CV is recently updated
     * @param {number} hours - Hours threshold
     * @returns {boolean} True if recently updated
     */
    isRecentlyUpdated(hours = 24) {
        const now = new Date();
        const updated = new Date(this.updatedAt);
        const diffHours = (now - updated) / (1000 * 60 * 60);
        return diffHours < hours;
    }

    /**
     * Generate unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return 'cv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Clone CV data
     * @returns {CVData} Cloned CV data
     */
    clone() {
        const clonedData = this.toStorage();
        clonedData.createdAt = new Date().toISOString();
        clonedData.updatedAt = new Date().toISOString();
        return new CVData(clonedData);
    }

    /**
     * Export CV data
     * @returns {Object} Exportable CV data
     */
    export() {
        return {
            version: '1.0.0',
            exportDate: new Date().toISOString(),
            cvData: this.toStorage()
        };
    }

    /**
     * Import CV data
     * @param {Object} importData - Import data
     * @returns {CVData} Imported CV data
     */
    static import(importData) {
        if (!importData.cvData) {
            throw new Error('Invalid import data');
        }

        const cvData = importData.cvData;
        cvData.createdAt = new Date().toISOString();
        cvData.updatedAt = new Date().toISOString();

        return new CVData(cvData);
    }

    /**
     * Get CV for sharing
     * @returns {Object} Shareable CV data
     */
    getForSharing() {
        return {
            personalInfo: this.personalInfo,
            education: this.education,
            experience: this.experience,
            skills: this.skills,
            portfolio: this.portfolio,
            preferences: this.preferences,
            lastUpdated: this.updatedAt
        };
    }

    /**
     * Get CV statistics
     * @returns {Object} CV statistics
     */
    getStatistics() {
        return {
            totalEntries: this.education.length + this.experience.length + this.skills.length,
            educationCount: this.education.length,
            experienceCount: this.experience.length,
            skillsCount: this.skills.length,
            portfolioCount: this.portfolio.length,
            completionPercentage: this.getCompletionPercentage(),
            lastUpdated: this.updatedAt,
            age: this.getAgeInDays()
        };
    }

    /**
     * Get completion percentage
     * @returns {number} Completion percentage
     */
    getCompletionPercentage() {
        let completed = 0;
        let total = 0;

        // Personal info (required fields)
        total += 3;
        if (this.personalInfo.firstName) completed++;
        if (this.personalInfo.lastName) completed++;
        if (this.personalInfo.email) completed++;

        // Education (at least one)
        total += 1;
        if (this.education.length > 0) completed++;

        // Skills (at least one)
        total += 1;
        if (this.skills.length > 0) completed++;

        // Optional fields
        total += 2;
        if (this.experience.length > 0) completed++;
        if (this.portfolio.length > 0) completed++;

        return Math.round((completed / total) * 100);
    }
}


