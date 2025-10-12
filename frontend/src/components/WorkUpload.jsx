/**
 * Work Upload Component
 * Handles file upload and work creation
 */

import React, { useState, useRef } from 'react';
import { localStorageService } from '../services/LocalStorageService.js';
import { Work } from '../models/Work.js';

const WorkUpload = ({ onWorkAdded }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files);
        }
    };

    const handleFiles = async (files) => {
        const file = files[0];
        
        if (!file) return;

        // Validate file type
        const allowedTypes = [
            'image/jpeg', 'image/png', 'image/webp', 'image/gif',
            'video/mp4', 'video/webm', 'video/quicktime'
        ];

        if (!allowedTypes.includes(file.type)) {
            setError('Type de fichier non supporté. Utilisez des images (JPEG, PNG, WebP, GIF) ou des vidéos (MP4, WebM, MOV).');
            return;
        }

        // Validate file size
        const maxSize = file.type.startsWith('image/') ? 10 * 1024 * 1024 : 100 * 1024 * 1024; // 10MB for images, 100MB for videos
        if (file.size > maxSize) {
            setError(`Fichier trop volumineux. Taille maximale: ${formatFileSize(maxSize)}`);
            return;
        }

        try {
            setUploading(true);
            setError(null);
            setSuccess(null);

            // Create work object
            const work = new Work({
                title: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
                description: '',
                filePath: URL.createObjectURL(file), // In real app, upload to server
                fileSize: file.size,
                fileType: file.type,
                tags: [],
                protectionEnabled: false,
                watermarkSettings: {},
                metadata: {}
            });

            // Validate work
            const validation = work.validate();
            if (!validation.isValid) {
                setError(`Erreur de validation: ${validation.errors.join(', ')}`);
                return;
            }

            // Save work
            const success = localStorageService.addWork(work.toStorage());
            if (!success) {
                setError('Erreur lors de la sauvegarde de l\'œuvre');
                return;
            }

            setSuccess(`Œuvre "${work.title}" ajoutée avec succès !`);
            
            // Notify parent component
            if (onWorkAdded) {
                onWorkAdded();
            }

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

        } catch (err) {
            setError('Erreur lors de l\'upload du fichier');
            console.error('Upload error:', err);
        } finally {
            setUploading(false);
        }
    };

    const formatFileSize = (bytes) => {
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 Bytes';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const openFileDialog = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="space-y-4">
            {/* Upload Area */}
            <div
                className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
                    dragActive
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleChange}
                    accept="image/*,video/*"
                    className="hidden"
                />
                
                <div className="text-center">
                    <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                    >
                        <path
                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    <div className="mt-4">
                        <button
                            type="button"
                            onClick={openFileDialog}
                            disabled={uploading}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {uploading ? 'Upload en cours...' : 'Sélectionner un fichier'}
                        </button>
                        <p className="mt-2 text-sm text-gray-600">
                            ou glissez-déposez votre fichier ici
                        </p>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">
                        Images: JPEG, PNG, WebP, GIF (max 10MB)<br />
                        Vidéos: MP4, WebM, MOV (max 100MB)
                    </p>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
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
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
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

            {/* Upload Progress */}
            {uploading && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-800">Traitement du fichier...</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WorkUpload;


