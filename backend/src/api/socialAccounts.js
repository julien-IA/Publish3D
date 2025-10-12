/**
 * Social Accounts API endpoints for Publish3D
 * Handles social media account management
 */

import express from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { OAuthService } from '../services/OAuthService.js';
import { InstagramService } from '../services/InstagramService.js';
import { LinkedInService } from '../services/LinkedInService.js';
import { TwitterService } from '../services/TwitterService.js';
import { TikTokService } from '../services/TikTokService.js';
import { SocialAccount } from '../models/SocialAccount.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

// Initialize services
const oauthService = new OAuthService();
const instagramService = new InstagramService();
const linkedinService = new LinkedInService();
const twitterService = new TwitterService();
const tiktokService = new TikTokService();

// In-memory storage for demo (replace with database in production)
const socialAccounts = new Map();

/**
 * GET /social-accounts
 * Get user's connected social accounts
 */
router.get('/', asyncHandler(async (req, res) => {
    const userId = req.user.id;
    
    const userAccounts = Array.from(socialAccounts.values())
        .filter(account => account.userId === userId)
        .map(account => ({
            id: account.id,
            platform: account.platform,
            platformUserId: account.platformUserId,
            isActive: account.isActive,
            connectedAt: account.connectedAt,
            lastUsedAt: account.lastUsedAt,
            status: account.getStatus()
        }));

    res.json({
        accounts: userAccounts
    });
}));

/**
 * POST /social-accounts/connect
 * Connect a new social account
 */
router.post('/connect', asyncHandler(async (req, res) => {
    const { platform, authCode } = req.body;
    const userId = req.user.id;

    if (!platform || !authCode) {
        return res.status(400).json({
            error: {
                code: 'MISSING_PARAMETERS',
                message: 'Platform and auth code are required'
            }
        });
    }

    if (!oauthService.isPlatformSupported(platform)) {
        return res.status(400).json({
            error: {
                code: 'UNSUPPORTED_PLATFORM',
                message: 'Unsupported platform'
            }
        });
    }

    try {
        // Exchange code for token
        let tokenData;
        switch (platform) {
            case 'instagram':
                tokenData = await instagramService.exchangeCodeForToken(authCode, userId);
                break;
            case 'linkedin':
                tokenData = await linkedinService.exchangeCodeForToken(authCode, userId);
                break;
            case 'twitter':
                tokenData = await twitterService.exchangeCodeForToken(authCode, userId);
                break;
            case 'tiktok':
                tokenData = await tiktokService.exchangeCodeForToken(authCode, userId);
                break;
            default:
                throw new Error('Unsupported platform');
        }

        // Get user profile
        let userProfile;
        switch (platform) {
            case 'instagram':
                userProfile = await instagramService.getUserProfile(tokenData.accessToken);
                break;
            case 'linkedin':
                userProfile = await linkedinService.getUserProfile(tokenData.accessToken);
                break;
            case 'twitter':
                userProfile = await twitterService.getUserProfile(tokenData.accessToken);
                break;
            case 'tiktok':
                userProfile = await tiktokService.getUserProfile(tokenData.accessToken);
                break;
        }

        // Create social account
        const socialAccount = new SocialAccount({
            id: `sa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: userId,
            platform: platform,
            platformUserId: userProfile.id || userProfile.open_id,
            accessToken: tokenData.accessToken,
            refreshToken: tokenData.refreshToken,
            tokenExpiresAt: tokenData.expiresIn ? new Date(Date.now() + tokenData.expiresIn * 1000) : null,
            isActive: true,
            connectedAt: new Date(),
            lastUsedAt: new Date()
        });

        // Validate account
        const validation = socialAccount.validate();
        if (!validation.isValid) {
            return res.status(400).json({
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Account validation failed',
                    details: validation.errors
                }
            });
        }

        // Store account
        socialAccounts.set(socialAccount.id, socialAccount);

        logger.info('Social account connected successfully', {
            userId,
            platform,
            accountId: socialAccount.id
        });

        res.status(201).json({
            account: {
                id: socialAccount.id,
                platform: socialAccount.platform,
                platformUserId: socialAccount.platformUserId,
                isActive: socialAccount.isActive,
                connectedAt: socialAccount.connectedAt
            }
        });

    } catch (error) {
        logger.error('Social account connection failed', {
            userId,
            platform,
            error: error.message
        });

        res.status(400).json({
            error: {
                code: 'CONNECTION_FAILED',
                message: error.message
            }
        });
    }
}));

/**
 * DELETE /social-accounts/:accountId
 * Disconnect a social account
 */
router.delete('/:accountId', asyncHandler(async (req, res) => {
    const { accountId } = req.params;
    const userId = req.user.id;

    const account = socialAccounts.get(accountId);
    if (!account || account.userId !== userId) {
        return res.status(404).json({
            error: {
                code: 'ACCOUNT_NOT_FOUND',
                message: 'Social account not found'
            }
        });
    }

    try {
        // Revoke token on platform
        switch (account.platform) {
            case 'instagram':
                await instagramService.revokeToken(account.accessToken);
                break;
            case 'linkedin':
                await linkedinService.revokeToken(account.accessToken);
                break;
            case 'twitter':
                await twitterService.revokeToken(account.accessToken);
                break;
            case 'tiktok':
                await tiktokService.revokeToken(account.accessToken);
                break;
        }

        // Remove account
        socialAccounts.delete(accountId);

        logger.info('Social account disconnected successfully', {
            userId,
            platform: account.platform,
            accountId
        });

        res.status(204).send();

    } catch (error) {
        logger.error('Social account disconnection failed', {
            userId,
            platform: account.platform,
            accountId,
            error: error.message
        });

        // Still remove the account even if revocation fails
        socialAccounts.delete(accountId);

        res.status(204).send();
    }
}));

/**
 * GET /social-accounts/:accountId/status
 * Get social account status
 */
router.get('/:accountId/status', asyncHandler(async (req, res) => {
    const { accountId } = req.params;
    const userId = req.user.id;

    const account = socialAccounts.get(accountId);
    if (!account || account.userId !== userId) {
        return res.status(404).json({
            error: {
                code: 'ACCOUNT_NOT_FOUND',
                message: 'Social account not found'
            }
        });
    }

    try {
        // Test connection
        let connectionTest;
        switch (account.platform) {
            case 'instagram':
                connectionTest = await instagramService.validateToken(account.accessToken);
                break;
            case 'linkedin':
                connectionTest = await linkedinService.validateToken(account.accessToken);
                break;
            case 'twitter':
                connectionTest = await twitterService.validateToken(account.accessToken);
                break;
            case 'tiktok':
                connectionTest = await tiktokService.validateToken(account.accessToken);
                break;
        }

        res.json({
            account: {
                id: account.id,
                platform: account.platform,
                status: account.getStatus(),
                isActive: account.isActive,
                isTokenExpired: account.isTokenExpired(),
                connectionValid: connectionTest.isValid,
                lastUsedAt: account.lastUsedAt,
                connectedAt: account.connectedAt
            }
        });

    } catch (error) {
        logger.error('Failed to get social account status', {
            userId,
            accountId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'STATUS_CHECK_FAILED',
                message: 'Failed to check account status'
            }
        });
    }
}));

/**
 * POST /social-accounts/:accountId/refresh
 * Refresh social account token
 */
router.post('/:accountId/refresh', asyncHandler(async (req, res) => {
    const { accountId } = req.params;
    const userId = req.user.id;

    const account = socialAccounts.get(accountId);
    if (!account || account.userId !== userId) {
        return res.status(404).json({
            error: {
                code: 'ACCOUNT_NOT_FOUND',
                message: 'Social account not found'
            }
        });
    }

    if (!account.refreshToken) {
        return res.status(400).json({
            error: {
                code: 'NO_REFRESH_TOKEN',
                message: 'No refresh token available'
            }
        });
    }

    try {
        // Refresh token
        let newTokenData;
        switch (account.platform) {
            case 'instagram':
                newTokenData = await instagramService.refreshToken(account.accessToken);
                break;
            case 'linkedin':
                newTokenData = await linkedinService.refreshToken(account.refreshToken);
                break;
            case 'twitter':
                newTokenData = await twitterService.refreshToken(account.refreshToken);
                break;
            case 'tiktok':
                newTokenData = await tiktokService.refreshToken(account.refreshToken);
                break;
        }

        // Update account
        account.accessToken = newTokenData.accessToken;
        account.refreshToken = newTokenData.refreshToken || account.refreshToken;
        account.tokenExpiresAt = newTokenData.expiresIn ? new Date(Date.now() + newTokenData.expiresIn * 1000) : null;
        account.lastUsedAt = new Date();

        // Store updated account
        socialAccounts.set(account.id, account);

        logger.info('Social account token refreshed successfully', {
            userId,
            platform: account.platform,
            accountId
        });

        res.json({
            account: {
                id: account.id,
                platform: account.platform,
                status: account.getStatus(),
                isActive: account.isActive,
                tokenExpiresAt: account.tokenExpiresAt
            }
        });

    } catch (error) {
        logger.error('Social account token refresh failed', {
            userId,
            platform: account.platform,
            accountId,
            error: error.message
        });

        res.status(400).json({
            error: {
                code: 'TOKEN_REFRESH_FAILED',
                message: error.message
            }
        });
    }
}));

/**
 * GET /social-accounts/platforms
 * Get supported platforms
 */
router.get('/platforms', asyncHandler(async (req, res) => {
    const platforms = oauthService.getSupportedPlatforms().map(platform => ({
        name: platform,
        displayName: oauthService.getPlatformDisplayName(platform),
        limits: oauthService.getPlatformLimits(platform)
    }));

    res.json({
        platforms
    });
}));

/**
 * GET /social-accounts/:accountId/auth-url
 * Get OAuth authorization URL for platform
 */
router.get('/:accountId/auth-url', asyncHandler(async (req, res) => {
    const { accountId } = req.params;
    const userId = req.user.id;

    const account = socialAccounts.get(accountId);
    if (!account || account.userId !== userId) {
        return res.status(404).json({
            error: {
                code: 'ACCOUNT_NOT_FOUND',
                message: 'Social account not found'
            }
        });
    }

    try {
        const state = oauthService.generateState(userId);
        const authUrl = oauthService.generateAuthUrl(account.platform, state);

        res.json({
            authUrl,
            state
        });

    } catch (error) {
        logger.error('Failed to generate auth URL', {
            userId,
            accountId,
            error: error.message
        });

        res.status(500).json({
            error: {
                code: 'AUTH_URL_GENERATION_FAILED',
                message: 'Failed to generate authorization URL'
            }
        });
    }
}));

export default router;


