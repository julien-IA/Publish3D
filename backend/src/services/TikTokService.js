/**
 * TikTok Service for Publish3D
 * Handles TikTok-specific OAuth and API operations
 */

import axios from 'axios';
import { logger } from '../utils/logger.js';

export class TikTokService {
    constructor() {
        this.clientId = process.env.TIKTOK_CLIENT_ID;
        this.clientSecret = process.env.TIKTOK_CLIENT_SECRET;
        this.redirectUri = process.env.TIKTOK_REDIRECT_URI;
        this.apiBase = 'https://open-api.tiktok.com';
        this.authBase = 'https://www.tiktok.com/auth';
    }

    /**
     * Generate TikTok OAuth authorization URL
     * @param {string} state - State parameter for security
     * @returns {string} Authorization URL
     */
    generateAuthUrl(state) {
        const params = new URLSearchParams({
            client_key: this.clientId,
            scope: 'user.info.basic,video.publish',
            response_type: 'code',
            redirect_uri: this.redirectUri,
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
            const response = await axios.post(`${this.apiBase}/oauth/access_token`, {
                client_key: this.clientId,
                client_secret: this.clientSecret,
                code: code,
                grant_type: 'authorization_code',
                redirect_uri: this.redirectUri
            });

            const tokenData = response.data;

            logger.info('TikTok token exchange successful', {
                state,
                expiresIn: tokenData.expires_in
            });

            return {
                accessToken: tokenData.access_token,
                refreshToken: tokenData.refresh_token,
                expiresIn: tokenData.expires_in,
                tokenType: tokenData.token_type,
                scope: tokenData.scope
            };

        } catch (error) {
            logger.error('TikTok token exchange failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`TikTok token exchange failed: ${error.message}`);
        }
    }

    /**
     * Refresh access token
     * @param {string} refreshToken - Refresh token
     * @returns {Object} New token response
     */
    async refreshToken(refreshToken) {
        try {
            const response = await axios.post(`${this.apiBase}/oauth/refresh_token`, {
                client_key: this.clientId,
                client_secret: this.clientSecret,
                grant_type: 'refresh_token',
                refresh_token: refreshToken
            });

            const tokenData = response.data;

            logger.info('TikTok token refresh successful');

            return {
                accessToken: tokenData.access_token,
                refreshToken: tokenData.refresh_token || refreshToken,
                expiresIn: tokenData.expires_in,
                tokenType: tokenData.token_type
            };

        } catch (error) {
            logger.error('TikTok token refresh failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`TikTok token refresh failed: ${error.message}`);
        }
    }

    /**
     * Get user profile information
     * @param {string} accessToken - Access token
     * @returns {Object} User profile
     */
    async getUserProfile(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/user/info/`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    fields: 'open_id,union_id,avatar_url,display_name'
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get TikTok user profile', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get TikTok user profile: ${error.message}`);
        }
    }

    /**
     * Publish video to TikTok
     * @param {string} accessToken - Access token
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishVideo(accessToken, content) {
        try {
            const {
                videoUrl,
                description,
                privacyLevel = 'PUBLIC_TO_EVERYONE'
            } = content;

            // Step 1: Initialize video upload
            const initResponse = await axios.post(`${this.apiBase}/share/video/upload/`, {
                source_info: {
                    source: 'FILE_UPLOAD',
                    video_size: content.fileSize,
                    chunk_size: 1024 * 1024, // 1MB chunks
                    total_chunk_count: Math.ceil(content.fileSize / (1024 * 1024))
                }
            }, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            });

            const uploadUrl = initResponse.data.data.upload_url;

            // Step 2: Upload video chunks
            const videoResponse = await axios.get(videoUrl, {
                responseType: 'arraybuffer'
            });

            const videoData = Buffer.from(videoResponse.data);
            const chunkSize = 1024 * 1024;
            const totalChunks = Math.ceil(videoData.length / chunkSize);

            for (let i = 0; i < totalChunks; i++) {
                const start = i * chunkSize;
                const end = Math.min(start + chunkSize, videoData.length);
                const chunk = videoData.slice(start, end);

                await axios.put(`${uploadUrl}?chunk=${i}`, chunk, {
                    headers: {
                        'Content-Type': 'application/octet-stream'
                    }
                });
            }

            // Step 3: Publish video
            const publishResponse = await axios.post(`${this.apiBase}/share/video/publish/`, {
                video_id: initResponse.data.data.video_id,
                post_info: {
                    title: description,
                    description: description,
                    privacy_level: privacyLevel,
                    disable_duet: false,
                    disable_comment: false,
                    disable_stitch: false,
                    video_cover_timestamp_ms: 1000
                }
            }, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            });

            const videoId = publishResponse.data.data.video_id;

            logger.info('TikTok video published successfully', {
                videoId
            });

            return {
                success: true,
                postId: videoId,
                url: `https://www.tiktok.com/@user/video/${videoId}`
            };

        } catch (error) {
            logger.error('TikTok video publication failed', {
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
     * Get user videos
     * @param {string} accessToken - Access token
     * @param {Object} options - Query options
     * @returns {Object} Videos response
     */
    async getUserVideos(accessToken, options = {}) {
        try {
            const {
                limit = 20,
                cursor = null
            } = options;

            const params = {
                fields: 'id,title,description,create_time,cover_image_url,video_url,share_url,embed_url,privacy_level,stats',
                max_count: limit
            };

            if (cursor) {
                params.cursor = cursor;
            }

            const response = await axios.get(`${this.apiBase}/video/list/`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get TikTok user videos', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get TikTok user videos: ${error.message}`);
        }
    }

    /**
     * Get video insights
     * @param {string} accessToken - Access token
     * @param {string} videoId - Video ID
     * @returns {Object} Video insights
     */
    async getVideoInsights(accessToken, videoId) {
        try {
            const response = await axios.get(`${this.apiBase}/video/query/`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    fields: 'id,title,description,create_time,cover_image_url,video_url,share_url,embed_url,privacy_level,stats',
                    filters: {
                        video_ids: [videoId]
                    }
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get TikTok video insights', {
                videoId,
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get TikTok video insights: ${error.message}`);
        }
    }

    /**
     * Validate access token
     * @param {string} accessToken - Access token
     * @returns {Object} Validation result
     */
    async validateToken(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/user/info/`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    fields: 'open_id'
                }
            });

            return {
                isValid: true,
                userInfo: response.data
            };

        } catch (error) {
            logger.warn('TikTok token validation failed', {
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
            await axios.post(`${this.apiBase}/oauth/revoke`, {
                client_key: this.clientId,
                client_secret: this.clientSecret,
                token: accessToken
            });

            logger.info('TikTok token revoked successfully');

            return true;

        } catch (error) {
            logger.error('TikTok token revocation failed', {
                error: error.message,
                code: error.response?.status
            });

            return false;
        }
    }

    /**
     * Get platform limits
     * @returns {Object} Platform limits
     */
    getPlatformLimits() {
        return {
            videoSize: 500 * 1024 * 1024, // 500MB
            descriptionLength: 2200,
            titleLength: 150,
            hashtagsLimit: 100,
            mentionsLimit: 20,
            durationLimit: 600 // 10 minutes in seconds
        };
    }

    /**
     * Format description for TikTok
     * @param {string} description - Original description
     * @returns {string} Formatted description
     */
    formatDescription(description) {
        const limits = this.getPlatformLimits();
        
        if (description.length <= limits.descriptionLength) {
            return description;
        }

        // Truncate and add ellipsis
        return description.substring(0, limits.descriptionLength - 3) + '...';
    }

    /**
     * Format title for TikTok
     * @param {string} title - Original title
     * @returns {string} Formatted title
     */
    formatTitle(title) {
        const limits = this.getPlatformLimits();
        
        if (title.length <= limits.titleLength) {
            return title;
        }

        // Truncate and add ellipsis
        return title.substring(0, limits.titleLength - 3) + '...';
    }

    /**
     * Validate content for TikTok
     * @param {Object} content - Content object
     * @returns {Object} Validation result
     */
    validateContent(content) {
        const limits = this.getPlatformLimits();
        const errors = [];

        // Check video size
        if (content.fileSize && content.fileSize > limits.videoSize) {
            errors.push(`Video size exceeds limit (${limits.videoSize / 1024 / 1024}MB)`);
        }

        // Check description length
        if (content.description && content.description.length > limits.descriptionLength) {
            errors.push(`Description exceeds limit (${limits.descriptionLength} characters)`);
        }

        // Check title length
        if (content.title && content.title.length > limits.titleLength) {
            errors.push(`Title exceeds limit (${limits.titleLength} characters)`);
        }

        // Check duration
        if (content.duration && content.duration > limits.durationLimit) {
            errors.push(`Video duration exceeds limit (${limits.durationLimit} seconds)`);
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Extract hashtags from text
     * @param {string} text - Text content
     * @returns {Array} Hashtags array
     */
    extractHashtags(text) {
        const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
        return text.match(hashtagRegex) || [];
    }

    /**
     * Extract mentions from text
     * @param {string} text - Text content
     * @returns {Array} Mentions array
     */
    extractMentions(text) {
        const mentionRegex = /@[\w\u0590-\u05ff]+/g;
        return text.match(mentionRegex) || [];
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
            return error.response?.status === 401;
        }
    }

    /**
     * Get trending hashtags
     * @param {string} accessToken - Access token
     * @returns {Object} Trending hashtags
     */
    async getTrendingHashtags(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/discovery/hashtag/`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    fields: 'id,title,subtitle,cover_image_url'
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get TikTok trending hashtags', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get TikTok trending hashtags: ${error.message}`);
        }
    }

    /**
     * Get music recommendations
     * @param {string} accessToken - Access token
     * @returns {Object} Music recommendations
     */
    async getMusicRecommendations(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/music/search/`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    fields: 'id,title,cover_image_url,duration,album'
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get TikTok music recommendations', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get TikTok music recommendations: ${error.message}`);
        }
    }
}


