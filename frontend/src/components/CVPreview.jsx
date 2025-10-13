import React, { useState, useEffect } from 'react';
import { CVTemplateService } from '../services/CVTemplateService.js';
import '../styles/cv-templates.css';

const CVPreview = ({ cvData, onBack, onEdit, onShare }) => {
    const [currentTemplate, setCurrentTemplate] = useState('modern');
    const [isPrintMode, setIsPrintMode] = useState(false);
    const [templateService] = useState(new CVTemplateService());

    const templates = templateService.getAllTemplates();

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', { 
            year: 'numeric', 
            month: 'long' 
        });
    };

    const renderPersonalInfo = () => (
        <div className="cv-section personal-info">
            <h1 className="cv-name">
                {cvData.personalInfo.firstName} {cvData.personalInfo.lastName}
            </h1>
            <div className="cv-contact">
                {cvData.personalInfo.email && (
                    <div className="contact-item">
                        <span className="contact-icon">📧</span>
                        <span>{cvData.personalInfo.email}</span>
                    </div>
                )}
                {cvData.personalInfo.phone && (
                    <div className="contact-item">
                        <span className="contact-icon">📱</span>
                        <span>{cvData.personalInfo.phone}</span>
                    </div>
                )}
                {cvData.personalInfo.location && (
                    <div className="contact-item">
                        <span className="contact-icon">📍</span>
                        <span>{cvData.personalInfo.location}</span>
                    </div>
                )}
                {cvData.personalInfo.website && (
                    <div className="contact-item">
                        <span className="contact-icon">🌐</span>
                        <a href={cvData.personalInfo.website} target="_blank" rel="noopener noreferrer">
                            {cvData.personalInfo.website}
                        </a>
                    </div>
                )}
            </div>
            {cvData.personalInfo.summary && (
                <div className="cv-summary">
                    <p>{cvData.personalInfo.summary}</p>
                </div>
            )}
        </div>
    );

    const renderEducation = () => {
        if (cvData.education.length === 0) return null;

        return (
            <div className="cv-section education">
                <h2 className="section-title">Formation</h2>
                {cvData.education.map((edu, index) => (
                    <div key={index} className="education-item">
                        <div className="education-header">
                            <h3 className="education-degree">{edu.degree}</h3>
                            <span className="education-date">
                                {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Présent'}
                            </span>
                        </div>
                        <div className="education-details">
                            <div className="education-institution">{edu.institution}</div>
                            {edu.location && (
                                <div className="education-location">{edu.location}</div>
                            )}
                            {edu.description && (
                                <div className="education-description">{edu.description}</div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const renderExperience = () => {
        if (cvData.experience.length === 0) return null;

        return (
            <div className="cv-section experience">
                <h2 className="section-title">Expérience professionnelle</h2>
                {cvData.experience.map((exp, index) => (
                    <div key={index} className="experience-item">
                        <div className="experience-header">
                            <h3 className="experience-title">{exp.title}</h3>
                            <span className="experience-date">
                                {formatDate(exp.startDate)} - {exp.endDate ? formatDate(exp.endDate) : 'Présent'}
                            </span>
                        </div>
                        <div className="experience-details">
                            <div className="experience-company">{exp.company}</div>
                            {exp.location && (
                                <div className="experience-location">{exp.location}</div>
                            )}
                            {exp.description && (
                                <div className="experience-description">{exp.description}</div>
                            )}
                            {exp.achievements && exp.achievements.length > 0 && (
                                <ul className="experience-achievements">
                                    {exp.achievements.map((achievement, idx) => (
                                        <li key={idx}>{achievement}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const renderSkills = () => {
        if (cvData.skills.length === 0) return null;

        return (
            <div className="cv-section skills">
                <h2 className="section-title">Compétences</h2>
                <div className="skills-grid">
                    {cvData.skills.map((skill, index) => (
                        <div key={index} className="skill-item">
                            <div className="skill-name">{skill.name}</div>
                            {skill.level && (
                                <div className="skill-level">
                                    <div className="skill-bar">
                                        <div 
                                            className="skill-progress" 
                                            style={{ width: `${skill.level}%` }}
                                        />
                                    </div>
                                    <span className="skill-percentage">{skill.level}%</span>
                                </div>
                            )}
                            {skill.category && (
                                <div className="skill-category">{skill.category}</div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderPortfolio = () => {
        if (cvData.portfolio.length === 0) return null;

        return (
            <div className="cv-section portfolio">
                <h2 className="section-title">Portfolio</h2>
                <div className="portfolio-grid">
                    {cvData.portfolio.map((work, index) => (
                        <div key={index} className="portfolio-item">
                            {work.thumbnail && (
                                <div className="portfolio-thumbnail">
                                    <img src={work.thumbnail} alt={work.title} />
                                </div>
                            )}
                            <div className="portfolio-content">
                                <h3 className="portfolio-title">{work.title}</h3>
                                {work.description && (
                                    <p className="portfolio-description">{work.description}</p>
                                )}
                                <div className="portfolio-links">
                                    {work.url && (
                                        <a href={work.url} target="_blank" rel="noopener noreferrer" className="portfolio-link">
                                            🌐 Voir le projet
                                        </a>
                                    )}
                                    {work.githubUrl && (
                                        <a href={work.githubUrl} target="_blank" rel="noopener noreferrer" className="portfolio-link">
                                            💻 Code source
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const handlePrint = () => {
        setIsPrintMode(true);
        setTimeout(() => {
            window.print();
            setIsPrintMode(false);
        }, 100);
    };

    const handleTemplateChange = (templateId) => {
        setCurrentTemplate(templateId);
    };

    useEffect(() => {
        // Apply template styles when template changes
        const cvDocument = document.querySelector('.cv-document');
        if (cvDocument) {
            templateService.applyTemplate(currentTemplate, cvDocument);
        }
    }, [currentTemplate, templateService]);

    return (
        <div className={`cv-preview ${isPrintMode ? 'print-mode' : ''}`}>
            {!isPrintMode && (
                <div className="cv-preview-header">
                    <div className="preview-controls">
                        <button onClick={onBack} className="btn btn-secondary">
                            ← Retour
                        </button>
                        <button onClick={onEdit} className="btn btn-primary">
                            ✏️ Modifier
                        </button>
                        <button onClick={onShare} className="btn btn-success">
                            🔗 Partager
                        </button>
                        <button onClick={handlePrint} className="btn btn-info">
                            🖨️ Imprimer
                        </button>
                    </div>
                    
                    <div className="template-selector">
                        <label>Modèle :</label>
                        <select 
                            value={currentTemplate} 
                            onChange={(e) => handleTemplateChange(e.target.value)}
                        >
                            {templates.map(template => (
                                <option key={template.id} value={template.id}>
                                    {template.preview} {template.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            <div className={`cv-document template-${currentTemplate}`}>
                {renderPersonalInfo()}
                {renderEducation()}
                {renderExperience()}
                {renderSkills()}
                {renderPortfolio()}
            </div>

            {!isPrintMode && (
                <div className="cv-preview-footer">
                    <div className="preview-info">
                        <span>Modèle: {templates.find(t => t.id === currentTemplate)?.name}</span>
                        <span>Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CVPreview;
