/**
 * Logger utility for Publish3D application
 * Provides structured logging with different levels
 */

import fs from 'fs';
import path from 'path';

class Logger {
    constructor() {
        this.logDir = process.env.LOG_DIR || './logs';
        this.ensureLogDirectory();
    }

    /**
     * Ensure log directory exists
     */
    ensureLogDirectory() {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }

    /**
     * Format log message
     * @param {string} level - Log level
     * @param {string} message - Log message
     * @param {Object} meta - Additional metadata
     * @returns {string} Formatted log entry
     */
    formatMessage(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            ...meta
        };

        return JSON.stringify(logEntry);
    }

    /**
     * Write log to file
     * @param {string} level - Log level
     * @param {string} message - Log message
     * @param {Object} meta - Additional metadata
     */
    writeToFile(level, message, meta = {}) {
        const logFile = path.join(this.logDir, `${level}.log`);
        const formattedMessage = this.formatMessage(level, message, meta) + '\n';
        
        fs.appendFileSync(logFile, formattedMessage);
    }

    /**
     * Log info message
     * @param {string} message - Log message
     * @param {Object} meta - Additional metadata
     */
    info(message, meta = {}) {
        const formattedMessage = this.formatMessage('INFO', message, meta);
        console.log(formattedMessage);
        this.writeToFile('info', message, meta);
    }

    /**
     * Log warning message
     * @param {string} message - Log message
     * @param {Object} meta - Additional metadata
     */
    warn(message, meta = {}) {
        const formattedMessage = this.formatMessage('WARN', message, meta);
        console.warn(formattedMessage);
        this.writeToFile('warn', message, meta);
    }

    /**
     * Log error message
     * @param {string} message - Log message
     * @param {Object} meta - Additional metadata
     */
    error(message, meta = {}) {
        const formattedMessage = this.formatMessage('ERROR', message, meta);
        console.error(formattedMessage);
        this.writeToFile('error', message, meta);
    }

    /**
     * Log debug message
     * @param {string} message - Log message
     * @param {Object} meta - Additional metadata
     */
    debug(message, meta = {}) {
        if (process.env.NODE_ENV === 'development') {
            const formattedMessage = this.formatMessage('DEBUG', message, meta);
            console.debug(formattedMessage);
            this.writeToFile('debug', message, meta);
        }
    }

    /**
     * Log API request
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {number} responseTime - Response time in ms
     */
    logRequest(req, res, responseTime) {
        const logData = {
            method: req.method,
            url: req.url,
            statusCode: res.statusCode,
            responseTime: `${responseTime}ms`,
            userAgent: req.get('User-Agent'),
            ip: req.ip,
            userId: req.user?.id || null
        };

        if (res.statusCode >= 400) {
            this.warn('API Request', logData);
        } else {
            this.info('API Request', logData);
        }
    }

    /**
     * Log RGPD compliance events
     * @param {string} event - RGPD event type
     * @param {Object} data - Event data
     */
    logRGPDEvent(event, data) {
        this.info('RGPD Event', {
            event,
            ...data,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Log security events
     * @param {string} event - Security event type
     * @param {Object} data - Event data
     */
    logSecurityEvent(event, data) {
        this.warn('Security Event', {
            event,
            ...data,
            timestamp: new Date().toISOString()
        });
    }
}

export const logger = new Logger();


