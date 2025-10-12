/**
 * Publication Page Component
 * Manages publication workflow and multi-platform publishing
 */

import React, { useState, useEffect } from 'react';
import { localStorageService } from '../services/LocalStorageService.js';
import { Work } from '../models/Work.js';
import SocialAccountSelector from '../components/SocialAccountSelector.jsx';
import WorkUpload from '../components/WorkUpload.jsx';

const PublicationPage = () => {
    const [works, setWorks] = useState([]);
    const [selectedWork, setSelectedWork] = useState(null);
    const [selectedAccounts, setSelectedAccounts] = useState([]);
    const [publicationData, setPublicationData] = useState({
        description: '',
        hashtags: [],
        scheduledAt: null
    });
    const [loading, setLoading] = useState(true);
    const [publishing, setPublishing] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        loadWorks();
    }, []);

    const loadWorks = async () => {
        try {
            setLoading(true);
            const savedWorks = localStorageService.loadWorks();
            setWorks(savedWorks);
        } catch (err) {
            setError('Erreur lors du chargement des œuvres');
            console.error('Failed to load works:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleWorkSelect = (work) => {
        setSelectedWork(work);
        setError(null);
        setSuccess(null);
    };

    const handleAccountSelect = (accountIds) => {
        setSelectedAccounts(accountIds);
    };

    const handleDescriptionChange = (e) => {
        setPublicationData(prev => ({
            ...prev,
            description: e.target.value
        }));
    };

    const handleHashtagsChange = (e) => {
        const hashtags = e.target.value
            .split(' ')
            .filter(tag => tag.trim())
            .map(tag => tag.startsWith('#') ? tag : `#${tag}`);
        
        setPublicationData(prev => ({
            ...prev,
            hashtags
        }));
    };

    const handleScheduleChange = (e) => {
        const scheduledAt = e.target.value ? new Date(e.target.value).toISOString() : null;
        setPublicationData(prev => ({
            ...prev,
            scheduledAt
        }));
    };

    const publishWork = async () => {
        if (!selectedWork) {
            setError('Veuillez sélectionner une œuvre');
            return;
        }

        if (selectedAccounts.length === 0) {
            setError('Veuillez sélectionner au moins un compte social');
            return;
        }

        if (!publicationData.description.trim()) {
            setError('Veuillez ajouter une description');
            return;
        }

        try {
            setPublishing(true);
            setError(null);

            // Simulate publication process
            const publication = {
                id: `pub_${Date.now()}`,
                workId: selectedWork.id,
                accounts: selectedAccounts,
                description: publicationData.description,
                hashtags: publicationData.hashtags,
                scheduledAt: publicationData.scheduledAt,
                status: publicationData.scheduledAt ? 'scheduled' : 'published',
                createdAt: new Date().toISOString()
            };

            // Save to publication history
            const history = localStorageService.loadPublicationHistory();
            history.push(publication);
            localStorageService.savePublicationHistory(history);

            setSuccess(`Œuvre publiée avec succès sur ${selectedAccounts.length} plateforme(s) !`);
            
            // Reset form
            setSelectedWork(null);
            setSelectedAccounts([]);
            setPublicationData({
                description: '',
                hashtags: [],
                scheduledAt: null
            });

        } catch (err) {
            setError('Erreur lors de la publication');
            console.error('Failed to publish work:', err);
        } finally {
            setPublishing(false);
        }
    };

    const getWorkPreview = (work) => {
        if (work.isImage()) {
            return (
                <img 
                    src={work.filePath} 
                    alt={work.title}
                    className="w-full h-32 object-cover rounded-md"
                />
            );
        } else if (work.isVideo()) {
            return (
                <video 
                    src={work.filePath}
                    className="w-full h-32 object-cover rounded-md"
                    muted
                />
            );
        }
        return (
            <div className="w-full h-32 bg-gray-200 rounded-md flex items-center justify-center">
                <span className="text-gray-500">Aperçu non disponible</span>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Chargement des œuvres...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Publication Multi-Réseaux</h1>
                    <p className="mt-2 text-gray-600">
                        Publiez vos créations 3D sur plusieurs réseaux sociaux simultanément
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

                {/* Success Message */}
                {success && (
                    <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-green-800">{success}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left Column - Work Selection */}
                    <div className="space-y-6">
                        {/* Work Upload */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Ajouter une Œuvre</h2>
                            <WorkUpload onWorkAdded={loadWorks} />
                        </div>

                        {/* Work Selection */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Sélectionner une Œuvre</h2>
                            {works.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-500">Aucune œuvre disponible</p>
                                    <p className="text-sm text-gray-400 mt-2">Uploadez une œuvre pour commencer</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {works.map((work) => (
                                        <div
                                            key={work.id}
                                            onClick={() => handleWorkSelect(work)}
                                            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                                                selectedWork?.id === work.id
                                                    ? 'border-blue-500 bg-blue-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <div className="flex items-center space-x-4">
                                                <div className="flex-shrink-0">
                                                    {getWorkPreview(work)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-sm font-medium text-gray-900 truncate">
                                                        {work.title}
                                                    </h3>
                                                    <p className="text-sm text-gray-500 truncate">
                                                        {work.description}
                                                    </p>
                                                    <div className="mt-1 flex items-center space-x-2">
                                                        <span className="text-xs text-gray-400">
                                                            {work.getFormattedFileSize()}
                                                        </span>
                                                        <span className="text-xs text-gray-400">•</span>
                                                        <span className="text-xs text-gray-400">
                                                            {work.getAgeInDays()} jours
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column - Publication Settings */}
                    <div className="space-y-6">
                        {/* Social Account Selection */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Comptes Sociaux</h2>
                            <SocialAccountSelector 
                                selectedAccounts={selectedAccounts}
                                onSelectionChange={handleAccountSelect}
                            />
                        </div>

                        {/* Publication Content */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contenu de la Publication</h2>
                            
                            {/* Description */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    value={publicationData.description}
                                    onChange={handleDescriptionChange}
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Décrivez votre création..."
                                />
                            </div>

                            {/* Hashtags */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Hashtags
                                </label>
                                <input
                                    type="text"
                                    value={publicationData.hashtags.join(' ')}
                                    onChange={handleHashtagsChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="#3D #animation #création"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Séparez les hashtags par des espaces
                                </p>
                            </div>

                            {/* Schedule */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Programmer la publication
                                </label>
                                <input
                                    type="datetime-local"
                                    value={publicationData.scheduledAt ? new Date(publicationData.scheduledAt).toISOString().slice(0, 16) : ''}
                                    onChange={handleScheduleChange}
                                    min={new Date().toISOString().slice(0, 16)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Laissez vide pour publier immédiatement
                                </p>
                            </div>
                        </div>

                        {/* Publication Summary */}
                        {selectedWork && (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Résumé</h2>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Œuvre:</span>
                                        <span className="text-sm font-medium text-gray-900">{selectedWork.title}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Plateformes:</span>
                                        <span className="text-sm font-medium text-gray-900">{selectedAccounts.length}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Statut:</span>
                                        <span className="text-sm font-medium text-gray-900">
                                            {publicationData.scheduledAt ? 'Programmé' : 'Immédiat'}
                                        </span>
                                    </div>
                                    {publicationData.scheduledAt && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Date:</span>
                                            <span className="text-sm font-medium text-gray-900">
                                                {new Date(publicationData.scheduledAt).toLocaleString('fr-FR')}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Publish Button */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <button
                                onClick={publishWork}
                                disabled={publishing || !selectedWork || selectedAccounts.length === 0}
                                className={`w-full py-3 px-4 rounded-md text-sm font-medium ${
                                    publishing || !selectedWork || selectedAccounts.length === 0
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                            >
                                {publishing ? 'Publication en cours...' : 'Publier'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PublicationPage;


