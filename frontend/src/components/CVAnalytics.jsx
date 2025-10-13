/**
 * CV Analytics Component
 * Displays CV view analytics and insights
 */

import React, { useState, useEffect } from 'react';
import { CVAnalyticsService } from '../services/CVAnalyticsService.js';
import '../styles/cv-analytics.css';

const CVAnalytics = ({ cvId, onBack }) => {
    const [analytics, setAnalytics] = useState(null);
    const [insights, setInsights] = useState([]);
    const [timeRange, setTimeRange] = useState('30d');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [analyticsService] = useState(new CVAnalyticsService());

    useEffect(() => {
        loadAnalytics();
    }, [cvId, timeRange]);

    const loadAnalytics = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const analyticsData = analyticsService.getAnalytics(cvId, {
                timeRange: timeRange,
                includeDetails: true
            });

            const insightsData = analyticsService.getAnalyticsInsights(cvId);

            setAnalytics(analyticsData);
            setInsights(insightsData);

        } catch (error) {
            console.error('Failed to load analytics:', error);
            setError('Erreur lors du chargement des statistiques');
        } finally {
            setIsLoading(false);
        }
    };

    const exportAnalytics = async (format = 'json') => {
        try {
            const exportData = analyticsService.exportAnalytics(cvId, {
                format: format,
                timeRange: timeRange,
                includeDetails: true
            });

            if (format === 'csv') {
                const blob = new Blob([exportData], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `cv-analytics-${cvId}-${timeRange}.csv`;
                link.click();
                URL.revokeObjectURL(url);
            } else {
                const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `cv-analytics-${cvId}-${timeRange}.json`;
                link.click();
                URL.revokeObjectURL(url);
            }
        } catch (error) {
            console.error('Failed to export analytics:', error);
            setError('Erreur lors de l\'export des statistiques');
        }
    };

    const formatNumber = (num) => {
        return new Intl.NumberFormat('fr-FR').format(num);
    };

    const formatPercentage = (num) => {
        return `${num}%`;
    };

    const formatDuration = (seconds) => {
        if (seconds < 60) return `${seconds}s`;
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}m ${remainingSeconds}s`;
    };

    const getTimeRangeLabel = (range) => {
        const labels = {
            '7d': '7 derniers jours',
            '30d': '30 derniers jours',
            '90d': '90 derniers jours',
            '1y': '1 an',
            'all': 'Tout'
        };
        return labels[range] || range;
    };

    if (isLoading) {
        return (
            <div className="cv-analytics">
                <div className="analytics-loading">
                    <div className="loading-spinner"></div>
                    <p>Chargement des statistiques...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="cv-analytics">
                <div className="analytics-error">
                    <h2>Erreur</h2>
                    <p>{error}</p>
                    <button onClick={loadAnalytics} className="btn btn-primary">
                        Réessayer
                    </button>
                </div>
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="cv-analytics">
                <div className="analytics-empty">
                    <h2>Aucune donnée</h2>
                    <p>Aucune statistique disponible pour ce CV.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="cv-analytics">
            <div className="analytics-header">
                <h1>Statistiques du CV</h1>
                <div className="analytics-actions">
                    <button onClick={onBack} className="btn btn-secondary">
                        ← Retour
                    </button>
                    <div className="time-range-selector">
                        <label>Période :</label>
                        <select 
                            value={timeRange} 
                            onChange={(e) => setTimeRange(e.target.value)}
                        >
                            <option value="7d">7 derniers jours</option>
                            <option value="30d">30 derniers jours</option>
                            <option value="90d">90 derniers jours</option>
                            <option value="1y">1 an</option>
                            <option value="all">Tout</option>
                        </select>
                    </div>
                    <button 
                        onClick={() => exportAnalytics('json')} 
                        className="btn btn-info"
                    >
                        📊 Export JSON
                    </button>
                    <button 
                        onClick={() => exportAnalytics('csv')} 
                        className="btn btn-info"
                    >
                        📈 Export CSV
                    </button>
                </div>
            </div>

            {/* Insights */}
            {insights.length > 0 && (
                <div className="analytics-insights">
                    <h2>💡 Insights</h2>
                    <div className="insights-grid">
                        {insights.map((insight, index) => (
                            <div key={index} className={`insight-card insight-${insight.type}`}>
                                <div className="insight-icon">{insight.icon}</div>
                                <div className="insight-content">
                                    <h3>{insight.title}</h3>
                                    <p>{insight.message}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Overview */}
            <div className="analytics-section">
                <h2>📊 Vue d'ensemble</h2>
                <div className="overview-grid">
                    <div className="metric-card">
                        <div className="metric-icon">👁️</div>
                        <div className="metric-content">
                            <h3>Vues totales</h3>
                            <p className="metric-value">{formatNumber(analytics.overview.totalViews)}</p>
                        </div>
                    </div>
                    <div className="metric-card">
                        <div className="metric-icon">👤</div>
                        <div className="metric-content">
                            <h3>Utilisateurs uniques</h3>
                            <p className="metric-value">{formatNumber(analytics.overview.uniqueUsers)}</p>
                        </div>
                    </div>
                    <div className="metric-card">
                        <div className="metric-icon">⏱️</div>
                        <div className="metric-content">
                            <h3>Temps moyen</h3>
                            <p className="metric-value">{formatDuration(analytics.overview.averageTimeOnPage)}</p>
                        </div>
                    </div>
                    <div className="metric-card">
                        <div className="metric-icon">📜</div>
                        <div className="metric-content">
                            <h3>Profondeur de scroll</h3>
                            <p className="metric-value">{formatPercentage(analytics.overview.averageScrollDepth)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trends */}
            <div className="analytics-section">
                <h2>📈 Tendances</h2>
                <div className="trends-container">
                    <div className="trend-chart">
                        <h3>Vues par jour</h3>
                        <div className="chart-container">
                            {analytics.trends.viewsByDay.map((day, index) => {
                                const maxViews = Math.max(...analytics.trends.viewsByDay.map(d => d.views));
                                const height = (day.views / maxViews) * 100;
                                return (
                                    <div key={index} className="chart-bar">
                                        <div 
                                            className="bar" 
                                            style={{ height: `${height}%` }}
                                            title={`${day.date}: ${day.views} vues`}
                                        ></div>
                                        <span className="bar-label">{new Date(day.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="trend-chart">
                        <h3>Vues par heure</h3>
                        <div className="chart-container">
                            {analytics.trends.viewsByHour.map((hour, index) => {
                                const maxViews = Math.max(...analytics.trends.viewsByHour.map(h => h.views));
                                const height = (hour.views / maxViews) * 100;
                                return (
                                    <div key={index} className="chart-bar">
                                        <div 
                                            className="bar" 
                                            style={{ height: `${height}%` }}
                                            title={`${hour.hour}h: ${hour.views} vues`}
                                        ></div>
                                        <span className="bar-label">{hour.hour}h</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Geography */}
            <div className="analytics-section">
                <h2>🌍 Géographie</h2>
                <div className="geography-container">
                    <div className="geography-item">
                        <h3>Top pays</h3>
                        <div className="geography-list">
                            {analytics.geography.topCountries.map((country, index) => (
                                <div key={index} className="geography-row">
                                    <span className="country-name">{country.country}</span>
                                    <span className="country-views">{formatNumber(country.views)}</span>
                                    <span className="country-percentage">{formatPercentage(country.percentage)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="geography-item">
                        <h3>Top villes</h3>
                        <div className="geography-list">
                            {analytics.geography.topCities.map((city, index) => (
                                <div key={index} className="geography-row">
                                    <span className="city-name">{city.city}</span>
                                    <span className="city-views">{formatNumber(city.views)}</span>
                                    <span className="city-percentage">{formatPercentage(city.percentage)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Technology */}
            <div className="analytics-section">
                <h2>💻 Technologie</h2>
                <div className="technology-container">
                    <div className="technology-item">
                        <h3>Appareils</h3>
                        <div className="technology-list">
                            {analytics.technology.deviceBreakdown.map((device, index) => (
                                <div key={index} className="technology-row">
                                    <span className="device-name">{device.device}</span>
                                    <span className="device-views">{formatNumber(device.views)}</span>
                                    <span className="device-percentage">{formatPercentage(device.percentage)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="technology-item">
                        <h3>Navigateurs</h3>
                        <div className="technology-list">
                            {analytics.technology.browserBreakdown.map((browser, index) => (
                                <div key={index} className="technology-row">
                                    <span className="browser-name">{browser.browser}</span>
                                    <span className="browser-views">{formatNumber(browser.views)}</span>
                                    <span className="browser-percentage">{formatPercentage(browser.percentage)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Interactions */}
            <div className="analytics-section">
                <h2>🎯 Interactions</h2>
                <div className="interactions-grid">
                    <div className="interaction-card">
                        <div className="interaction-icon">🖱️</div>
                        <div className="interaction-content">
                            <h3>Clics</h3>
                            <p className="interaction-value">{formatNumber(analytics.interactions.clicks)}</p>
                        </div>
                    </div>
                    <div className="interaction-card">
                        <div className="interaction-icon">📜</div>
                        <div className="interaction-content">
                            <h3>Scrolls</h3>
                            <p className="interaction-value">{formatNumber(analytics.interactions.scrolls)}</p>
                        </div>
                    </div>
                    <div className="interaction-card">
                        <div className="interaction-icon">📥</div>
                        <div className="interaction-content">
                            <h3>Téléchargements</h3>
                            <p className="interaction-value">{formatNumber(analytics.interactions.downloads)}</p>
                        </div>
                    </div>
                    <div className="interaction-card">
                        <div className="interaction-icon">📤</div>
                        <div className="interaction-content">
                            <h3>Partages</h3>
                            <p className="interaction-value">{formatNumber(analytics.interactions.shares)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Conversions */}
            <div className="analytics-section">
                <h2>🎯 Conversions</h2>
                <div className="conversions-grid">
                    <div className="conversion-card">
                        <div className="conversion-icon">📝</div>
                        <div className="conversion-content">
                            <h3>Formulaire de contact</h3>
                            <p className="conversion-value">{formatNumber(analytics.conversions.contactForm)}</p>
                        </div>
                    </div>
                    <div className="conversion-card">
                        <div className="conversion-icon">📄</div>
                        <div className="conversion-content">
                            <h3>Téléchargement CV</h3>
                            <p className="conversion-value">{formatNumber(analytics.conversions.downloadCV)}</p>
                        </div>
                    </div>
                    <div className="conversion-card">
                        <div className="conversion-icon">🔗</div>
                        <div className="conversion-content">
                            <h3>Partage CV</h3>
                            <p className="conversion-value">{formatNumber(analytics.conversions.shareCV)}</p>
                        </div>
                    </div>
                    <div className="conversion-card">
                        <div className="conversion-icon">🎨</div>
                        <div className="conversion-content">
                            <h3>Vue portfolio</h3>
                            <p className="conversion-value">{formatNumber(analytics.conversions.viewPortfolio)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="analytics-footer">
                <p>Statistiques générées le {new Date(analytics.generatedAt).toLocaleDateString('fr-FR')} à {new Date(analytics.generatedAt).toLocaleTimeString('fr-FR')}</p>
                <p>Période: {getTimeRangeLabel(timeRange)}</p>
            </div>
        </div>
    );
};

export default CVAnalytics;
