/**
 * OAuth 2.0 service for social media integration
 * Handles authentication flows for Instagram, LinkedIn, Twitter, and TikTok
 */

import axios from 'axios';
import crypto from 'crypto';
import { logger } from '../utils/logger.js';

export class OAuthService {
    constructor() {
        this.platforms = {
            instagram: {
                authUrl: 'https://api.instagram.com/oauth/authorize',
                tokenUrl: 'https://api.instagram.com/oauth/access_token',
                scope: 'user_profile,user_media',
                clientId: process.env.INSTAGRAM_CLIENT_ID,
                clientSecret: process.env.INSTAGRAM_CLIENT_SECRET,
                redirectUri: process.env.INSTAGRAM_REDIRECT_URI
            },
            linkedin: {
                authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
                tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
                scope: 'r_liteprofile,r_emailaddress,w_member_social',
                clientId: process.env.LINKEDIN_CLIENT_ID,
                clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
                redirectUri: process.env.LINKEDIN_REDIRECT_URI
            },
            twitter: {
                authUrl: 'https://twitter.com/i/oauth2/authorize',
                tokenUrl: 'https://api.twitter.com/2/oauth2/token',
                scope: 'tweet.read,tweet.write,users.read',
                clientId: process.env.TWITTER_CLIENT_ID,
                clientSecret: process.env.TWITTER_CLIENT_SECRET,
                redirectUri: process.env.TWITTER_REDIRECT_URI
            },
            tiktok: {
                authUrl: 'https://www.tiktok.com/auth/authorize',
                tokenUrl: 'https://open-api.tiktok.com/oauth/access_token',
                scope: 'user.info.basic,video.publish',
                clientId: process.env.TIKTOK_CLIENT_ID,
                clientSecret: process.env.TIKTOK_CLIENT_SECRET,
                redirectUri: process.env.TIKTOK_REDIRECT_URI
            }
        };
    }

    /**
     * Generate OAuth authorization URL
     * @param {string} platform - Platform name
     * @param {string} state - State parameter for security
     * @returns {string} Authorization URL
     */
    generateAuthUrl(platform, state) {
        const config = this.platforms[platform];
        if (!config) {
            throw new Error(`Unsupported platform: ${platform}`);
        }

        const params = new URLSearchParams({
            client_id: config.clientId,
            redirect_uri: config.redirectUri,
            scope: config.scope,
            response_type: 'code',
            state: state
        });

        return `${config.authUrl}?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     * @param {string} platform - Platform name
     * @param {string} code - Authorization code
     * @param {string} state - State parameter
     * @returns {Object} Token response
     */
    async exchangeCodeForToken(platform, code, state) {
        const config = this.platforms[platform];
        if (!config) {
            throw new Error(`Unsupported platform: ${platform}`);
        }

        try {
            const tokenData = {
                client_id: config.clientId,
                client_secret: config.clientSecret,
                code: code,
                grant_type: 'authorization_code',
                redirect_uri: config.redirectUri
            };

            const response = await axios.post(config.tokenUrl, tokenData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const tokenResponse = response.data;

            // Log successful token exchange
            logger.info('OAuth token exchange successful', {
                platform,
                userId: state, // Assuming state contains user ID
                timestamp: new Date().toISOString()
            });

            return {
                accessToken: tokenResponse.access_token,
                refreshToken: tokenResponse.refresh_token,
                expiresIn: tokenResponse.expires_in,
                tokenType: tokenResponse.token_type,
                scope: tokenResponse.scope
            };

        } catch (error) {
            logger.error('OAuth token exchange failed', {
                platform,
                error: error.message,
                code: error.response?.status,
                timestamp: new Date().toISOString()
            });

            throw new Error(`Failed to exchange code for token: ${error.message}`);
        }
    }

    /**
     * Refresh access token
     * @param {string} platform - Platform name
     * @param {string} refreshToken - Refresh token
     * @returns {Object} New token response
     */
    async refreshToken(platform, refreshToken) {
        const config = this.platforms[platform];
        if (!config) {
            throw new Error(`Unsupported platform: ${platform}`);
        }

        try {
            const refreshData = {
                client_id: config.clientId,
                client_secret: config.clientSecret,
                refresh_token: refreshToken,
                grant_type: 'refresh_token'
            };

            const response = await axios.post(config.tokenUrl, refreshData, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const tokenResponse = response.data;

            logger.info('OAuth token refresh successful', {
                platform,
                timestamp: new Date().toISOString()
            });

            return {
                accessToken: tokenResponse.access_token,
                refreshToken: tokenResponse.refresh_token || refreshToken,
                expiresIn: tokenResponse.expires_in,
                tokenType: tokenResponse.token_type
            };

        } catch (error) {
            logger.error('OAuth token refresh failed', {
                platform,
                error: error.message,
                code: error.response?.status,
                timestamp: new Date().toISOString()
            });

            throw new Error(`Failed to refresh token: ${error.message}`);
        }
    }

    /**
     * Validate access token
     * @param {string} platform - Platform name
     * @param {string} accessToken - Access token
     * @returns {Object} Token validation result
     */
    async validateToken(platform, accessToken) {
        const config = this.platforms[platform];
        if (!config) {
            throw new Error(`Unsupported platform: ${platform}`);
        }

        try {
            let validationUrl;
            let headers = {
                'Authorization': `Bearer ${accessToken}`
            };

            // Platform-specific validation endpoints
            switch (platform) {
                case 'instagram':
                    validationUrl = 'https://graph.instagram.com/me';
                    break;
                case 'linkedin':
                    validationUrl = 'https://api.linkedin.com/v2/me';
                    break;
                case 'twitter':
                    validationUrl = 'https://api.twitter.com/2/users/me';
                    break;
                case 'tiktok':
                    validationUrl = 'https://open-api.tiktok.com/user/info/';
                    break;
                default:
                    throw new Error(`Unsupported platform: ${platform}`);
            }

            const response = await axios.get(validationUrl, { headers });

            return {
                isValid: true,
                userInfo: response.data,
                platform: platform
            };

        } catch (error) {
            logger.warn('OAuth token validation failed', {
                platform,
                error: error.message,
                code: error.response?.status,
                timestamp: new Date().toISOString()
            });

            return {
                isValid: false,
                error: error.message,
                platform: platform
            };
        }
    }

    /**
     * Revoke access token
     * @param {string} platform - Platform name
     * @param {string} accessToken - Access token to revoke
     * @returns {boolean} Success status
     */
    async revokeToken(platform, accessToken) {
        const config = this.platforms[platform];
        if (!config) {
            throw new Error(`Unsupported platform: ${platform}`);
        }

        try {
            let revokeUrl;
            let revokeData;

            // Platform-specific revocation endpoints
            switch (platform) {
                case 'instagram':
                    revokeUrl = 'https://graph.instagram.com/me/permissions';
                    revokeData = { access_token: accessToken };
                    break;
                case 'linkedin':
                    revokeUrl = 'https://www.linkedin.com/oauth/v2/revoke';
                    revokeData = {
                        client_id: config.clientId,
                        client_secret: config.clientSecret,
                        token: accessToken
                    };
                    break;
                case 'twitter':
                    revokeUrl = 'https://api.twitter.com/2/oauth2/revoke';
                    revokeData = {
                        client_id: config.clientId,
                        token: accessToken
                    };
                    break;
                case 'tiktok':
                    revokeUrl = 'https://open-api.tiktok.com/oauth/revoke';
                    revokeData = {
                        client_id: config.clientId,
                        client_secret: config.clientSecret,
                        access_token: accessToken
                    };
                    break;
                default:
                    throw new Error(`Unsupported platform: ${platform}`);
            }

            await axios.post(revokeUrl, revokeData);

            logger.info('OAuth token revoked successfully', {
                platform,
                timestamp: new Date().toISOString()
            });

            return true;

        } catch (error) {
            logger.error('OAuth token revocation failed', {
                platform,
                error: error.message,
                code: error.response?.status,
                timestamp: new Date().toISOString()
            });

            return false;
        }
    }

    /**
     * Generate secure state parameter
     * @param {string} userId - User ID
     * @returns {string} Secure state parameter
     */
    generateState(userId) {
        const timestamp = Date.now();
        const random = crypto.randomBytes(16).toString('hex');
        const state = `${userId}:${timestamp}:${random}`;
        
        // Store state for validation (in production, use Redis or database)
        this.storedStates = this.storedStates || new Map();
        this.storedStates.set(state, { userId, timestamp });
        
        return state;
    }

    /**
     * Validate state parameter
     * @param {string} state - State parameter
     * @returns {Object} Validation result
     */
    validateState(state) {
        if (!this.storedStates || !this.storedStates.has(state)) {
            return { isValid: false, error: 'Invalid state parameter' };
        }

        const stateData = this.storedStates.get(state);
        const now = Date.now();
        const maxAge = 10 * 60 * 1000; // 10 minutes

        if (now - stateData.timestamp > maxAge) {
            this.storedStates.delete(state);
            return { isValid: false, error: 'State parameter expired' };
        }

        // Clean up used state
        this.storedStates.delete(state);

        return {
            isValid: true,
            userId: stateData.userId
        };
    }

    /**
     * Get supported platforms
     * @returns {Array} List of supported platforms
     */
    getSupportedPlatforms() {
        return Object.keys(this.platforms);
    }

    /**
     * Check if platform is supported
     * @param {string} platform - Platform name
     * @returns {boolean} True if supported
     */
    isPlatformSupported(platform) {
        return this.platforms.hasOwnProperty(platform);
    }
}


