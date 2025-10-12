/**
 * Social Accounts Page Component
 * Manages connected social media accounts
 */

import React, { useState, useEffect } from 'react';
import { localStorageService } from '../services/LocalStorageService.js';

const SocialAccountsPage = () => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [connecting, setConnecting] = useState(false);

    const platforms = [
        {
            id: 'instagram',
            name: 'Instagram',
            icon: '📷',
            color: '#E4405F',
            description: 'Partagez vos créations visuelles'
        },
        {
            id: 'linkedin',
            name: 'LinkedIn',
            icon: '💼',
            color: '#0077B5',
            description: 'Professionnalisez votre portfolio'
        },
        {
            id: 'twitter',
            name: 'Twitter',
            icon: '🐦',
            color: '#1DA1F2',
            description: 'Partagez vos projets en temps réel'
        },
        {
            id: 'tiktok',
            name: 'TikTok',
            icon: '🎵',
            color: '#000000',
            description: 'Créez du contenu vidéo engageant'
        }
    ];

    useEffect(() => {
        loadAccounts();
    }, []);

    const loadAccounts = async () => {
        try {
            setLoading(true);
            const savedAccounts = localStorageService.loadSocialAccounts();
            setAccounts(savedAccounts);
        } catch (err) {
            setError('Erreur lors du chargement des comptes');
            console.error('Failed to load accounts:', err);
        } finally {
            setLoading(false);
        }
    };

    const connectAccount = async (platform) => {
        try {
            setConnecting(true);
            setError(null);

            // Simulate OAuth flow (in real app, this would redirect to OAuth)
            const mockAccount = {
                id: `account_${Date.now()}`,
                platform: platform,
                platformUserId: `user_${Math.random().toString(36).substr(2, 9)}`,
                isActive: true,
                connectedAt: new Date().toISOString(),
                lastUsedAt: new Date().toISOString(),
                status: 'active'
            };

            const currentAccounts = localStorageService.loadSocialAccounts();
            const updatedAccounts = [...currentAccounts, mockAccount];
            
            localStorageService.saveSocialAccounts(updatedAccounts);
            setAccounts(updatedAccounts);

        } catch (err) {
            setError(`Erreur lors de la connexion à ${platform}`);
            console.error('Failed to connect account:', err);
        } finally {
            setConnecting(false);
        }
    };

    const disconnectAccount = async (accountId) => {
        try {
            const currentAccounts = localStorageService.loadSocialAccounts();
            const updatedAccounts = currentAccounts.filter(account => account.id !== accountId);
            
            localStorageService.saveSocialAccounts(updatedAccounts);
            setAccounts(updatedAccounts);

        } catch (err) {
            setError('Erreur lors de la déconnexion');
            console.error('Failed to disconnect account:', err);
        }
    };

    const getAccountStatus = (account) => {
        if (!account.isActive) return 'inactive';
        if (account.status === 'expired') return 'expired';
        return 'active';
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'text-green-600';
            case 'expired': return 'text-yellow-600';
            case 'inactive': return 'text-red-600';
            default: return 'text-gray-600';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'active': return 'Connecté';
            case 'expired': return 'Token expiré';
            case 'inactive': return 'Inactif';
            default: return 'Inconnu';
        }
    };

    const isConnected = (platform) => {
        return accounts.some(account => account.platform === platform && account.isActive);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Chargement des comptes...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Comptes Sociaux</h1>
                    <p className="mt-2 text-gray-600">
                        Connectez vos comptes sociaux pour publier vos créations
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-red-800">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Connected Accounts */}
                {accounts.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Comptes Connectés</h2>
                        <div className="grid gap-4 md:grid-cols-2">
                            {accounts.map((account) => {
                                const platform = platforms.find(p => p.id === account.platform);
                                const status = getAccountStatus(account);
                                
                                return (
                                    <div key={account.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center">
                                                <div 
                                                    className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl"
                                                    style={{ backgroundColor: platform?.color || '#6B7280' }}
                                                >
                                                    {platform?.icon || '📱'}
                                                </div>
                                                <div className="ml-4">
                                                    <h3 className="text-lg font-medium text-gray-900">
                                                        {platform?.name || account.platform}
                                                    </h3>
                                                    <p className={`text-sm ${getStatusColor(status)}`}>
                                                        {getStatusText(status)}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => disconnectAccount(account.id)}
                                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                                            >
                                                Déconnecter
                                            </button>
                                        </div>
                                        <div className="mt-4 text-sm text-gray-500">
                                            <p>Connecté le: {new Date(account.connectedAt).toLocaleDateString('fr-FR')}</p>
                                            {account.lastUsedAt && (
                                                <p>Dernière utilisation: {new Date(account.lastUsedAt).toLocaleDateString('fr-FR')}</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Available Platforms */}
                <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Plateformes Disponibles</h2>
                    <div className="grid gap-4 md:grid-cols-2">
                        {platforms.map((platform) => (
                            <div key={platform.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div 
                                            className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl"
                                            style={{ backgroundColor: platform.color }}
                                        >
                                            {platform.icon}
                                        </div>
                                        <div className="ml-4">
                                            <h3 className="text-lg font-medium text-gray-900">
                                                {platform.name}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {platform.description}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => connectAccount(platform.id)}
                                        disabled={connecting || isConnected(platform.id)}
                                        className={`px-4 py-2 rounded-md text-sm font-medium ${
                                            isConnected(platform.id)
                                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                        }`}
                                    >
                                        {isConnected(platform.id) ? 'Connecté' : 'Connecter'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Help Section */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-blue-800">
                                Comment ça marche ?
                            </h3>
                            <div className="mt-2 text-sm text-blue-700">
                                <p>
                                    Connectez vos comptes sociaux pour publier vos créations 3D sur plusieurs plateformes simultanément. 
                                    Vos données restent sécurisées et vous pouvez déconnecter vos comptes à tout moment.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SocialAccountsPage;


