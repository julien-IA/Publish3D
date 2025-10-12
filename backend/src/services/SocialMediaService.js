/**
 * Social Media Service for Publish3D
 * Handles social media platform integrations and publishing
 */

import axios from 'axios';
import { logger } from '../utils/logger.js';
import { SocialAccount } from '../models/SocialAccount.js';

export class SocialMediaService {
    constructor() {
        this.platforms = {
            instagram: {
                apiBase: 'https://graph.instagram.com',
                publishEndpoint: '/me/media',
                uploadEndpoint: '/me/media',
                limits: {
                    imageSize: 8 * 1024 * 1024, // 8MB
                    videoSize: 100 * 1024 * 1024, // 100MB
                    captionLength: 2200
                }
            },
            linkedin: {
                apiBase: 'https://api.linkedin.com/v2',
                publishEndpoint: '/ugcPosts',
                uploadEndpoint: '/assets',
                limits: {
                    imageSize: 5 * 1024 * 1024, // 5MB
                    videoSize: 5 * 1024 * 1024, // 5MB
                    captionLength: 3000
                }
            },
            twitter: {
                apiBase: 'https://api.twitter.com/2',
                publishEndpoint: '/tweets',
                uploadEndpoint: '/media/upload',
                limits: {
                    imageSize: 5 * 1024 * 1024, // 5MB
                    videoSize: 512 * 1024 * 1024, // 512MB
                    captionLength: 280
                }
            },
            tiktok: {
                apiBase: 'https://open-api.tiktok.com',
                publishEndpoint: '/share/video/upload',
                uploadEndpoint: '/share/video/upload',
                limits: {
                    imageSize: 10 * 1024 * 1024, // 10MB
                    videoSize: 500 * 1024 * 1024, // 500MB
                    captionLength: 2200
                }
            }
        };
    }

    /**
     * Publish content to a social media platform
     * @param {SocialAccount} socialAccount - Social account to publish to
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishContent(socialAccount, content) {
        try {
            const platform = this.platforms[socialAccount.platform];
            if (!platform) {
                throw new Error(`Unsupported platform: ${socialAccount.platform}`);
            }

            // Validate content against platform limits
            const validation = this.validateContent(content, socialAccount.platform);
            if (!validation.isValid) {
                throw new Error(`Content validation failed: ${validation.errors.join(', ')}`);
            }

            // Platform-specific publishing logic
            let result;
            switch (socialAccount.platform) {
                case 'instagram':
                    result = await this.publishToInstagram(socialAccount, content);
                    break;
                case 'linkedin':
                    result = await this.publishToLinkedIn(socialAccount, content);
                    break;
                case 'twitter':
                    result = await this.publishToTwitter(socialAccount, content);
                    break;
                case 'tiktok':
                    result = await this.publishToTikTok(socialAccount, content);
                    break;
                default:
                    throw new Error(`Publishing not implemented for ${socialAccount.platform}`);
            }

            // Update last used timestamp
            socialAccount.updateLastUsed();

            logger.info('Content published successfully', {
                platform: socialAccount.platform,
                postId: result.postId,
                userId: socialAccount.userId
            });

            return {
                success: true,
                postId: result.postId,
                url: result.url,
                platform: socialAccount.platform,
                publishedAt: new Date().toISOString()
            };

        } catch (error) {
            logger.error('Content publishing failed', {
                platform: socialAccount.platform,
                error: error.message,
                userId: socialAccount.userId
            });

            return {
                success: false,
                error: error.message,
                platform: socialAccount.platform
            };
        }
    }

    /**
     * Publish to Instagram
     * @param {SocialAccount} socialAccount - Instagram account
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishToInstagram(socialAccount, content) {
        const { accessToken } = socialAccount;
        const apiBase = this.platforms.instagram.apiBase;

        // Step 1: Upload media
        const mediaResponse = await axios.post(`${apiBase}/me/media`, {
            image_url: content.fileUrl,
            caption: content.caption,
            access_token: accessToken
        });

        const mediaId = mediaResponse.data.id;

        // Step 2: Publish media
        const publishResponse = await axios.post(`${apiBase}/me/media_publish`, {
            creation_id: mediaId,
            access_token: accessToken
        });

        return {
            postId: publishResponse.data.id,
            url: `https://www.instagram.com/p/${publishResponse.data.id}/`
        };
    }

    /**
     * Publish to LinkedIn
     * @param {SocialAccount} socialAccount - LinkedIn account
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishToLinkedIn(socialAccount, content) {
        const { accessToken } = socialAccount;
        const apiBase = this.platforms.linkedin.apiBase;

        // Step 1: Upload image
        const uploadResponse = await axios.post(`${apiBase}/assets`, {
            registerUploadRequest: {
                recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
                owner: `urn:li:person:${socialAccount.platformUserId}`,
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

        const uploadUrl = uploadResponse.data.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
        const assetId = uploadResponse.data.value.asset;

        // Step 2: Upload file to LinkedIn
        await axios.put(uploadUrl, content.fileBuffer, {
            headers: {
                'Content-Type': content.fileType
            }
        });

        // Step 3: Create post
        const postResponse = await axios.post(`${apiBase}/ugcPosts`, {
            author: `urn:li:person:${socialAccount.platformUserId}`,
            lifecycleState: 'PUBLISHED',
            specificContent: {
                'com.linkedin.ugc.ShareContent': {
                    shareCommentary: {
                        text: content.caption
                    },
                    shareMediaCategory: 'IMAGE',
                    media: [{
                        status: 'READY',
                        description: {
                            text: content.description || ''
                        },
                        media: assetId
                    }]
                }
            },
            visibility: {
                'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
            }
        }, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        return {
            postId: postResponse.data.id,
            url: `https://www.linkedin.com/feed/update/${postResponse.data.id}/`
        };
    }

    /**
     * Publish to Twitter
     * @param {SocialAccount} socialAccount - Twitter account
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishToTwitter(socialAccount, content) {
        const { accessToken } = socialAccount;
        const apiBase = this.platforms.twitter.apiBase;

        // Step 1: Upload media
        const uploadResponse = await axios.post(`${apiBase}/media/upload`, {
            media: content.fileBuffer.toString('base64'),
            media_category: content.isVideo ? 'tweet_video' : 'tweet_image'
        }, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        const mediaId = uploadResponse.data.media_id_string;

        // Step 2: Create tweet
        const tweetResponse = await axios.post(`${apiBase}/tweets`, {
            text: content.caption,
            media: {
                media_ids: [mediaId]
            }
        }, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });

        return {
            postId: tweetResponse.data.data.id,
            url: `https://twitter.com/user/status/${tweetResponse.data.data.id}`
        };
    }

    /**
     * Publish to TikTok
     * @param {SocialAccount} socialAccount - TikTok account
     * @param {Object} content - Content to publish
     * @returns {Object} Publication result
     */
    async publishToTikTok(socialAccount, content) {
        const { accessToken } = socialAccount;
        const apiBase = this.platforms.tiktok.apiBase;

        // TikTok requires a different approach - typically through their Business API
        // This is a simplified implementation
        const response = await axios.post(`${apiBase}/share/video/upload`, {
            video_url: content.fileUrl,
            description: content.caption,
            access_token: accessToken
        });

        return {
            postId: response.data.data.video_id,
            url: `https://www.tiktok.com/@user/video/${response.data.data.video_id}`
        };
    }

    /**
     * Validate content against platform limits
     * @param {Object} content - Content to validate
     * @param {string} platform - Platform name
     * @returns {Object} Validation result
     */
    validateContent(content, platform) {
        const platformLimits = this.platforms[platform]?.limits;
        if (!platformLimits) {
            return {
                isValid: false,
                errors: ['Unsupported platform']
            };
        }

        const errors = [];

        // Check file size
        if (content.fileSize > platformLimits.imageSize && !content.isVideo) {
            errors.push(`Image size exceeds limit (${platformLimits.imageSize / 1024 / 1024}MB)`);
        }

        if (content.isVideo && content.fileSize > platformLimits.videoSize) {
            errors.push(`Video size exceeds limit (${platformLimits.videoSize / 1024 / 1024}MB)`);
        }

        // Check caption length
        if (content.caption && content.caption.length > platformLimits.captionLength) {
            errors.push(`Caption exceeds limit (${platformLimits.captionLength} characters)`);
        }

        // Check required fields
        if (!content.fileUrl && !content.fileBuffer) {
            errors.push('File URL or buffer is required');
        }

        if (!content.caption) {
            errors.push('Caption is required');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Get platform information
     * @param {string} platform - Platform name
     * @returns {Object} Platform information
     */
    getPlatformInfo(platform) {
        const platformData = this.platforms[platform];
        if (!platformData) {
            return null;
        }

        return {
            name: platform,
            displayName: this.getPlatformDisplayName(platform),
            limits: platformData.limits,
            apiBase: platformData.apiBase
        };
    }

    /**
     * Get platform display name
     * @param {string} platform - Platform name
     * @returns {string} Display name
     */
    getPlatformDisplayName(platform) {
        const displayNames = {
            instagram: 'Instagram',
            linkedin: 'LinkedIn',
            twitter: 'Twitter',
            tiktok: 'TikTok'
        };
        return displayNames[platform] || platform;
    }

    /**
     * Get supported platforms
     * @returns {Array} Supported platforms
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

    /**
     * Get platform limits
     * @param {string} platform - Platform name
     * @returns {Object} Platform limits
     */
    getPlatformLimits(platform) {
        return this.platforms[platform]?.limits || null;
    }

    /**
     * Format caption for platform
     * @param {string} caption - Original caption
     * @param {string} platform - Platform name
     * @returns {string} Formatted caption
     */
    formatCaptionForPlatform(caption, platform) {
        const limits = this.getPlatformLimits(platform);
        if (!limits) {
            return caption;
        }

        if (caption.length <= limits.captionLength) {
            return caption;
        }

        // Truncate and add ellipsis
        return caption.substring(0, limits.captionLength - 3) + '...';
    }

    /**
     * Test platform connection
     * @param {SocialAccount} socialAccount - Social account to test
     * @returns {Object} Test result
     */
    async testConnection(socialAccount) {
        try {
            const platform = this.platforms[socialAccount.platform];
            if (!platform) {
                throw new Error(`Unsupported platform: ${socialAccount.platform}`);
            }

            // Test API connection
            const testUrl = `${platform.apiBase}/me`;
            const response = await axios.get(testUrl, {
                headers: {
                    'Authorization': `Bearer ${socialAccount.accessToken}`
                }
            });

            return {
                success: true,
                platform: socialAccount.platform,
                userInfo: response.data
            };

        } catch (error) {
            logger.error('Platform connection test failed', {
                platform: socialAccount.platform,
                error: error.message
            });

            return {
                success: false,
                platform: socialAccount.platform,
                error: error.message
            };
        }
    }
}


