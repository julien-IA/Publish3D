/**
 * Instagram Service for Publish3D
 * Handles Instagram-specific OAuth and API operations
 */

import axios from 'axios';
import { logger } from '../utils/logger.js';

export class InstagramService {
    constructor() {
        this.clientId = process.env.INSTAGRAM_CLIENT_ID;
        this.clientSecret = process.env.INSTAGRAM_CLIENT_SECRET;
        this.redirectUri = process.env.INSTAGRAM_REDIRECT_URI;
        this.apiBase = 'https://graph.instagram.com';
        this.authBase = 'https://api.instagram.com/oauth';
    }

    /**
     * Generate Instagram OAuth authorization URL
     * @param {string} state - State parameter for security
     * @returns {string} Authorization URL
     */
    generateAuthUrl(state) {
        const params = new URLSearchParams({
            client_id: this.clientId,
            redirect_uri: this.redirectUri,
            scope: 'user_profile,user_media',
            response_type: 'code',
            state: state
        });

        return `${this.authBase}/authorize?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     * @param {string} code - Authorization code
     * @param {string} state - State parameter
     * @returns {Object} Token response
     */
    async exchangeCodeForToken(code, state) {
        try {
            const response = await axios.post(`${this.authBase}/access_token`, {
                client_id: this.clientId,
                client_secret: this.clientSecret,
                grant_type: 'authorization_code',
                redirect_uri: this.redirectUri,
                code: code
            });

            const tokenData = response.data;

            logger.info('Instagram token exchange successful', {
                state,
                expiresIn: tokenData.expires_in
            });

            return {
                accessToken: tokenData.access_token,
                userId: tokenData.user_id,
                expiresIn: tokenData.expires_in,
                tokenType: 'bearer'
            };

        } catch (error) {
            logger.error('Instagram token exchange failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Instagram token exchange failed: ${error.message}`);
        }
    }

    /**
     * Refresh access token
     * @param {string} accessToken - Current access token
     * @returns {Object} New token response
     */
    async refreshToken(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/refresh_access_token`, {
                params: {
                    grant_type: 'ig_refresh_token',
                    access_token: accessToken
                }
            });

            const tokenData = response.data;

            logger.info('Instagram token refresh successful');

            return {
                accessToken: tokenData.access_token,
                expiresIn: tokenData.expires_in,
                tokenType: 'bearer'
            };

        } catch (error) {
            logger.error('Instagram token refresh failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Instagram token refresh failed: ${error.message}`);
        }
    }

    /**
     * Get user profile information
     * @param {string} accessToken - Access token
     * @returns {Object} User profile
     */
    async getUserProfile(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/me`, {
                params: {
                    fields: 'id,username,account_type,media_count',
                    access_token: accessToken
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Instagram user profile', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Instagram user profile: ${error.message}`);
        }
    }

    /**
     * Get user media
     * @param {string} accessToken - Access token
     * @param {Object} options - Query options
     * @returns {Object} Media response
     */
    async getUserMedia(accessToken, options = {}) {
        try {
            const {
                limit = 25,
                after = null
            } = options;

            const params = {
                fields: 'id,caption,media_type,media_url,thumbnail_url,timestamp',
                limit,
                access_token: accessToken
            };

            if (after) {
                params.after = after;
            }

            const response = await axios.get(`${this.apiBase}/me/media`, {
                params
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Instagram user media', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Instagram user media: ${error.message}`);
        }
    }

    /**
     * Publish media to Instagram
     * @param {string} accessToken - Access token
     * @param {Object} mediaData - Media data
     * @returns {Object} Publication result
     */
    async publishMedia(accessToken, mediaData) {
        try {
            const {
                imageUrl,
                caption,
                mediaType = 'IMAGE'
            } = mediaData;

            // Step 1: Create media container
            const containerResponse = await axios.post(`${this.apiBase}/me/media`, {
                image_url: imageUrl,
                caption: caption,
                access_token: accessToken
            });

            const containerId = containerResponse.data.id;

            // Step 2: Publish the media
            const publishResponse = await axios.post(`${this.apiBase}/me/media_publish`, {
                creation_id: containerId,
                access_token: accessToken
            });

            const postId = publishResponse.data.id;

            logger.info('Instagram media published successfully', {
                postId,
                containerId
            });

            return {
                success: true,
                postId: postId,
                url: `https://www.instagram.com/p/${postId}/`,
                containerId: containerId
            };

        } catch (error) {
            logger.error('Instagram media publication failed', {
                error: error.message,
                code: error.response?.status
            });

            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Validate access token
     * @param {string} accessToken - Access token
     * @returns {Object} Validation result
     */
    async validateToken(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/me`, {
                params: {
                    fields: 'id,username',
                    access_token: accessToken
                }
            });

            return {
                isValid: true,
                userInfo: response.data
            };

        } catch (error) {
            logger.warn('Instagram token validation failed', {
                error: error.message,
                code: error.response?.status
            });

            return {
                isValid: false,
                error: error.message
            };
        }
    }

    /**
     * Revoke access token
     * @param {string} accessToken - Access token to revoke
     * @returns {boolean} Success status
     */
    async revokeToken(accessToken) {
        try {
            await axios.delete(`${this.apiBase}/me/permissions`, {
                params: {
                    access_token: accessToken
                }
            });

            logger.info('Instagram token revoked successfully');

            return true;

        } catch (error) {
            logger.error('Instagram token revocation failed', {
                error: error.message,
                code: error.response?.status
            });

            return false;
        }
    }

    /**
     * Get media insights
     * @param {string} accessToken - Access token
     * @param {string} mediaId - Media ID
     * @returns {Object} Media insights
     */
    async getMediaInsights(accessToken, mediaId) {
        try {
            const response = await axios.get(`${this.apiBase}/${mediaId}/insights`, {
                params: {
                    metric: 'impressions,reach,likes,comments,shares,saves',
                    access_token: accessToken
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Instagram media insights', {
                mediaId,
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Instagram media insights: ${error.message}`);
        }
    }

    /**
     * Get account insights
     * @param {string} accessToken - Access token
     * @returns {Object} Account insights
     */
    async getAccountInsights(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/me/insights`, {
                params: {
                    metric: 'impressions,reach,follower_count,email_contacts',
                    period: 'day',
                    access_token: accessToken
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Instagram account insights', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Instagram account insights: ${error.message}`);
        }
    }

    /**
     * Check if token is expired
     * @param {string} accessToken - Access token
     * @returns {boolean} True if expired
     */
    async isTokenExpired(accessToken) {
        try {
            await this.getUserProfile(accessToken);
            return false;
        } catch (error) {
            return error.response?.status === 400;
        }
    }

    /**
     * Get platform limits
     * @returns {Object} Platform limits
     */
    getPlatformLimits() {
        return {
            imageSize: 8 * 1024 * 1024, // 8MB
            videoSize: 100 * 1024 * 1024, // 100MB
            captionLength: 2200,
            hashtagsLimit: 30,
            mentionsLimit: 20
        };
    }

    /**
     * Format caption for Instagram
     * @param {string} caption - Original caption
     * @returns {string} Formatted caption
     */
    formatCaption(caption) {
        const limits = this.getPlatformLimits();
        
        if (caption.length <= limits.captionLength) {
            return caption;
        }

        // Truncate and add ellipsis
        return caption.substring(0, limits.captionLength - 3) + '...';
    }

    /**
     * Extract hashtags from caption
     * @param {string} caption - Caption text
     * @returns {Array} Hashtags array
     */
    extractHashtags(caption) {
        const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
        return caption.match(hashtagRegex) || [];
    }

    /**
     * Validate media for Instagram
     * @param {Object} media - Media object
     * @returns {Object} Validation result
     */
    validateMedia(media) {
        const limits = this.getPlatformLimits();
        const errors = [];

        // Check file size
        if (media.fileSize > limits.imageSize && media.type === 'image') {
            errors.push(`Image size exceeds limit (${limits.imageSize / 1024 / 1024}MB)`);
        }

        if (media.fileSize > limits.videoSize && media.type === 'video') {
            errors.push(`Video size exceeds limit (${limits.videoSize / 1024 / 1024}MB)`);
        }

        // Check caption length
        if (media.caption && media.caption.length > limits.captionLength) {
            errors.push(`Caption exceeds limit (${limits.captionLength} characters)`);
        }

        // Check hashtags count
        const hashtags = this.extractHashtags(media.caption || '');
        if (hashtags.length > limits.hashtagsLimit) {
            errors.push(`Too many hashtags (max ${limits.hashtagsLimit})`);
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}


