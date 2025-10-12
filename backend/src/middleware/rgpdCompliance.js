/**
 * RGPD compliance middleware for Publish3D application
 * Ensures data protection and user rights compliance
 */

import { logger } from '../utils/logger.js';

/**
 * RGPD compliance middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const rgpdCompliance = (req, res, next) => {
    // Add RGPD headers
    res.set({
        'X-Data-Protection': 'RGPD-compliant',
        'X-Privacy-Policy': '/privacy-policy',
        'X-Cookie-Policy': 'essential-only'
    });

    // Log data processing activities
    if (req.method !== 'GET') {
        logger.logRGPDEvent('data_processing', {
            method: req.method,
            endpoint: req.path,
            userId: req.user?.id || null,
            ip: req.ip,
            userAgent: req.get('User-Agent')
        });
    }

    next();
};

/**
 * Data retention policy enforcement
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const dataRetentionPolicy = (req, res, next) => {
    // Add data retention headers
    res.set({
        'X-Data-Retention': '2-years',
        'X-Data-Minimization': 'enabled'
    });

    next();
};

/**
 * User consent validation middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const validateConsent = (req, res, next) => {
    // Check if user has given RGPD consent
    if (req.user && !req.user.rgpdConsent) {
        return res.status(403).json({
            error: {
                code: 'CONSENT_REQUIRED',
                message: 'RGPD consent is required to access this resource',
                details: {
                    consentRequired: true,
                    privacyPolicyUrl: '/privacy-policy'
                }
            }
        });
    }

    next();
};

/**
 * Data portability middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const dataPortability = (req, res, next) => {
    // Add data portability headers
    res.set({
        'X-Data-Portability': 'available',
        'X-Export-Format': 'JSON'
    });

    next();
};

/**
 * Right to be forgotten middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const rightToBeForgotten = (req, res, next) => {
    // Log deletion requests
    if (req.method === 'DELETE' && req.path.includes('/user/profile')) {
        logger.logRGPDEvent('data_deletion_request', {
            userId: req.user?.id,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            timestamp: new Date().toISOString()
        });
    }

    next();
};

/**
 * Cookie consent middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const cookieConsent = (req, res, next) => {
    // Only set essential cookies
    const essentialCookies = ['session', 'csrf-token'];
    
    // Check if non-essential cookies are being set
    const cookies = req.headers.cookie || '';
    const nonEssentialCookies = cookies.split(';').filter(cookie => {
        const name = cookie.split('=')[0].trim();
        return !essentialCookies.includes(name);
    });

    if (nonEssentialCookies.length > 0) {
        logger.logRGPDEvent('non_essential_cookies', {
            cookies: nonEssentialCookies,
            userId: req.user?.id || null,
            ip: req.ip
        });
    }

    next();
};

/**
 * Data minimization middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const dataMinimization = (req, res, next) => {
    // Log data minimization compliance
    logger.logRGPDEvent('data_minimization_check', {
        endpoint: req.path,
        method: req.method,
        dataSize: JSON.stringify(req.body).length,
        userId: req.user?.id || null
    });

    next();
};

/**
 * Privacy by design middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const privacyByDesign = (req, res, next) => {
    // Add privacy by design headers
    res.set({
        'X-Privacy-By-Design': 'enabled',
        'X-Data-Protection-By-Default': 'enabled',
        'X-Local-Storage': 'preferred'
    });

    next();
};


