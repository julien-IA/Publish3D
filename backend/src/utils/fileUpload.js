/**
 * File upload and processing utilities for Publish3D
 * Handles image/video uploads with validation and processing
 */

import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { logger } from './logger.js';

class FileUploadService {
    constructor() {
        this.allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        this.allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
        this.maxImageSize = 10 * 1024 * 1024; // 10MB
        this.maxVideoSize = 100 * 1024 * 1024; // 100MB
        this.uploadDir = process.env.UPLOAD_DIR || './uploads';
        this.ensureUploadDirectory();
    }

    /**
     * Ensure upload directory exists
     */
    ensureUploadDirectory() {
        if (!fs.existsSync(this.uploadDir)) {
            fs.mkdirSync(this.uploadDir, { recursive: true });
        }
    }

    /**
     * Configure multer storage
     * @returns {Object} Multer storage configuration
     */
    getStorageConfig() {
        return multer.diskStorage({
            destination: (req, file, cb) => {
                const subDir = this.getFileSubDirectory(file.mimetype);
                const fullPath = path.join(this.uploadDir, subDir);
                
                if (!fs.existsSync(fullPath)) {
                    fs.mkdirSync(fullPath, { recursive: true });
                }
                
                cb(null, fullPath);
            },
            filename: (req, file, cb) => {
                const uniqueName = `${uuidv4()}_${Date.now()}${path.extname(file.originalname)}`;
                cb(null, uniqueName);
            }
        });
    }

    /**
     * Get subdirectory based on file type
     * @param {string} mimetype - File MIME type
     * @returns {string} Subdirectory path
     */
    getFileSubDirectory(mimetype) {
        if (this.allowedImageTypes.includes(mimetype)) {
            return 'images';
        } else if (this.allowedVideoTypes.includes(mimetype)) {
            return 'videos';
        } else {
            return 'others';
        }
    }

    /**
     * File filter function
     * @param {Object} req - Express request object
     * @param {Object} file - Multer file object
     * @param {Function} cb - Callback function
     */
    fileFilter(req, file, cb) {
        const isValidType = this.allowedImageTypes.includes(file.mimetype) || 
                          this.allowedVideoTypes.includes(file.mimetype);

        if (isValidType) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only images and videos are allowed.'), false);
        }
    }

    /**
     * Get multer configuration
     * @returns {Object} Multer configuration
     */
    getMulterConfig() {
        return {
            storage: this.getStorageConfig(),
            fileFilter: this.fileFilter,
            limits: {
                fileSize: this.maxVideoSize, // Use video size as max limit
                files: 5 // Maximum 5 files per request
            }
        };
    }

    /**
     * Process uploaded image
     * @param {string} filePath - Path to uploaded file
     * @param {Object} options - Processing options
     * @returns {Object} Processing result
     */
    async processImage(filePath, options = {}) {
        try {
            const {
                width = 1920,
                height = 1080,
                quality = 85,
                format = 'jpeg'
            } = options;

            const processedPath = filePath.replace(path.extname(filePath), `_processed.${format}`);
            
            await sharp(filePath)
                .resize(width, height, { 
                    fit: 'inside',
                    withoutEnlargement: true 
                })
                .jpeg({ quality })
                .toFile(processedPath);

            // Get file info
            const stats = await sharp(processedPath).metadata();
            const fileStats = fs.statSync(processedPath);

            logger.info('Image processed successfully', {
                originalPath: filePath,
                processedPath,
                size: fileStats.size,
                dimensions: `${stats.width}x${stats.height}`
            });

            return {
                success: true,
                processedPath,
                originalPath: filePath,
                size: fileStats.size,
                dimensions: {
                    width: stats.width,
                    height: stats.height
                },
                format: stats.format
            };

        } catch (error) {
            logger.error('Image processing failed', {
                filePath,
                error: error.message
            });

            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Generate thumbnail for image
     * @param {string} filePath - Path to image file
     * @param {Object} options - Thumbnail options
     * @returns {Object} Thumbnail result
     */
    async generateThumbnail(filePath, options = {}) {
        try {
            const {
                width = 300,
                height = 300,
                quality = 80
            } = options;

            const thumbnailPath = filePath.replace(path.extname(filePath), '_thumb.jpg');
            
            await sharp(filePath)
                .resize(width, height, { 
                    fit: 'cover',
                    position: 'center'
                })
                .jpeg({ quality })
                .toFile(thumbnailPath);

            const fileStats = fs.statSync(thumbnailPath);

            logger.info('Thumbnail generated successfully', {
                originalPath: filePath,
                thumbnailPath,
                size: fileStats.size
            });

            return {
                success: true,
                thumbnailPath,
                size: fileStats.size
            };

        } catch (error) {
            logger.error('Thumbnail generation failed', {
                filePath,
                error: error.message
            });

            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Validate file size
     * @param {Object} file - File object
     * @returns {Object} Validation result
     */
    validateFileSize(file) {
        const isImage = this.allowedImageTypes.includes(file.mimetype);
        const isVideo = this.allowedVideoTypes.includes(file.mimetype);
        const maxSize = isImage ? this.maxImageSize : this.maxVideoSize;

        if (file.size > maxSize) {
            return {
                isValid: false,
                error: `File size exceeds limit. Maximum size: ${this.formatFileSize(maxSize)}`
            };
        }

        return { isValid: true };
    }

    /**
     * Format file size for display
     * @param {number} bytes - File size in bytes
     * @returns {string} Formatted file size
     */
    formatFileSize(bytes) {
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 Bytes';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    /**
     * Get file information
     * @param {string} filePath - Path to file
     * @returns {Object} File information
     */
    async getFileInfo(filePath) {
        try {
            const stats = fs.statSync(filePath);
            const ext = path.extname(filePath).toLowerCase();
            
            let metadata = {};
            if (this.allowedImageTypes.some(type => type.includes(ext.replace('.', '')))) {
                metadata = await sharp(filePath).metadata();
            }

            return {
                path: filePath,
                size: stats.size,
                created: stats.birthtime,
                modified: stats.mtime,
                extension: ext,
                metadata
            };

        } catch (error) {
            logger.error('Failed to get file info', {
                filePath,
                error: error.message
            });

            return null;
        }
    }

    /**
     * Delete file
     * @param {string} filePath - Path to file
     * @returns {boolean} Success status
     */
    deleteFile(filePath) {
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                logger.info('File deleted successfully', { filePath });
                return true;
            }
            return false;
        } catch (error) {
            logger.error('Failed to delete file', {
                filePath,
                error: error.message
            });
            return false;
        }
    }

    /**
     * Clean up old files
     * @param {number} maxAge - Maximum age in milliseconds
     * @returns {number} Number of files deleted
     */
    cleanupOldFiles(maxAge = 24 * 60 * 60 * 1000) { // 24 hours default
        let deletedCount = 0;
        const now = Date.now();

        try {
            const walkDir = (dir) => {
                const files = fs.readdirSync(dir);
                
                files.forEach(file => {
                    const filePath = path.join(dir, file);
                    const stats = fs.statSync(filePath);
                    
                    if (stats.isDirectory()) {
                        walkDir(filePath);
                    } else if (now - stats.mtime.getTime() > maxAge) {
                        this.deleteFile(filePath);
                        deletedCount++;
                    }
                });
            };

            walkDir(this.uploadDir);

            logger.info('Cleanup completed', {
                deletedCount,
                maxAge: this.formatFileSize(maxAge)
            });

        } catch (error) {
            logger.error('Cleanup failed', {
                error: error.message
            });
        }

        return deletedCount;
    }

    /**
     * Get upload statistics
     * @returns {Object} Upload statistics
     */
    getUploadStats() {
        try {
            let totalFiles = 0;
            let totalSize = 0;
            let imageCount = 0;
            let videoCount = 0;

            const walkDir = (dir) => {
                const files = fs.readdirSync(dir);
                
                files.forEach(file => {
                    const filePath = path.join(dir, file);
                    const stats = fs.statSync(filePath);
                    
                    if (stats.isDirectory()) {
                        walkDir(filePath);
                    } else {
                        totalFiles++;
                        totalSize += stats.size;
                        
                        const ext = path.extname(file).toLowerCase();
                        if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
                            imageCount++;
                        } else if (['.mp4', '.webm', '.mov'].includes(ext)) {
                            videoCount++;
                        }
                    }
                });
            };

            walkDir(this.uploadDir);

            return {
                totalFiles,
                totalSize,
                imageCount,
                videoCount,
                formattedSize: this.formatFileSize(totalSize)
            };

        } catch (error) {
            logger.error('Failed to get upload stats', {
                error: error.message
            });

            return {
                totalFiles: 0,
                totalSize: 0,
                imageCount: 0,
                videoCount: 0,
                formattedSize: '0 Bytes'
            };
        }
    }
}

export const fileUploadService = new FileUploadService();


