/**
 * Social Account Selector Component
 * Allows selection of multiple social media accounts for publishing
 */

import React, { useState, useEffect } from 'react';
import { localStorageService } from '../services/LocalStorageService.js';

const SocialAccountSelector = ({ selectedAccounts, onSelectionChange }) => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);

    const platforms = {
        instagram: {
            name: 'Instagram',
            icon: '📷',
            color: '#E4405F'
        },
        linkedin: {
            name: 'LinkedIn',
            icon: '💼',
            color: '#0077B5'
        },
        twitter: {
            name: 'Twitter',
            icon: '🐦',
            color: '#1DA1F2'
        },
        tiktok: {
            name: 'TikTok',
            icon: '🎵',
            color: '#000000'
        }
    };

    useEffect(() => {
        loadAccounts();
    }, []);

    const loadAccounts = async () => {
        try {
            setLoading(true);
            const savedAccounts = localStorageService.loadSocialAccounts();
            setAccounts(savedAccounts);
        } catch (err) {
            console.error('Failed to load accounts:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAccountToggle = (accountId) => {
        const newSelection = selectedAccounts.includes(accountId)
            ? selectedAccounts.filter(id => id !== accountId)
            : [...selectedAccounts, accountId];
        
        onSelectionChange(newSelection);
    };

    const handleSelectAll = () => {
        const allAccountIds = accounts
            .filter(account => account.isActive)
            .map(account => account.id);
        
        onSelectionChange(allAccountIds);
    };

    const handleDeselectAll = () => {
        onSelectionChange([]);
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

    if (loading) {
        return (
            <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-sm text-gray-600">Chargement des comptes...</p>
            </div>
        );
    }

    const activeAccounts = accounts.filter(account => account.isActive);
    const allSelected = activeAccounts.length > 0 && activeAccounts.every(account => selectedAccounts.includes(account.id));

    return (
        <div className="space-y-4">
            {/* Selection Controls */}
            {activeAccounts.length > 0 && (
                <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                        {selectedAccounts.length} compte(s) sélectionné(s)
                    </div>
                    <div className="space-x-2">
                        <button
                            onClick={handleSelectAll}
                            disabled={allSelected}
                            className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400"
                        >
                            Tout sélectionner
                        </button>
                        <button
                            onClick={handleDeselectAll}
                            disabled={selectedAccounts.length === 0}
                            className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400"
                        >
                            Tout désélectionner
                        </button>
                    </div>
                </div>
            )}

            {/* Accounts List */}
            {accounts.length === 0 ? (
                <div className="text-center py-8">
                    <div className="text-gray-400 text-4xl mb-4">📱</div>
                    <p className="text-gray-500">Aucun compte social connecté</p>
                    <p className="text-sm text-gray-400 mt-2">
                        Connectez vos comptes dans la section "Comptes Sociaux"
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {accounts.map((account) => {
                        const platform = platforms[account.platform];
                        const status = getAccountStatus(account);
                        const isSelected = selectedAccounts.includes(account.id);
                        const isDisabled = !account.isActive || status === 'expired';

                        return (
                            <div
                                key={account.id}
                                className={`p-4 border rounded-lg transition-colors ${
                                    isSelected
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                } ${isDisabled ? 'opacity-50' : 'cursor-pointer'}`}
                                onClick={() => !isDisabled && handleAccountToggle(account.id)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => handleAccountToggle(account.id)}
                                                disabled={isDisabled}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            />
                                        </div>
                                        <div 
                                            className="ml-3 w-10 h-10 rounded-full flex items-center justify-center text-white text-lg"
                                            style={{ backgroundColor: platform?.color || '#6B7280' }}
                                        >
                                            {platform?.icon || '📱'}
                                        </div>
                                        <div className="ml-4">
                                            <h3 className="text-sm font-medium text-gray-900">
                                                {platform?.name || account.platform}
                                            </h3>
                                            <p className={`text-xs ${getStatusColor(status)}`}>
                                                {getStatusText(status)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs text-gray-500">
                                            {new Date(account.connectedAt).toLocaleDateString('fr-FR')}
                                        </div>
                                        {status === 'expired' && (
                                            <div className="text-xs text-yellow-600 mt-1">
                                                Actualiser le token
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Help Text */}
            {activeAccounts.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-800">
                                Sélectionnez les plateformes sur lesquelles vous souhaitez publier votre création.
                                La publication sera effectuée simultanément sur tous les comptes sélectionnés.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SocialAccountSelector;


