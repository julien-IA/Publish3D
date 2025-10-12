/**
 * Twitter Service for Publish3D
 * Handles Twitter-specific OAuth and API operations
 */

import axios from 'axios';
import { logger } from '../utils/logger.js';

export class TwitterService {
    constructor() {
        this.clientId = process.env.TWITTER_CLIENT_ID;
        this.clientSecret = process.env.TWITTER_CLIENT_SECRET;
        this.redirectUri = process.env.TWITTER_REDIRECT_URI;
        this.apiBase = 'https://api.twitter.com/2';
        this.authBase = 'https://api.twitter.com/oauth2';
    }

    /**
     * Generate Twitter OAuth authorization URL
     * @param {string} state - State parameter for security
     * @returns {string} Authorization URL
     */
    generateAuthUrl(state) {
        const params = new URLSearchParams({
            response_type: 'code',
            client_id: this.clientId,
            redirect_uri: this.redirectUri,
            state: state,
            scope: 'tweet.read tweet.write users.read offline.access',
            code_challenge: 'challenge',
            code_challenge_method: 'plain'
        });

        return `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     * @param {string} code - Authorization code
     * @param {string} state - State parameter
     * @returns {Object} Token response
     */
    async exchangeCodeForToken(code, state) {
        try {
            const response = await axios.post(`${this.authBase}/token`, {
                code: code,
                grant_type: 'authorization_code',
                client_id: this.clientId,
                redirect_uri: this.redirectUri,
                code_verifier: 'challenge'
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const tokenData = response.data;

            logger.info('Twitter token exchange successful', {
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
            logger.error('Twitter token exchange failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Twitter token exchange failed: ${error.message}`);
        }
    }

    /**
     * Refresh access token
     * @param {string} refreshToken - Refresh token
     * @returns {Object} New token response
     */
    async refreshToken(refreshToken) {
        try {
            const response = await axios.post(`${this.authBase}/token`, {
                refresh_token: refreshToken,
                grant_type: 'refresh_token',
                client_id: this.clientId
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const tokenData = response.data;

            logger.info('Twitter token refresh successful');

            return {
                accessToken: tokenData.access_token,
                refreshToken: tokenData.refresh_token || refreshToken,
                expiresIn: tokenData.expires_in,
                tokenType: tokenData.token_type
            };

        } catch (error) {
            logger.error('Twitter token refresh failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Twitter token refresh failed: ${error.message}`);
        }
    }

    /**
     * Get user profile information
     * @param {string} accessToken - Access token
     * @returns {Object} User profile
     */
    async getUserProfile(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/users/me`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    'user.fields': 'id,name,username,profile_image_url,public_metrics'
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Twitter user profile', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Twitter user profile: ${error.message}`);
        }
    }

    /**
     * Publish tweet
     * @param {string} accessToken - Access token
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishTweet(accessToken, content) {
        try {
            const {
                text,
                imageUrl,
                replyToTweetId = null
            } = content;

            // Step 1: Upload media if provided
            let mediaIds = [];
            if (imageUrl) {
                const uploadResult = await this.uploadMedia(accessToken, imageUrl);
                mediaIds = [uploadResult.mediaId];
            }

            // Step 2: Create tweet
            const tweetData = {
                text: text,
                ...(mediaIds.length > 0 && {
                    media: {
                        media_ids: mediaIds
                    }
                }),
                ...(replyToTweetId && {
                    reply: {
                        in_reply_to_tweet_id: replyToTweetId
                    }
                })
            };

            const response = await axios.post(`${this.apiBase}/tweets`, tweetData, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            });

            const tweetId = response.data.data.id;

            logger.info('Twitter tweet published successfully', {
                tweetId
            });

            return {
                success: true,
                postId: tweetId,
                url: `https://twitter.com/user/status/${tweetId}`
            };

        } catch (error) {
            logger.error('Twitter tweet publication failed', {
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
     * Upload media to Twitter
     * @param {string} accessToken - Access token
     * @param {string} mediaUrl - Media URL
     * @returns {Object} Upload result
     */
    async uploadMedia(accessToken, mediaUrl) {
        try {
            // Step 1: Get media data
            const mediaResponse = await axios.get(mediaUrl, {
                responseType: 'arraybuffer'
            });

            const mediaData = Buffer.from(mediaResponse.data);
            const mediaType = mediaResponse.headers['content-type'] || 'image/jpeg';

            // Step 2: Upload to Twitter
            const formData = new FormData();
            formData.append('media', mediaData, {
                filename: 'media.jpg',
                contentType: mediaType
            });

            const response = await axios.post('https://upload.twitter.com/1.1/media/upload.json', formData, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            const mediaId = response.data.media_id_string;

            return {
                success: true,
                mediaId: mediaId
            };

        } catch (error) {
            logger.error('Twitter media upload failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Twitter media upload failed: ${error.message}`);
        }
    }

    /**
     * Get user tweets
     * @param {string} accessToken - Access token
     * @param {Object} options - Query options
     * @returns {Object} Tweets response
     */
    async getUserTweets(accessToken, options = {}) {
        try {
            const {
                limit = 10,
                startTime = null,
                endTime = null
            } = options;

            const params = {
                'tweet.fields': 'id,text,created_at,public_metrics',
                'max_results': limit
            };

            if (startTime) {
                params.start_time = startTime;
            }

            if (endTime) {
                params.end_time = endTime;
            }

            const response = await axios.get(`${this.apiBase}/users/me/tweets`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Twitter user tweets', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Twitter user tweets: ${error.message}`);
        }
    }

    /**
     * Validate access token
     * @param {string} accessToken - Access token
     * @returns {Object} Validation result
     */
    async validateToken(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/users/me`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    'user.fields': 'id,username'
                }
            });

            return {
                isValid: true,
                userInfo: response.data
            };

        } catch (error) {
            logger.warn('Twitter token validation failed', {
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
            await axios.post(`${this.authBase}/revoke`, {
                token: accessToken,
                client_id: this.clientId
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            logger.info('Twitter token revoked successfully');

            return true;

        } catch (error) {
            logger.error('Twitter token revocation failed', {
                error: error.message,
                code: error.response?.status
            });

            return false;
        }
    }

    /**
     * Get tweet metrics
     * @param {string} accessToken - Access token
     * @param {string} tweetId - Tweet ID
     * @returns {Object} Tweet metrics
     */
    async getTweetMetrics(accessToken, tweetId) {
        try {
            const response = await axios.get(`${this.apiBase}/tweets/${tweetId}`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    'tweet.fields': 'public_metrics'
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Twitter tweet metrics', {
                tweetId,
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Twitter tweet metrics: ${error.message}`);
        }
    }

    /**
     * Get platform limits
     * @returns {Object} Platform limits
     */
    getPlatformLimits() {
        return {
            imageSize: 5 * 1024 * 1024, // 5MB
            videoSize: 512 * 1024 * 1024, // 512MB
            textLength: 280,
            hashtagsLimit: 10,
            mentionsLimit: 10,
            mediaLimit: 4
        };
    }

    /**
     * Format text for Twitter
     * @param {string} text - Original text
     * @returns {string} Formatted text
     */
    formatText(text) {
        const limits = this.getPlatformLimits();
        
        if (text.length <= limits.textLength) {
            return text;
        }

        // Truncate and add ellipsis
        return text.substring(0, limits.textLength - 3) + '...';
    }

    /**
     * Validate content for Twitter
     * @param {Object} content - Content object
     * @returns {Object} Validation result
     */
    validateContent(content) {
        const limits = this.getPlatformLimits();
        const errors = [];

        // Check text length
        if (content.text && content.text.length > limits.textLength) {
            errors.push(`Text exceeds limit (${limits.textLength} characters)`);
        }

        // Check image size
        if (content.imageSize && content.imageSize > limits.imageSize) {
            errors.push(`Image size exceeds limit (${limits.imageSize / 1024 / 1024}MB)`);
        }

        // Check video size
        if (content.videoSize && content.videoSize > limits.videoSize) {
            errors.push(`Video size exceeds limit (${limits.videoSize / 1024 / 1024}MB)`);
        }

        // Check media count
        if (content.mediaCount && content.mediaCount > limits.mediaLimit) {
            errors.push(`Too many media files (max ${limits.mediaLimit})`);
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
     * Get trending topics
     * @param {string} accessToken - Access token
     * @param {string} woeid - Where On Earth ID
     * @returns {Object} Trending topics
     */
    async getTrendingTopics(accessToken, woeid = '1') {
        try {
            const response = await axios.get('https://api.twitter.com/1.1/trends/place.json', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    id: woeid
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get Twitter trending topics', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get Twitter trending topics: ${error.message}`);
        }
    }
}


