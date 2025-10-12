/**
 * LinkedIn Service for Publish3D
 * Handles LinkedIn-specific OAuth and API operations
 */

import axios from 'axios';
import { logger } from '../utils/logger.js';

export class LinkedInService {
    constructor() {
        this.clientId = process.env.LINKEDIN_CLIENT_ID;
        this.clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
        this.redirectUri = process.env.LINKEDIN_REDIRECT_URI;
        this.apiBase = 'https://api.linkedin.com/v2';
        this.authBase = 'https://www.linkedin.com/oauth/v2';
    }

    /**
     * Generate LinkedIn OAuth authorization URL
     * @param {string} state - State parameter for security
     * @returns {string} Authorization URL
     */
    generateAuthUrl(state) {
        const params = new URLSearchParams({
            response_type: 'code',
            client_id: this.clientId,
            redirect_uri: this.redirectUri,
            state: state,
            scope: 'r_liteprofile,r_emailaddress,w_member_social'
        });

        return `${this.authBase}/authorization?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     * @param {string} code - Authorization code
     * @param {string} state - State parameter
     * @returns {Object} Token response
     */
    async exchangeCodeForToken(code, state) {
        try {
            const response = await axios.post(`${this.authBase}/accessToken`, {
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: this.redirectUri,
                client_id: this.clientId,
                client_secret: this.clientSecret
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const tokenData = response.data;

            logger.info('LinkedIn token exchange successful', {
                state,
                expiresIn: tokenData.expires_in
            });

            return {
                accessToken: tokenData.access_token,
                expiresIn: tokenData.expires_in,
                tokenType: tokenData.token_type
            };

        } catch (error) {
            logger.error('LinkedIn token exchange failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`LinkedIn token exchange failed: ${error.message}`);
        }
    }

    /**
     * Refresh access token
     * @param {string} refreshToken - Refresh token
     * @returns {Object} New token response
     */
    async refreshToken(refreshToken) {
        try {
            const response = await axios.post(`${this.authBase}/accessToken`, {
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
                client_id: this.clientId,
                client_secret: this.clientSecret
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });

            const tokenData = response.data;

            logger.info('LinkedIn token refresh successful');

            return {
                accessToken: tokenData.access_token,
                refreshToken: tokenData.refresh_token || refreshToken,
                expiresIn: tokenData.expires_in,
                tokenType: tokenData.token_type
            };

        } catch (error) {
            logger.error('LinkedIn token refresh failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`LinkedIn token refresh failed: ${error.message}`);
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
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    projection: '(id,firstName,lastName,profilePicture(displayImage~:playableStreams))'
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get LinkedIn user profile', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get LinkedIn user profile: ${error.message}`);
        }
    }

    /**
     * Get user email
     * @param {string} accessToken - Access token
     * @returns {Object} User email
     */
    async getUserEmail(accessToken) {
        try {
            const response = await axios.get(`${this.apiBase}/emailAddress`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    q: 'members',
                    projection: '(elements*(handle~))'
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get LinkedIn user email', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get LinkedIn user email: ${error.message}`);
        }
    }

    /**
     * Publish content to LinkedIn
     * @param {string} accessToken - Access token
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishContent(accessToken, content) {
        try {
            const {
                text,
                imageUrl,
                visibility = 'PUBLIC'
            } = content;

            // Step 1: Upload image if provided
            let assetId = null;
            if (imageUrl) {
                const uploadResult = await this.uploadImage(accessToken, imageUrl);
                assetId = uploadResult.assetId;
            }

            // Step 2: Create UGC post
            const postData = {
                author: `urn:li:person:${await this.getUserId(accessToken)}`,
                lifecycleState: 'PUBLISHED',
                specificContent: {
                    'com.linkedin.ugc.ShareContent': {
                        shareCommentary: {
                            text: text
                        },
                        shareMediaCategory: imageUrl ? 'IMAGE' : 'NONE',
                        ...(assetId && {
                            media: [{
                                status: 'READY',
                                description: {
                                    text: text
                                },
                                media: assetId
                            }]
                        })
                    }
                },
                visibility: {
                    'com.linkedin.ugc.MemberNetworkVisibility': visibility
                }
            };

            const response = await axios.post(`${this.apiBase}/ugcPosts`, postData, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            });

            const postId = response.data.id;

            logger.info('LinkedIn content published successfully', {
                postId
            });

            return {
                success: true,
                postId: postId,
                url: `https://www.linkedin.com/feed/update/${postId}/`
            };

        } catch (error) {
            logger.error('LinkedIn content publication failed', {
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
     * Upload image to LinkedIn
     * @param {string} accessToken - Access token
     * @param {string} imageUrl - Image URL
     * @returns {Object} Upload result
     */
    async uploadImage(accessToken, imageUrl) {
        try {
            const userId = await this.getUserId(accessToken);

            // Step 1: Register upload
            const registerResponse = await axios.post(`${this.apiBase}/assets`, {
                registerUploadRequest: {
                    recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
                    owner: `urn:li:person:${userId}`,
                    serviceRelationships: [{
                        relationshipType: 'OWNER',
                        identifier: 'urn:li:userGeneratedContent'
                    }]
                }
            }, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                }
            });

            const assetId = registerResponse.data.value.asset;
            const uploadUrl = registerResponse.data.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;

            // Step 2: Upload image
            const imageResponse = await axios.get(imageUrl);
            await axios.put(uploadUrl, imageResponse.data, {
                headers: {
                    'Content-Type': 'image/jpeg'
                }
            });

            return {
                success: true,
                assetId: assetId
            };

        } catch (error) {
            logger.error('LinkedIn image upload failed', {
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`LinkedIn image upload failed: ${error.message}`);
        }
    }

    /**
     * Get user ID from access token
     * @param {string} accessToken - Access token
     * @returns {string} User ID
     */
    async getUserId(accessToken) {
        try {
            const profile = await this.getUserProfile(accessToken);
            return profile.id;
        } catch (error) {
            throw new Error(`Failed to get LinkedIn user ID: ${error.message}`);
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
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                params: {
                    projection: '(id)'
                }
            });

            return {
                isValid: true,
                userInfo: response.data
            };

        } catch (error) {
            logger.warn('LinkedIn token validation failed', {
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
                client_id: this.clientId,
                client_secret: this.clientSecret,
                token: accessToken
            });

            logger.info('LinkedIn token revoked successfully');

            return true;

        } catch (error) {
            logger.error('LinkedIn token revocation failed', {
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
            imageSize: 5 * 1024 * 1024, // 5MB
            videoSize: 5 * 1024 * 1024, // 5MB
            textLength: 3000,
            hashtagsLimit: 5,
            mentionsLimit: 10
        };
    }

    /**
     * Format text for LinkedIn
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
     * Validate content for LinkedIn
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

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Get post insights
     * @param {string} accessToken - Access token
     * @param {string} postId - Post ID
     * @returns {Object} Post insights
     */
    async getPostInsights(accessToken, postId) {
        try {
            const response = await axios.get(`${this.apiBase}/socialActions/${postId}`, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            return response.data;

        } catch (error) {
            logger.error('Failed to get LinkedIn post insights', {
                postId,
                error: error.message,
                code: error.response?.status
            });
            throw new Error(`Failed to get LinkedIn post insights: ${error.message}`);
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
            return error.response?.status === 401;
        }
    }
}


