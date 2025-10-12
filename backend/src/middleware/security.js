/**
 * Security middleware for Publish3D API
 * Implements CORS, rate limiting, and security headers
 */

import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger.js';

/**
 * CORS configuration middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const corsConfig = (req, res, next) => {
    // Set CORS headers
    res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || 'http://localhost:5173');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Max-Age', '86400'); // 24 hours

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    next();
};

/**
 * Security headers middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const securityHeaders = (req, res, next) => {
    // Security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    
    // Content Security Policy
    res.setHeader('Content-Security-Policy', 
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline'; " +
        "style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data: https:; " +
        "connect-src 'self' https://api.instagram.com https://api.linkedin.com https://api.twitter.com https://open-api.tiktok.com; " +
        "font-src 'self'; " +
        "object-src 'none'; " +
        "base-uri 'self'; " +
        "form-action 'self'"
    );

    next();
};

/**
 * Rate limiting middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const rateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests from this IP, please try again later.',
            retryAfter: 900 // 15 minutes in seconds
        }
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.logSecurityEvent('rate_limit_exceeded', {
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            url: req.url,
            method: req.method
        });

        res.status(429).json({
            error: {
                code: 'RATE_LIMIT_EXCEEDED',
                message: 'Too many requests from this IP, please try again later.',
                retryAfter: 900
            }
        });
    }
});

/**
 * Strict rate limiting for authentication endpoints
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 auth requests per windowMs
    message: {
        error: {
            code: 'AUTH_RATE_LIMIT_EXCEEDED',
            message: 'Too many authentication attempts, please try again later.',
            retryAfter: 900
        }
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.logSecurityEvent('auth_rate_limit_exceeded', {
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            url: req.url,
            method: req.method
        });

        res.status(429).json({
            error: {
                code: 'AUTH_RATE_LIMIT_EXCEEDED',
                message: 'Too many authentication attempts, please try again later.',
                retryAfter: 900
            }
        });
    }
});

/**
 * File upload rate limiting
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const uploadRateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // Limit each IP to 10 uploads per minute
    message: {
        error: {
            code: 'UPLOAD_RATE_LIMIT_EXCEEDED',
            message: 'Too many file uploads, please try again later.',
            retryAfter: 60
        }
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.logSecurityEvent('upload_rate_limit_exceeded', {
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            url: req.url,
            method: req.method
        });

        res.status(429).json({
            error: {
                code: 'UPLOAD_RATE_LIMIT_EXCEEDED',
                message: 'Too many file uploads, please try again later.',
                retryAfter: 60
            }
        });
    }
});

/**
 * Request size limiting middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const requestSizeLimit = (req, res, next) => {
    const contentLength = parseInt(req.get('Content-Length') || '0');
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (contentLength > maxSize) {
        logger.logSecurityEvent('request_size_exceeded', {
            ip: req.ip,
            contentLength,
            maxSize,
            url: req.url
        });

        return res.status(413).json({
            error: {
                code: 'REQUEST_TOO_LARGE',
                message: 'Request size exceeds limit',
                maxSize: maxSize
            }
        });
    }

    next();
};

/**
 * IP whitelist middleware (for admin endpoints)
 * @param {Array} allowedIPs - Array of allowed IP addresses
 * @returns {Function} Middleware function
 */
export const ipWhitelist = (allowedIPs = []) => {
    return (req, res, next) => {
        const clientIP = req.ip || req.connection.remoteAddress;
        
        if (allowedIPs.length > 0 && !allowedIPs.includes(clientIP)) {
            logger.logSecurityEvent('ip_not_whitelisted', {
                ip: clientIP,
                url: req.url,
                method: req.method
            });

            return res.status(403).json({
                error: {
                    code: 'IP_NOT_ALLOWED',
                    message: 'Access denied from this IP address'
                }
            });
        }

        next();
    };
};

/**
 * Request logging middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const requestLogger = (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const responseTime = Date.now() - startTime;
        
        logger.logRequest(req, res, responseTime);
    });

    next();
};

/**
 * Suspicious activity detection middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const suspiciousActivityDetection = (req, res, next) => {
    const userAgent = req.get('User-Agent') || '';
    const ip = req.ip || req.connection.remoteAddress;
    
    // Check for suspicious patterns
    const suspiciousPatterns = [
        /bot/i,
        /crawler/i,
        /spider/i,
        /scraper/i,
        /sqlmap/i,
        /nikto/i,
        /nmap/i
    ];

    const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(userAgent));

    if (isSuspicious) {
        logger.logSecurityEvent('suspicious_activity_detected', {
            ip,
            userAgent,
            url: req.url,
            method: req.method,
            pattern: 'suspicious_user_agent'
        });

        // Don't block, but log for monitoring
    }

    next();
};

/**
 * Honeypot middleware for detecting bots
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const honeypot = (req, res, next) => {
    // Check for honeypot fields that should be empty
    const honeypotFields = ['website', 'url', 'homepage'];
    
    for (const field of honeypotFields) {
        if (req.body[field] && req.body[field].trim() !== '') {
            logger.logSecurityEvent('honeypot_triggered', {
                ip: req.ip,
                field,
                value: req.body[field],
                url: req.url
            });

            // Return success to avoid revealing the honeypot
            return res.status(200).json({
                success: true,
                message: 'Request processed successfully'
            });
        }
    }

    next();
};


