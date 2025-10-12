import React, { useState, useEffect } from 'react';
import { CVService } from '../services/CVService.js';

const CVSharing = ({ cvData, onBack, onEdit }) => {
    const [shareToken, setShareToken] = useState(null);
    const [shareUrl, setShareUrl] = useState('');
    const [qrCodeData, setQrCodeData] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [cvService] = useState(new CVService());

    useEffect(() => {
        generateShareToken();
    }, []);

    const generateShareToken = async () => {
        try {
            setIsGenerating(true);
            setError(null);

            // Simulate API call - in real app, this would call the backend
            const mockToken = 'cv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            const mockShareUrl = `${window.location.origin}/cv/shared/${mockToken}`;
            
            setShareToken(mockToken);
            setShareUrl(mockShareUrl);
            setQrCodeData(cvService.generateQRCodeData(mockToken));

            // Mock analytics
            setAnalytics({
                viewCount: Math.floor(Math.random() * 50),
                recentViews: Math.floor(Math.random() * 10),
                lastViewedAt: new Date().toISOString(),
                shareUrl: mockShareUrl
            });

            setSuccess('Token de partage généré avec succès');
            setTimeout(() => setSuccess(null), 3000);

        } catch (error) {
            console.error('Failed to generate share token:', error);
            setError('Erreur lors de la génération du token de partage');
        } finally {
            setIsGenerating(false);
        }
    };

    const copyShareUrl = async () => {
        try {
            const copied = await cvService.copyShareUrlToClipboard(shareToken);
            if (copied) {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            } else {
                setError('Erreur lors de la copie du lien');
            }
        } catch (error) {
            console.error('Failed to copy share URL:', error);
            setError('Erreur lors de la copie du lien');
        }
    };

    const regenerateToken = async () => {
        await generateShareToken();
    };

    const downloadQRCode = () => {
        // In a real app, this would generate and download a QR code image
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 200;
        canvas.height = 200;
        
        // Simple QR code placeholder
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, 200, 200);
        ctx.fillStyle = '#fff';
        ctx.fillRect(20, 20, 160, 160);
        ctx.fillStyle = '#000';
        ctx.fillRect(40, 40, 120, 120);
        
        const link = document.createElement('a');
        link.download = 'cv-qr-code.png';
        link.href = canvas.toDataURL();
        link.click();
    };

    const shareOnSocialMedia = (platform) => {
        const text = `Découvrez mon CV sur Publish3D: ${shareUrl}`;
        let url = '';

        switch (platform) {
            case 'twitter':
                url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
                break;
            case 'linkedin':
                url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
                break;
            case 'facebook':
                url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
                break;
            case 'whatsapp':
                url = `https://wa.me/?text=${encodeURIComponent(text)}`;
                break;
            default:
                return;
        }

        window.open(url, '_blank', 'width=600,height=400');
    };

    return (
        <div className="cv-sharing">
            <div className="cv-sharing-header">
                <h1>Partager mon CV</h1>
                <div className="sharing-actions">
                    <button onClick={onBack} className="btn btn-secondary">
                        ← Retour
                    </button>
                    <button onClick={onEdit} className="btn btn-primary">
                        ✏️ Modifier
                    </button>
                </div>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            <div className="sharing-content">
                <div className="sharing-section">
                    <h2>Lien de partage</h2>
                    <div className="share-url-container">
                        <input
                            type="text"
                            value={shareUrl}
                            readOnly
                            className="share-url-input"
                        />
                        <button
                            onClick={copyShareUrl}
                            className={`btn ${isCopied ? 'btn-success' : 'btn-primary'}`}
                            disabled={!shareUrl}
                        >
                            {isCopied ? '✅ Copié' : '📋 Copier'}
                        </button>
                    </div>
                    <p className="share-description">
                        Partagez ce lien pour permettre aux autres de voir votre CV sans connexion.
                    </p>
                </div>

                <div className="sharing-section">
                    <h2>QR Code</h2>
                    <div className="qr-code-container">
                        <div className="qr-code-placeholder">
                            <div className="qr-code-grid">
                                {Array.from({ length: 25 }, (_, i) => (
                                    <div
                                        key={i}
                                        className={`qr-square ${Math.random() > 0.5 ? 'filled' : ''}`}
                                    />
                                ))}
                            </div>
                        </div>
                        <button
                            onClick={downloadQRCode}
                            className="btn btn-secondary"
                        >
                            📥 Télécharger QR Code
                        </button>
                    </div>
                    <p className="qr-description">
                        Scannez ce QR code pour accéder directement à votre CV.
                    </p>
                </div>

                <div className="sharing-section">
                    <h2>Partager sur les réseaux sociaux</h2>
                    <div className="social-share-buttons">
                        <button
                            onClick={() => shareOnSocialMedia('twitter')}
                            className="btn btn-twitter"
                        >
                            🐦 Twitter
                        </button>
                        <button
                            onClick={() => shareOnSocialMedia('linkedin')}
                            className="btn btn-linkedin"
                        >
                            💼 LinkedIn
                        </button>
                        <button
                            onClick={() => shareOnSocialMedia('facebook')}
                            className="btn btn-facebook"
                        >
                            📘 Facebook
                        </button>
                        <button
                            onClick={() => shareOnSocialMedia('whatsapp')}
                            className="btn btn-whatsapp"
                        >
                            💬 WhatsApp
                        </button>
                    </div>
                </div>

                <div className="sharing-section">
                    <h2>Statistiques de partage</h2>
                    {analytics ? (
                        <div className="analytics-container">
                            <div className="analytics-item">
                                <span className="analytics-label">Vues totales:</span>
                                <span className="analytics-value">{analytics.viewCount}</span>
                            </div>
                            <div className="analytics-item">
                                <span className="analytics-label">Vues récentes (7 jours):</span>
                                <span className="analytics-value">{analytics.recentViews}</span>
                            </div>
                            <div className="analytics-item">
                                <span className="analytics-label">Dernière vue:</span>
                                <span className="analytics-value">
                                    {analytics.lastViewedAt ? 
                                        new Date(analytics.lastViewedAt).toLocaleDateString('fr-FR') : 
                                        'Jamais'
                                    }
                                </span>
                            </div>
                        </div>
                    ) : (
                        <p>Aucune statistique disponible pour le moment.</p>
                    )}
                </div>

                <div className="sharing-section">
                    <h2>Options de partage</h2>
                    <div className="sharing-options">
                        <div className="option-item">
                            <label>
                                <input type="checkbox" defaultChecked />
                                <span>Autoriser l'accès sans authentification</span>
                            </label>
                        </div>
                        <div className="option-item">
                            <label>
                                <input type="checkbox" defaultChecked />
                                <span>Enregistrer les statistiques de vue</span>
                            </label>
                        </div>
                        <div className="option-item">
                            <label>
                                <input type="checkbox" />
                                <span>Exiger un mot de passe pour l'accès</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="sharing-section">
                    <h2>Gestion du token</h2>
                    <div className="token-management">
                        <button
                            onClick={regenerateToken}
                            className="btn btn-warning"
                            disabled={isGenerating}
                        >
                            {isGenerating ? '⏳' : '🔄'} Régénérer le token
                        </button>
                        <p className="token-description">
                            Régénérer le token invalidera l'ancien lien de partage.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CVSharing;
