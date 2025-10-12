import React, { useState, useEffect } from 'react';
import { CVService } from '../services/CVService.js';
import { CVData } from '../models/CVData.js';
import PersonalInfoForm from '../components/PersonalInfoForm.jsx';
import EducationForm from '../components/EducationForm.jsx';
import ExperienceForm from '../components/ExperienceForm.jsx';
import SkillsForm from '../components/SkillsForm.jsx';
import PortfolioSelector from '../components/PortfolioSelector.jsx';
import CVPreview from '../components/CVPreview.jsx';
import CVSharing from '../components/CVSharing.jsx';

const CVBuilderPage = () => {
    const [cvData, setCvData] = useState(new CVData());
    const [activeTab, setActiveTab] = useState('personal');
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [isSharingMode, setIsSharingMode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [cvService] = useState(new CVService());

    // Load CV data on component mount
    useEffect(() => {
        loadCVData();
    }, []);

    const loadCVData = async () => {
        try {
            setIsLoading(true);
            const data = await cvService.getCVData();
            if (data) {
                setCvData(data);
            }
        } catch (error) {
            console.error('Failed to load CV data:', error);
            setError('Erreur lors du chargement des données CV');
        } finally {
            setIsLoading(false);
        }
    };

    const saveCVData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            // Validate CV data
            const validation = cvService.validateCVData(cvData);
            if (!validation.isValid) {
                setError(`Données invalides: ${validation.errors.join(', ')}`);
                return;
            }

            // Save to local storage
            const saved = await cvService.saveCVData(cvData);
            if (saved) {
                setSuccess('CV sauvegardé avec succès');
                setTimeout(() => setSuccess(null), 3000);
            } else {
                setError('Erreur lors de la sauvegarde');
            }
        } catch (error) {
            console.error('Failed to save CV data:', error);
            setError('Erreur lors de la sauvegarde');
        } finally {
            setIsLoading(false);
        }
    };

    const updatePersonalInfo = (personalInfo) => {
        setCvData(prev => {
            const updated = new CVData(prev);
            updated.personalInfo = personalInfo;
            return updated;
        });
    };

    const updateEducation = (education) => {
        setCvData(prev => {
            const updated = new CVData(prev);
            updated.education = education;
            return updated;
        });
    };

    const updateExperience = (experience) => {
        setCvData(prev => {
            const updated = new CVData(prev);
            updated.experience = experience;
            return updated;
        });
    };

    const updateSkills = (skills) => {
        setCvData(prev => {
            const updated = new CVData(prev);
            updated.skills = skills;
            return updated;
        });
    };

    const updatePortfolio = (portfolio) => {
        setCvData(prev => {
            const updated = new CVData(prev);
            updated.portfolio = portfolio;
            return updated;
        });
    };

    const exportCV = () => {
        try {
            cvService.downloadCVDataAsFile(cvData, 'mon-cv.json');
            setSuccess('CV exporté avec succès');
            setTimeout(() => setSuccess(null), 3000);
        } catch (error) {
            console.error('Failed to export CV:', error);
            setError('Erreur lors de l\'export');
        }
    };

    const importCV = async (file) => {
        try {
            setIsLoading(true);
            setError(null);
            
            const importedData = await cvService.uploadCVDataFromFile(file);
            setCvData(importedData);
            setSuccess('CV importé avec succès');
            setTimeout(() => setSuccess(null), 3000);
        } catch (error) {
            console.error('Failed to import CV:', error);
            setError('Erreur lors de l\'import: ' + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const tabs = [
        { id: 'personal', label: 'Informations personnelles', icon: '👤' },
        { id: 'education', label: 'Formation', icon: '🎓' },
        { id: 'experience', label: 'Expérience', icon: '💼' },
        { id: 'skills', label: 'Compétences', icon: '⚡' },
        { id: 'portfolio', label: 'Portfolio', icon: '🖼️' }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'personal':
                return (
                    <PersonalInfoForm
                        personalInfo={cvData.personalInfo}
                        onUpdate={updatePersonalInfo}
                    />
                );
            case 'education':
                return (
                    <EducationForm
                        education={cvData.education}
                        onUpdate={updateEducation}
                    />
                );
            case 'experience':
                return (
                    <ExperienceForm
                        experience={cvData.experience}
                        onUpdate={updateExperience}
                    />
                );
            case 'skills':
                return (
                    <SkillsForm
                        skills={cvData.skills}
                        onUpdate={updateSkills}
                    />
                );
            case 'portfolio':
                return (
                    <PortfolioSelector
                        portfolio={cvData.portfolio}
                        onUpdate={updatePortfolio}
                    />
                );
            default:
                return null;
        }
    };

    if (isPreviewMode) {
        return (
            <CVPreview
                cvData={cvData}
                onBack={() => setIsPreviewMode(false)}
                onEdit={() => setIsPreviewMode(false)}
                onShare={() => {
                    setIsPreviewMode(false);
                    setIsSharingMode(true);
                }}
            />
        );
    }

    if (isSharingMode) {
        return (
            <CVSharing
                cvData={cvData}
                onBack={() => setIsSharingMode(false)}
                onEdit={() => setIsSharingMode(false)}
            />
        );
    }

    return (
        <div className="cv-builder-page">
            <div className="cv-builder-header">
                <h1>Constructeur de CV</h1>
                <div className="cv-builder-actions">
                    <button
                        type="button"
                        onClick={exportCV}
                        className="btn btn-secondary"
                        disabled={isLoading}
                    >
                        📥 Exporter
                    </button>
                    <label className="btn btn-secondary" htmlFor="import-file">
                        📤 Importer
                        <input
                            id="import-file"
                            type="file"
                            accept=".json"
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) importCV(file);
                            }}
                            style={{ display: 'none' }}
                        />
                    </label>
                    <button
                        type="button"
                        onClick={saveCVData}
                        className="btn btn-primary"
                        disabled={isLoading}
                    >
                        {isLoading ? '⏳' : '💾'} Sauvegarder
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsPreviewMode(true)}
                        className="btn btn-success"
                        disabled={isLoading}
                    >
                        👁️ Aperçu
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

            <div className="cv-builder-content">
                <div className="cv-builder-tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <span className="tab-icon">{tab.icon}</span>
                            <span className="tab-label">{tab.label}</span>
                        </button>
                    ))}
                </div>

                <div className="cv-builder-form">
                    {renderTabContent()}
                </div>
            </div>

            <div className="cv-builder-footer">
                <div className="cv-progress">
                    <div className="progress-bar">
                        <div 
                            className="progress-fill" 
                            style={{ 
                                width: `${Math.min(100, (Object.keys(cvData.personalInfo).length > 0 ? 20 : 0) + 
                                                      (cvData.education.length > 0 ? 20 : 0) + 
                                                      (cvData.experience.length > 0 ? 20 : 0) + 
                                                      (cvData.skills.length > 0 ? 20 : 0) + 
                                                      (cvData.portfolio.length > 0 ? 20 : 0))}%` 
                            }}
                        />
                    </div>
                    <span className="progress-text">
                        CV {Math.min(100, (Object.keys(cvData.personalInfo).length > 0 ? 20 : 0) + 
                                         (cvData.education.length > 0 ? 20 : 0) + 
                                         (cvData.experience.length > 0 ? 20 : 0) + 
                                         (cvData.skills.length > 0 ? 20 : 0) + 
                                         (cvData.portfolio.length > 0 ? 20 : 0))}% complété
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CVBuilderPage;
