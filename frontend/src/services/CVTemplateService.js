/**
 * CV Template Service
 * Manages CV templates and styling
 */

export class CVTemplateService {
    constructor() {
        this.templates = {
            modern: {
                id: 'modern',
                name: 'Moderne',
                description: 'Design moderne avec dégradés et animations',
                preview: '🎨',
                features: ['Dégradés colorés', 'Animations hover', 'Design responsive', 'Couleurs vives'],
                colors: {
                    primary: '#667eea',
                    secondary: '#764ba2',
                    accent: '#f093fb',
                    text: '#2c3e50',
                    background: '#f5f7fa'
                }
            },
            classic: {
                id: 'classic',
                name: 'Classique',
                description: 'Style professionnel et sobre',
                preview: '📄',
                features: ['Design sobre', 'Typographie classique', 'Structure claire', 'Professionnel'],
                colors: {
                    primary: '#34495e',
                    secondary: '#2c3e50',
                    accent: '#bdc3c7',
                    text: '#2c3e50',
                    background: '#ffffff'
                }
            },
            creative: {
                id: 'creative',
                name: 'Créatif',
                description: 'Design original et coloré',
                preview: '✨',
                features: ['Design original', 'Couleurs vives', 'Éléments décoratifs', 'Créatif'],
                colors: {
                    primary: '#ff6b6b',
                    secondary: '#4ecdc4',
                    accent: '#45b7d1',
                    text: '#2c3e50',
                    background: '#ff9a9e'
                }
            },
            minimal: {
                id: 'minimal',
                name: 'Minimaliste',
                description: 'Design épuré et élégant',
                preview: '⚪',
                features: ['Design épuré', 'Typographie fine', 'Espacement généreux', 'Élégant'],
                colors: {
                    primary: '#333333',
                    secondary: '#666666',
                    accent: '#999999',
                    text: '#333333',
                    background: '#ffffff'
                }
            }
        };
    }

    /**
     * Get all available templates
     * @returns {Array} Array of template objects
     */
    getAllTemplates() {
        return Object.values(this.templates);
    }

    /**
     * Get template by ID
     * @param {string} templateId - Template ID
     * @returns {Object|null} Template object or null
     */
    getTemplate(templateId) {
        return this.templates[templateId] || null;
    }

    /**
     * Get template CSS class
     * @param {string} templateId - Template ID
     * @returns {string} CSS class name
     */
    getTemplateClass(templateId) {
        return `template-${templateId}`;
    }

    /**
     * Apply template to CV document
     * @param {string} templateId - Template ID
     * @param {HTMLElement} documentElement - CV document element
     */
    applyTemplate(templateId, documentElement) {
        if (!documentElement) return;

        // Remove existing template classes
        Object.keys(this.templates).forEach(id => {
            documentElement.classList.remove(`template-${id}`);
        });

        // Apply new template class
        documentElement.classList.add(`template-${templateId}`);
    }

    /**
     * Get template preview data
     * @param {string} templateId - Template ID
     * @returns {Object} Preview data
     */
    getTemplatePreview(templateId) {
        const template = this.getTemplate(templateId);
        if (!template) return null;

        return {
            id: template.id,
            name: template.name,
            description: template.description,
            preview: template.preview,
            features: template.features,
            colors: template.colors,
            cssClass: this.getTemplateClass(templateId)
        };
    }

    /**
     * Generate template-specific CSS variables
     * @param {string} templateId - Template ID
     * @returns {string} CSS variables
     */
    generateCSSVariables(templateId) {
        const template = this.getTemplate(templateId);
        if (!template) return '';

        const colors = template.colors;
        return `
            :root {
                --cv-primary-color: ${colors.primary};
                --cv-secondary-color: ${colors.secondary};
                --cv-accent-color: ${colors.accent};
                --cv-text-color: ${colors.text};
                --cv-background-color: ${colors.background};
            }
        `;
    }

    /**
     * Get template recommendations based on CV data
     * @param {Object} cvData - CV data
     * @returns {Array} Recommended templates
     */
    getRecommendations(cvData) {
        const recommendations = [];

        // Analyze CV content
        const hasPortfolio = cvData.portfolio && cvData.portfolio.length > 0;
        const hasManySkills = cvData.skills && cvData.skills.length > 5;
        const hasCreativeContent = cvData.personalInfo && 
            (cvData.personalInfo.summary && cvData.personalInfo.summary.length > 100);

        // Recommend based on content
        if (hasPortfolio && hasCreativeContent) {
            recommendations.push({
                template: this.templates.creative,
                reason: 'Votre portfolio et votre description créative conviennent parfaitement au template créatif',
                score: 95
            });
        }

        if (hasManySkills) {
            recommendations.push({
                template: this.templates.modern,
                reason: 'Vos nombreuses compétences seront bien mises en valeur avec le template moderne',
                score: 85
            });
        }

        // Always recommend classic and minimal
        recommendations.push(
            {
                template: this.templates.classic,
                reason: 'Template professionnel idéal pour tous les CV',
                score: 80
            },
            {
                template: this.templates.minimal,
                reason: 'Design épuré qui met l\'accent sur le contenu',
                score: 75
            }
        );

        // Sort by score
        return recommendations.sort((a, b) => b.score - a.score);
    }

    /**
     * Validate template ID
     * @param {string} templateId - Template ID
     * @returns {boolean} True if valid
     */
    isValidTemplate(templateId) {
        return templateId in this.templates;
    }

    /**
     * Get template statistics
     * @returns {Object} Template statistics
     */
    getTemplateStats() {
        const templates = Object.values(this.templates);
        return {
            total: templates.length,
            categories: {
                professional: templates.filter(t => ['classic', 'minimal'].includes(t.id)).length,
                creative: templates.filter(t => ['modern', 'creative'].includes(t.id)).length
            },
            features: {
                gradients: templates.filter(t => ['modern', 'creative'].includes(t.id)).length,
                animations: templates.filter(t => ['modern', 'creative'].includes(t.id)).length,
                responsive: templates.length // All templates are responsive
            }
        };
    }

    /**
     * Export template configuration
     * @param {string} templateId - Template ID
     * @returns {Object} Template configuration
     */
    exportTemplate(templateId) {
        const template = this.getTemplate(templateId);
        if (!template) return null;

        return {
            version: '1.0.0',
            template: {
                id: template.id,
                name: template.name,
                description: template.description,
                colors: template.colors,
                features: template.features
            },
            css: {
                class: this.getTemplateClass(templateId),
                variables: this.generateCSSVariables(templateId)
            },
            exportDate: new Date().toISOString()
        };
    }

    /**
     * Import template configuration
     * @param {Object} config - Template configuration
     * @returns {boolean} Success status
     */
    importTemplate(config) {
        try {
            if (!config.template || !config.template.id) {
                throw new Error('Invalid template configuration');
            }

            // Validate template structure
            const requiredFields = ['id', 'name', 'description', 'colors'];
            for (const field of requiredFields) {
                if (!config.template[field]) {
                    throw new Error(`Missing required field: ${field}`);
                }
            }

            // Add or update template
            this.templates[config.template.id] = {
                ...config.template,
                preview: config.template.preview || '📄',
                features: config.template.features || []
            };

            return true;
        } catch (error) {
            console.error('Failed to import template:', error);
            return false;
        }
    }

    /**
     * Create custom template
     * @param {Object} templateData - Template data
     * @returns {string} Generated template ID
     */
    createCustomTemplate(templateData) {
        const templateId = `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        this.templates[templateId] = {
            id: templateId,
            name: templateData.name || 'Template personnalisé',
            description: templateData.description || 'Template créé par l\'utilisateur',
            preview: templateData.preview || '🎨',
            features: templateData.features || [],
            colors: {
                primary: templateData.colors?.primary || '#667eea',
                secondary: templateData.colors?.secondary || '#764ba2',
                accent: templateData.colors?.accent || '#f093fb',
                text: templateData.colors?.text || '#2c3e50',
                background: templateData.colors?.background || '#ffffff'
            }
        };

        return templateId;
    }

    /**
     * Delete custom template
     * @param {string} templateId - Template ID
     * @returns {boolean} Success status
     */
    deleteCustomTemplate(templateId) {
        if (templateId.startsWith('custom_') && this.templates[templateId]) {
            delete this.templates[templateId];
            return true;
        }
        return false;
    }

    /**
     * Get template comparison
     * @param {Array} templateIds - Template IDs to compare
     * @returns {Object} Comparison data
     */
    compareTemplates(templateIds) {
        const templates = templateIds.map(id => this.getTemplate(id)).filter(Boolean);
        
        return {
            templates: templates.map(t => ({
                id: t.id,
                name: t.name,
                description: t.description,
                features: t.features,
                colors: t.colors
            })),
            differences: {
                colors: this._compareColors(templates),
                features: this._compareFeatures(templates)
            }
        };
    }

    /**
     * Compare template colors
     * @private
     */
    _compareColors(templates) {
        const colorKeys = ['primary', 'secondary', 'accent', 'text', 'background'];
        const differences = {};

        colorKeys.forEach(key => {
            const values = templates.map(t => t.colors[key]);
            if (new Set(values).size > 1) {
                differences[key] = values;
            }
        });

        return differences;
    }

    /**
     * Compare template features
     * @private
     */
    _compareFeatures(templates) {
        const allFeatures = new Set();
        templates.forEach(t => t.features.forEach(f => allFeatures.add(f)));

        const featureComparison = {};
        Array.from(allFeatures).forEach(feature => {
            featureComparison[feature] = templates.map(t => t.features.includes(feature));
        });

        return featureComparison;
    }
}
