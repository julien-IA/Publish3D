const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-in-production';
const JWT_EXPIRES_IN = '7d';

/**
 * Generate JWT token for user authentication
 * @param {Object} user - User object with id, email, displayName
 * @returns {string} JWT token
 */
function generateToken(user) {
    const payload = {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        iat: Math.floor(Date.now() / 1000)
    };
    
    return jwt.sign(payload, JWT_SECRET, { 
        expiresIn: JWT_EXPIRES_IN,
        issuer: 'publish3d-api',
        audience: 'publish3d-client'
    });
}

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET, {
            issuer: 'publish3d-api',
            audience: 'publish3d-client'
        });
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
}

/**
 * Hash password using bcrypt
 * @param {string} password - Plain text password
 * @returns {string} Hashed password
 */
async function hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
}

/**
 * Compare password with hash
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {boolean} True if passwords match
 */
async function comparePassword(password, hash) {
    return await bcrypt.compare(password, hash);
}

/**
 * Generate secure random token for various purposes
 * @param {number} length - Token length (default: 32)
 * @returns {string} Random token
 */
function generateSecureToken(length = 32) {
    return uuidv4().replace(/-/g, '') + Math.random().toString(36).substring(2, 2 + length);
}

/**
 * Extract token from Authorization header
 * @param {string} authHeader - Authorization header value
 * @returns {string|null} Extracted token or null
 */
function extractTokenFromHeader(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.substring(7);
}

/**
 * Middleware to authenticate JWT tokens
 */
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = extractTokenFromHeader(authHeader);
    
    if (!token) {
        return res.status(401).json({
            error: {
                code: 'MISSING_TOKEN',
                message: 'Authorization token required'
            }
        });
    }
    
    try {
        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            error: {
                code: 'INVALID_TOKEN',
                message: 'Invalid or expired token'
            }
        });
    }
}

/**
 * Middleware to check RGPD consent
 */
function requireRGPDConsent(req, res, next) {
    if (!req.user.rgpdConsent) {
        return res.status(403).json({
            error: {
                code: 'RGPD_CONSENT_REQUIRED',
                message: 'RGPD consent is required to use this service'
            }
        });
    }
    next();
}

module.exports = {
    generateToken,
    verifyToken,
    hashPassword,
    comparePassword,
    generateSecureToken,
    extractTokenFromHeader,
    authenticateToken,
    requireRGPDConsent
};