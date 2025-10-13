/**
 * QR Code Service for CV Sharing
 * Generates QR codes for CV sharing functionality
 */

export class QRCodeService {
    constructor() {
        this.canvas = null;
        this.ctx = null;
    }

    /**
     * Generate QR code data URL
     * @param {string} text - Text to encode
     * @param {Object} options - QR code options
     * @returns {Promise<string>} Data URL
     */
    async generateQRCode(text, options = {}) {
        const {
            size = 200,
            margin = 20,
            color = '#000000',
            backgroundColor = '#ffffff',
            errorCorrectionLevel = 'M'
        } = options;

        try {
            // Create canvas
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Set canvas size
            canvas.width = size;
            canvas.height = size;

            // Fill background
            ctx.fillStyle = backgroundColor;
            ctx.fillRect(0, 0, size, size);

            // Generate QR code pattern (simplified version)
            const qrData = this._generateQRPattern(text, size - margin * 2);
            
            // Draw QR code
            ctx.fillStyle = color;
            this._drawQRPattern(ctx, qrData, margin, margin, size - margin * 2);

            return canvas.toDataURL('image/png');
        } catch (error) {
            console.error('Failed to generate QR code:', error);
            throw error;
        }
    }

    /**
     * Generate QR code for CV sharing
     * @param {string} shareUrl - Share URL
     * @param {Object} options - QR code options
     * @returns {Promise<string>} Data URL
     */
    async generateCVQRCode(shareUrl, options = {}) {
        const defaultOptions = {
            size: 200,
            margin: 20,
            color: '#2c3e50',
            backgroundColor: '#ffffff',
            errorCorrectionLevel: 'M'
        };

        return this.generateQRCode(shareUrl, { ...defaultOptions, ...options });
    }

    /**
     * Generate QR code with logo
     * @param {string} text - Text to encode
     * @param {string} logoUrl - Logo URL
     * @param {Object} options - QR code options
     * @returns {Promise<string>} Data URL
     */
    async generateQRCodeWithLogo(text, logoUrl, options = {}) {
        try {
            // Generate base QR code
            const qrDataUrl = await this.generateQRCode(text, options);
            
            // Load logo
            const logo = await this._loadImage(logoUrl);
            
            // Create composite canvas
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = options.size || 200;
            canvas.height = options.size || 200;

            // Draw QR code
            const qrImage = await this._loadImage(qrDataUrl);
            ctx.drawImage(qrImage, 0, 0);

            // Draw logo in center
            const logoSize = Math.min(canvas.width, canvas.height) * 0.2;
            const logoX = (canvas.width - logoSize) / 2;
            const logoY = (canvas.height - logoSize) / 2;
            
            // Draw white background for logo
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
            
            // Draw logo
            ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);

            return canvas.toDataURL('image/png');
        } catch (error) {
            console.error('Failed to generate QR code with logo:', error);
            throw error;
        }
    }

    /**
     * Download QR code as file
     * @param {string} dataUrl - QR code data URL
     * @param {string} filename - Filename
     */
    downloadQRCode(dataUrl, filename = 'qr-code.png') {
        try {
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Failed to download QR code:', error);
            throw error;
        }
    }

    /**
     * Generate QR code for different platforms
     * @param {string} shareUrl - Share URL
     * @param {string} platform - Platform (whatsapp, telegram, etc.)
     * @returns {Promise<string>} Data URL
     */
    async generatePlatformQRCode(shareUrl, platform) {
        const platformConfigs = {
            whatsapp: {
                color: '#25D366',
                backgroundColor: '#ffffff',
                size: 200
            },
            telegram: {
                color: '#0088cc',
                backgroundColor: '#ffffff',
                size: 200
            },
            email: {
                color: '#ea4335',
                backgroundColor: '#ffffff',
                size: 200
            },
            default: {
                color: '#2c3e50',
                backgroundColor: '#ffffff',
                size: 200
            }
        };

        const config = platformConfigs[platform] || platformConfigs.default;
        return this.generateCVQRCode(shareUrl, config);
    }

    /**
     * Generate QR code with custom styling
     * @param {string} text - Text to encode
     * @param {Object} styling - Custom styling options
     * @returns {Promise<string>} Data URL
     */
    async generateStyledQRCode(text, styling = {}) {
        const {
            size = 200,
            margin = 20,
            color = '#000000',
            backgroundColor = '#ffffff',
            cornerRadius = 0,
            borderWidth = 0,
            borderColor = '#000000'
        } = styling;

        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            canvas.width = size;
            canvas.height = size;

            // Draw border if specified
            if (borderWidth > 0) {
                ctx.fillStyle = borderColor;
                ctx.fillRect(0, 0, size, size);
            }

            // Fill background
            ctx.fillStyle = backgroundColor;
            if (cornerRadius > 0) {
                this._drawRoundedRect(ctx, borderWidth, borderWidth, size - borderWidth * 2, size - borderWidth * 2, cornerRadius);
                ctx.fill();
            } else {
                ctx.fillRect(borderWidth, borderWidth, size - borderWidth * 2, size - borderWidth * 2);
            }

            // Generate QR code pattern
            const qrData = this._generateQRPattern(text, size - margin * 2 - borderWidth * 2);
            
            // Draw QR code
            ctx.fillStyle = color;
            this._drawQRPattern(ctx, qrData, margin + borderWidth, margin + borderWidth, size - margin * 2 - borderWidth * 2);

            return canvas.toDataURL('image/png');
        } catch (error) {
            console.error('Failed to generate styled QR code:', error);
            throw error;
        }
    }

    /**
     * Validate QR code data
     * @param {string} text - Text to validate
     * @returns {Object} Validation result
     */
    validateQRCodeData(text) {
        const errors = [];

        if (!text || text.trim().length === 0) {
            errors.push('Text is required');
        }

        if (text.length > 2953) {
            errors.push('Text is too long for QR code');
        }

        // Check for invalid characters
        const invalidChars = /[^\x00-\x7F]/;
        if (invalidChars.test(text)) {
            errors.push('Text contains invalid characters');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Get QR code information
     * @param {string} text - Text to analyze
     * @returns {Object} QR code information
     */
    getQRCodeInfo(text) {
        const validation = this.validateQRCodeData(text);
        
        return {
            text: text,
            length: text.length,
            isValid: validation.isValid,
            errors: validation.errors,
            estimatedSize: this._estimateQRCodeSize(text),
            dataType: this._detectDataType(text)
        };
    }

    /**
     * Generate QR code pattern (simplified implementation)
     * @private
     */
    _generateQRPattern(text, size) {
        // This is a simplified QR code pattern generator
        // In a real implementation, you would use a proper QR code library
        const pattern = [];
        const moduleSize = Math.floor(size / 25); // 25x25 modules
        
        // Generate a simple pattern based on text hash
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
            hash = ((hash << 5) - hash + text.charCodeAt(i)) & 0xffffffff;
        }
        
        // Create pattern
        for (let row = 0; row < 25; row++) {
            pattern[row] = [];
            for (let col = 0; col < 25; col++) {
                // Simple pattern generation
                const value = (hash + row * 25 + col) % 2;
                pattern[row][col] = value;
            }
        }
        
        return pattern;
    }

    /**
     * Draw QR code pattern on canvas
     * @private
     */
    _drawQRPattern(ctx, pattern, x, y, size) {
        const moduleSize = size / pattern.length;
        
        for (let row = 0; row < pattern.length; row++) {
            for (let col = 0; col < pattern[row].length; col++) {
                if (pattern[row][col]) {
                    ctx.fillRect(
                        x + col * moduleSize,
                        y + row * moduleSize,
                        moduleSize,
                        moduleSize
                    );
                }
            }
        }
    }

    /**
     * Draw rounded rectangle
     * @private
     */
    _drawRoundedRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    /**
     * Load image from URL
     * @private
     */
    _loadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = url;
        });
    }

    /**
     * Estimate QR code size
     * @private
     */
    _estimateQRCodeSize(text) {
        // Simple estimation based on text length
        if (text.length <= 25) return 'small';
        if (text.length <= 100) return 'medium';
        if (text.length <= 500) return 'large';
        return 'extra-large';
    }

    /**
     * Detect data type
     * @private
     */
    _detectDataType(text) {
        if (text.startsWith('http://') || text.startsWith('https://')) {
            return 'url';
        }
        if (text.includes('@') && text.includes('.')) {
            return 'email';
        }
        if (text.startsWith('tel:')) {
            return 'phone';
        }
        if (text.startsWith('mailto:')) {
            return 'email';
        }
        return 'text';
    }
}
