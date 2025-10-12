/**
 * Error handling middleware for Publish3D API
 * Provides structured error responses and logging
 */

import { logger } from '../utils/logger.js';

/**
 * Error handler middleware
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const errorHandler = (err, req, res, next) => {
    // Log error details
    logger.error('API Error:', {
        error: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
    });

    // Determine error status and code
    let status = 500;
    let code = 'INTERNAL_ERROR';
    let message = 'Internal server error';

    // Handle specific error types
    if (err.name === 'ValidationError') {
        status = 400;
        code = 'VALIDATION_ERROR';
        message = err.message;
    } else if (err.name === 'UnauthorizedError') {
        status = 401;
        code = 'UNAUTHORIZED';
        message = 'Authentication required';
    } else if (err.name === 'ForbiddenError') {
        status = 403;
        code = 'FORBIDDEN';
        message = 'Access denied';
    } else if (err.name === 'NotFoundError') {
        status = 404;
        code = 'NOT_FOUND';
        message = err.message || 'Resource not found';
    } else if (err.name === 'ConflictError') {
        status = 409;
        code = 'CONFLICT';
        message = err.message || 'Resource conflict';
    } else if (err.name === 'RateLimitError') {
        status = 429;
        code = 'RATE_LIMIT_EXCEEDED';
        message = 'Too many requests';
    } else if (err.status) {
        status = err.status;
        code = err.code || 'CUSTOM_ERROR';
        message = err.message;
    }

    // Prepare error response
    const errorResponse = {
        error: {
            code,
            message,
            timestamp: new Date().toISOString(),
            ...(process.env.NODE_ENV === 'development' && { 
                stack: err.stack,
                details: err.details 
            })
        }
    };

    // Add rate limit info if applicable
    if (status === 429) {
        errorResponse.error.retryAfter = err.retryAfter || 60;
    }

    res.status(status).json(errorResponse);
};

/**
 * Async error wrapper
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Wrapped function
 */
export const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

/**
 * Custom error classes
 */
export class ValidationError extends Error {
    constructor(message, details = {}) {
        super(message);
        this.name = 'ValidationError';
        this.status = 400;
        this.code = 'VALIDATION_ERROR';
        this.details = details;
    }
}

export class UnauthorizedError extends Error {
    constructor(message = 'Authentication required') {
        super(message);
        this.name = 'UnauthorizedError';
        this.status = 401;
        this.code = 'UNAUTHORIZED';
    }
}

export class ForbiddenError extends Error {
    constructor(message = 'Access denied') {
        super(message);
        this.name = 'ForbiddenError';
        this.status = 403;
        this.code = 'FORBIDDEN';
    }
}

export class NotFoundError extends Error {
    constructor(message = 'Resource not found') {
        super(message);
        this.name = 'NotFoundError';
        this.status = 404;
        this.code = 'NOT_FOUND';
    }
}

export class ConflictError extends Error {
    constructor(message = 'Resource conflict') {
        super(message);
        this.name = 'ConflictError';
        this.status = 409;
        this.code = 'CONFLICT';
    }
}

export class RateLimitError extends Error {
    constructor(message = 'Too many requests', retryAfter = 60) {
        super(message);
        this.name = 'RateLimitError';
        this.status = 429;
        this.code = 'RATE_LIMIT_EXCEEDED';
        this.retryAfter = retryAfter;
    }
}


