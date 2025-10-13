/**
 * CV Analytics Service
 * Manages CV view tracking and analytics
 */

export class CVAnalyticsService {
    constructor() {
        this.storageKey = 'cv_analytics';
        this.sessionKey = 'cv_session';
        this.viewHistory = this.loadViewHistory();
        this.currentSession = this.getCurrentSession();
    }

    /**
     * Track CV view
     * @param {string} cvId - CV ID
     * @param {Object} viewData - View data
     * @returns {Object} Tracking result
     */
    async trackView(cvId, viewData = {}) {
        try {
            const view = {
                id: this.generateViewId(),
                cvId: cvId,
                timestamp: new Date().toISOString(),
                sessionId: this.currentSession.id,
                userAgent: navigator.userAgent,
                referrer: document.referrer || 'direct',
                language: navigator.language,
                screenResolution: `${screen.width}x${screen.height}`,
                viewportSize: `${window.innerWidth}x${window.innerHeight}`,
                timeOnPage: 0,
                scrollDepth: 0,
                interactions: [],
                ...viewData
            };

            // Add to view history
            this.viewHistory.push(view);
            
            // Keep only last 1000 views
            if (this.viewHistory.length > 1000) {
                this.viewHistory.splice(0, this.viewHistory.length - 1000);
            }

            // Save to storage
            this.saveViewHistory();

            // Track in current session
            this.currentSession.views.push(view.id);
            this.saveCurrentSession();

            console.log('CV view tracked:', view);

            return {
                success: true,
                viewId: view.id,
                sessionId: this.currentSession.id
            };

        } catch (error) {
            console.error('Failed to track CV view:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Update view data
     * @param {string} viewId - View ID
     * @param {Object} updates - Updates to apply
     * @returns {boolean} Success status
     */
    updateView(viewId, updates) {
        try {
            const viewIndex = this.viewHistory.findIndex(v => v.id === viewId);
            if (viewIndex === -1) return false;

            this.viewHistory[viewIndex] = {
                ...this.viewHistory[viewIndex],
                ...updates,
                lastUpdated: new Date().toISOString()
            };

            this.saveViewHistory();
            return true;

        } catch (error) {
            console.error('Failed to update view:', error);
            return false;
        }
    }

    /**
     * Track user interaction
     * @param {string} viewId - View ID
     * @param {string} interactionType - Type of interaction
     * @param {Object} interactionData - Interaction data
     */
    trackInteraction(viewId, interactionType, interactionData = {}) {
        try {
            const viewIndex = this.viewHistory.findIndex(v => v.id === viewId);
            if (viewIndex === -1) return;

            const interaction = {
                type: interactionType,
                timestamp: new Date().toISOString(),
                ...interactionData
            };

            if (!this.viewHistory[viewIndex].interactions) {
                this.viewHistory[viewIndex].interactions = [];
            }

            this.viewHistory[viewIndex].interactions.push(interaction);
            this.saveViewHistory();

        } catch (error) {
            console.error('Failed to track interaction:', error);
        }
    }

    /**
     * Get CV analytics
     * @param {string} cvId - CV ID
     * @param {Object} options - Analytics options
     * @returns {Object} Analytics data
     */
    getAnalytics(cvId, options = {}) {
        const {
            timeRange = 'all', // 'all', '7d', '30d', '90d', '1y'
            includeDetails = false
        } = options;

        try {
            // Filter views by CV ID and time range
            let filteredViews = this.viewHistory.filter(view => view.cvId === cvId);

            // Apply time range filter
            if (timeRange !== 'all') {
                const cutoffDate = this.getCutoffDate(timeRange);
                filteredViews = filteredViews.filter(view => 
                    new Date(view.timestamp) >= cutoffDate
                );
            }

            // Calculate basic metrics
            const totalViews = filteredViews.length;
            const uniqueSessions = new Set(filteredViews.map(v => v.sessionId)).size;
            const uniqueUsers = this.estimateUniqueUsers(filteredViews);

            // Calculate time-based metrics
            const viewsByDay = this.groupViewsByDay(filteredViews);
            const viewsByHour = this.groupViewsByHour(filteredViews);
            const averageTimeOnPage = this.calculateAverageTimeOnPage(filteredViews);
            const averageScrollDepth = this.calculateAverageScrollDepth(filteredViews);

            // Calculate geographic data (simplified)
            const topCountries = this.getTopCountries(filteredViews);
            const topCities = this.getTopCities(filteredViews);

            // Calculate device data
            const deviceBreakdown = this.getDeviceBreakdown(filteredViews);
            const browserBreakdown = this.getBrowserBreakdown(filteredViews);

            // Calculate interaction metrics
            const interactionMetrics = this.calculateInteractionMetrics(filteredViews);

            // Calculate conversion metrics
            const conversionMetrics = this.calculateConversionMetrics(filteredViews);

            const analytics = {
                cvId: cvId,
                timeRange: timeRange,
                generatedAt: new Date().toISOString(),
                overview: {
                    totalViews: totalViews,
                    uniqueSessions: uniqueSessions,
                    uniqueUsers: uniqueUsers,
                    averageTimeOnPage: averageTimeOnPage,
                    averageScrollDepth: averageScrollDepth
                },
                trends: {
                    viewsByDay: viewsByDay,
                    viewsByHour: viewsByHour
                },
                geography: {
                    topCountries: topCountries,
                    topCities: topCities
                },
                technology: {
                    deviceBreakdown: deviceBreakdown,
                    browserBreakdown: browserBreakdown
                },
                interactions: interactionMetrics,
                conversions: conversionMetrics
            };

            // Add detailed data if requested
            if (includeDetails) {
                analytics.details = {
                    recentViews: filteredViews.slice(-10),
                    topReferrers: this.getTopReferrers(filteredViews),
                    topPages: this.getTopPages(filteredViews)
                };
            }

            return analytics;

        } catch (error) {
            console.error('Failed to get analytics:', error);
            return {
                cvId: cvId,
                error: error.message,
                generatedAt: new Date().toISOString()
            };
        }
    }

    /**
     * Get analytics summary
     * @param {string} cvId - CV ID
     * @returns {Object} Analytics summary
     */
    getAnalyticsSummary(cvId) {
        const analytics = this.getAnalytics(cvId, { timeRange: '30d' });
        
        return {
            cvId: cvId,
            summary: {
                views30d: analytics.overview.totalViews,
                uniqueUsers30d: analytics.overview.uniqueUsers,
                averageTime30d: analytics.overview.averageTimeOnPage,
                topCountry: analytics.geography.topCountries[0]?.country || 'Unknown',
                topDevice: analytics.technology.deviceBreakdown[0]?.device || 'Unknown'
            },
            lastUpdated: analytics.generatedAt
        };
    }

    /**
     * Export analytics data
     * @param {string} cvId - CV ID
     * @param {Object} options - Export options
     * @returns {Object} Export data
     */
    exportAnalytics(cvId, options = {}) {
        const {
            format = 'json', // 'json', 'csv'
            timeRange = 'all',
            includeDetails = true
        } = options;

        try {
            const analytics = this.getAnalytics(cvId, { timeRange, includeDetails });
            
            if (format === 'csv') {
                return this.convertToCSV(analytics);
            }

            return {
                version: '1.0.0',
                exportDate: new Date().toISOString(),
                cvId: cvId,
                analytics: analytics
            };

        } catch (error) {
            console.error('Failed to export analytics:', error);
            return {
                error: error.message,
                exportDate: new Date().toISOString()
            };
        }
    }

    /**
     * Clear analytics data
     * @param {string} cvId - CV ID (optional)
     * @returns {boolean} Success status
     */
    clearAnalytics(cvId = null) {
        try {
            if (cvId) {
                // Clear specific CV analytics
                this.viewHistory = this.viewHistory.filter(view => view.cvId !== cvId);
            } else {
                // Clear all analytics
                this.viewHistory = [];
            }

            this.saveViewHistory();
            return true;

        } catch (error) {
            console.error('Failed to clear analytics:', error);
            return false;
        }
    }

    /**
     * Get analytics insights
     * @param {string} cvId - CV ID
     * @returns {Array} Insights
     */
    getAnalyticsInsights(cvId) {
        const analytics = this.getAnalytics(cvId, { timeRange: '30d' });
        const insights = [];

        // View trend insights
        if (analytics.trends.viewsByDay.length > 1) {
            const recentViews = analytics.trends.viewsByDay.slice(-7);
            const previousViews = analytics.trends.viewsByDay.slice(-14, -7);
            
            const recentAvg = recentViews.reduce((sum, day) => sum + day.views, 0) / 7;
            const previousAvg = previousViews.reduce((sum, day) => sum + day.views, 0) / 7;
            
            if (recentAvg > previousAvg * 1.2) {
                insights.push({
                    type: 'positive',
                    title: 'Augmentation des vues',
                    message: `Vos vues ont augmenté de ${Math.round(((recentAvg - previousAvg) / previousAvg) * 100)}% cette semaine`,
                    icon: '📈'
                });
            } else if (recentAvg < previousAvg * 0.8) {
                insights.push({
                    type: 'negative',
                    title: 'Diminution des vues',
                    message: `Vos vues ont diminué de ${Math.round(((previousAvg - recentAvg) / previousAvg) * 100)}% cette semaine`,
                    icon: '📉'
                });
            }
        }

        // Engagement insights
        if (analytics.overview.averageTimeOnPage > 60) {
            insights.push({
                type: 'positive',
                title: 'Bon engagement',
                message: `Les visiteurs passent en moyenne ${Math.round(analytics.overview.averageTimeOnPage)} secondes sur votre CV`,
                icon: '⏱️'
            });
        }

        // Geographic insights
        if (analytics.geography.topCountries.length > 0) {
            const topCountry = analytics.geography.topCountries[0];
            insights.push({
                type: 'info',
                title: 'Audience internationale',
                message: `${topCountry.percentage}% de vos vues proviennent de ${topCountry.country}`,
                icon: '🌍'
            });
        }

        // Device insights
        if (analytics.technology.deviceBreakdown.length > 0) {
            const topDevice = analytics.technology.deviceBreakdown[0];
            insights.push({
                type: 'info',
                title: 'Appareils préférés',
                message: `${topDevice.percentage}% de vos visiteurs utilisent ${topDevice.device}`,
                icon: '📱'
            });
        }

        return insights;
    }

    /**
     * Load view history from storage
     * @private
     */
    loadViewHistory() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Failed to load view history:', error);
            return [];
        }
    }

    /**
     * Save view history to storage
     * @private
     */
    saveViewHistory() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.viewHistory));
        } catch (error) {
            console.error('Failed to save view history:', error);
        }
    }

    /**
     * Get current session
     * @private
     */
    getCurrentSession() {
        try {
            const stored = sessionStorage.getItem(this.sessionKey);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (error) {
            console.error('Failed to load session:', error);
        }

        // Create new session
        const session = {
            id: this.generateSessionId(),
            startTime: new Date().toISOString(),
            views: []
        };

        this.saveCurrentSession(session);
        return session;
    }

    /**
     * Save current session
     * @private
     */
    saveCurrentSession(session = this.currentSession) {
        try {
            sessionStorage.setItem(this.sessionKey, JSON.stringify(session));
        } catch (error) {
            console.error('Failed to save session:', error);
        }
    }

    /**
     * Generate unique view ID
     * @private
     */
    generateViewId() {
        return 'view_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Generate unique session ID
     * @private
     */
    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Get cutoff date for time range
     * @private
     */
    getCutoffDate(timeRange) {
        const now = new Date();
        switch (timeRange) {
            case '7d':
                return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            case '30d':
                return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            case '90d':
                return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            case '1y':
                return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
            default:
                return new Date(0);
        }
    }

    /**
     * Estimate unique users (simplified)
     * @private
     */
    estimateUniqueUsers(views) {
        // Simple estimation based on unique sessions
        const uniqueSessions = new Set(views.map(v => v.sessionId));
        return uniqueSessions.size;
    }

    /**
     * Group views by day
     * @private
     */
    groupViewsByDay(views) {
        const grouped = {};
        views.forEach(view => {
            const date = new Date(view.timestamp).toISOString().split('T')[0];
            grouped[date] = (grouped[date] || 0) + 1;
        });

        return Object.entries(grouped).map(([date, views]) => ({
            date,
            views
        })).sort((a, b) => a.date.localeCompare(b.date));
    }

    /**
     * Group views by hour
     * @private
     */
    groupViewsByHour(views) {
        const grouped = {};
        views.forEach(view => {
            const hour = new Date(view.timestamp).getHours();
            grouped[hour] = (grouped[hour] || 0) + 1;
        });

        return Object.entries(grouped).map(([hour, views]) => ({
            hour: parseInt(hour),
            views
        })).sort((a, b) => a.hour - b.hour);
    }

    /**
     * Calculate average time on page
     * @private
     */
    calculateAverageTimeOnPage(views) {
        const validViews = views.filter(v => v.timeOnPage > 0);
        if (validViews.length === 0) return 0;
        
        const totalTime = validViews.reduce((sum, v) => sum + v.timeOnPage, 0);
        return Math.round(totalTime / validViews.length);
    }

    /**
     * Calculate average scroll depth
     * @private
     */
    calculateAverageScrollDepth(views) {
        const validViews = views.filter(v => v.scrollDepth > 0);
        if (validViews.length === 0) return 0;
        
        const totalDepth = validViews.reduce((sum, v) => sum + v.scrollDepth, 0);
        return Math.round(totalDepth / validViews.length);
    }

    /**
     * Get top countries (simplified)
     * @private
     */
    getTopCountries(views) {
        // Simplified implementation - in real app, you'd use IP geolocation
        const countries = {
            'France': 0,
            'United States': 0,
            'Germany': 0,
            'United Kingdom': 0,
            'Canada': 0,
            'Other': 0
        };

        views.forEach(view => {
            // Simple distribution based on language
            if (view.language.startsWith('fr')) {
                countries['France']++;
            } else if (view.language.startsWith('en')) {
                countries['United States']++;
            } else if (view.language.startsWith('de')) {
                countries['Germany']++;
            } else {
                countries['Other']++;
            }
        });

        const total = views.length;
        return Object.entries(countries)
            .filter(([_, count]) => count > 0)
            .map(([country, count]) => ({
                country,
                views: count,
                percentage: Math.round((count / total) * 100)
            }))
            .sort((a, b) => b.views - a.views);
    }

    /**
     * Get top cities (simplified)
     * @private
     */
    getTopCities(views) {
        // Simplified implementation
        const cities = {
            'Paris': 0,
            'London': 0,
            'New York': 0,
            'Berlin': 0,
            'Other': 0
        };

        views.forEach(view => {
            // Simple distribution
            const random = Math.random();
            if (random < 0.3) cities['Paris']++;
            else if (random < 0.5) cities['London']++;
            else if (random < 0.7) cities['New York']++;
            else if (random < 0.85) cities['Berlin']++;
            else cities['Other']++;
        });

        const total = views.length;
        return Object.entries(cities)
            .filter(([_, count]) => count > 0)
            .map(([city, count]) => ({
                city,
                views: count,
                percentage: Math.round((count / total) * 100)
            }))
            .sort((a, b) => b.views - a.views);
    }

    /**
     * Get device breakdown
     * @private
     */
    getDeviceBreakdown(views) {
        const devices = {
            'Mobile': 0,
            'Desktop': 0,
            'Tablet': 0
        };

        views.forEach(view => {
            const userAgent = view.userAgent.toLowerCase();
            if (/mobile|android|iphone/.test(userAgent)) {
                devices['Mobile']++;
            } else if (/tablet|ipad/.test(userAgent)) {
                devices['Tablet']++;
            } else {
                devices['Desktop']++;
            }
        });

        const total = views.length;
        return Object.entries(devices)
            .filter(([_, count]) => count > 0)
            .map(([device, count]) => ({
                device,
                views: count,
                percentage: Math.round((count / total) * 100)
            }))
            .sort((a, b) => b.views - a.views);
    }

    /**
     * Get browser breakdown
     * @private
     */
    getBrowserBreakdown(views) {
        const browsers = {
            'Chrome': 0,
            'Firefox': 0,
            'Safari': 0,
            'Edge': 0,
            'Other': 0
        };

        views.forEach(view => {
            const userAgent = view.userAgent.toLowerCase();
            if (userAgent.includes('chrome')) {
                browsers['Chrome']++;
            } else if (userAgent.includes('firefox')) {
                browsers['Firefox']++;
            } else if (userAgent.includes('safari')) {
                browsers['Safari']++;
            } else if (userAgent.includes('edge')) {
                browsers['Edge']++;
            } else {
                browsers['Other']++;
            }
        });

        const total = views.length;
        return Object.entries(browsers)
            .filter(([_, count]) => count > 0)
            .map(([browser, count]) => ({
                browser,
                views: count,
                percentage: Math.round((count / total) * 100)
            }))
            .sort((a, b) => b.views - a.views);
    }

    /**
     * Calculate interaction metrics
     * @private
     */
    calculateInteractionMetrics(views) {
        const interactions = {
            clicks: 0,
            scrolls: 0,
            downloads: 0,
            shares: 0
        };

        views.forEach(view => {
            if (view.interactions) {
                view.interactions.forEach(interaction => {
                    if (interactions.hasOwnProperty(interaction.type)) {
                        interactions[interaction.type]++;
                    }
                });
            }
        });

        return interactions;
    }

    /**
     * Calculate conversion metrics
     * @private
     */
    calculateConversionMetrics(views) {
        const conversions = {
            contactForm: 0,
            downloadCV: 0,
            shareCV: 0,
            viewPortfolio: 0
        };

        views.forEach(view => {
            if (view.interactions) {
                view.interactions.forEach(interaction => {
                    if (conversions.hasOwnProperty(interaction.type)) {
                        conversions[interaction.type]++;
                    }
                });
            }
        });

        return conversions;
    }

    /**
     * Get top referrers
     * @private
     */
    getTopReferrers(views) {
        const referrers = {};
        views.forEach(view => {
            const referrer = view.referrer || 'direct';
            referrers[referrer] = (referrers[referrer] || 0) + 1;
        });

        return Object.entries(referrers)
            .map(([referrer, count]) => ({ referrer, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
    }

    /**
     * Get top pages
     * @private
     */
    getTopPages(views) {
        // Simplified implementation
        return [
            { page: '/cv', views: views.length },
            { page: '/cv/contact', views: Math.floor(views.length * 0.3) },
            { page: '/cv/portfolio', views: Math.floor(views.length * 0.2) }
        ];
    }

    /**
     * Convert analytics to CSV
     * @private
     */
    convertToCSV(analytics) {
        const csv = [];
        csv.push('Date,Views,Unique Users,Average Time,Top Country,Top Device');
        
        analytics.trends.viewsByDay.forEach(day => {
            csv.push(`${day.date},${day.views},${analytics.overview.uniqueUsers},${analytics.overview.averageTimeOnPage},${analytics.geography.topCountries[0]?.country || 'Unknown'},${analytics.technology.deviceBreakdown[0]?.device || 'Unknown'}`);
        });

        return csv.join('\n');
    }
}
