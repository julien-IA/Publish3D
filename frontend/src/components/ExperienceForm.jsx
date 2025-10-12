import React, { useState, useEffect } from 'react';

const ExperienceForm = ({ experience, onUpdate }) => {
    const [experienceList, setExperienceList] = useState(experience || []);
    const [isAdding, setIsAdding] = useState(false);
    const [editingIndex, setEditingIndex] = useState(-1);

    useEffect(() => {
        setExperienceList(experience || []);
    }, [experience]);

    const [formData, setFormData] = useState({
        title: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        description: '',
        achievements: [],
        current: false
    });

    const [errors, setErrors] = useState({});
    const [achievementInput, setAchievementInput] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Le poste est requis';
        }

        if (!formData.company.trim()) {
            newErrors.company = 'L\'entreprise est requise';
        }

        if (!formData.startDate) {
            newErrors.startDate = 'La date de début est requise';
        }

        if (!formData.current && !formData.endDate) {
            newErrors.endDate = 'La date de fin est requise (ou cochez "Poste actuel")';
        }

        if (formData.endDate && formData.startDate && new Date(formData.endDate) < new Date(formData.startDate)) {
            newErrors.endDate = 'La date de fin doit être après la date de début';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            const newExperience = [...experienceList];
            const experienceData = {
                ...formData,
                endDate: formData.current ? null : formData.endDate
            };
            
            if (editingIndex >= 0) {
                newExperience[editingIndex] = experienceData;
            } else {
                newExperience.push(experienceData);
            }
            
            setExperienceList(newExperience);
            onUpdate(newExperience);
            
            // Reset form
            setFormData({
                title: '',
                company: '',
                location: '',
                startDate: '',
                endDate: '',
                description: '',
                achievements: [],
                current: false
            });
            setErrors({});
            setIsAdding(false);
            setEditingIndex(-1);
        }
    };

    const handleEdit = (index) => {
        const exp = experienceList[index];
        setFormData({
            ...exp,
            current: !exp.endDate
        });
        setEditingIndex(index);
        setIsAdding(true);
    };

    const handleDelete = (index) => {
        const newExperience = experienceList.filter((_, i) => i !== index);
        setExperienceList(newExperience);
        onUpdate(newExperience);
    };

    const handleCancel = () => {
        setFormData({
            title: '',
            company: '',
            location: '',
            startDate: '',
            endDate: '',
            description: '',
            achievements: [],
            current: false
        });
        setErrors({});
        setIsAdding(false);
        setEditingIndex(-1);
    };

    const addAchievement = () => {
        if (achievementInput.trim()) {
            setFormData(prev => ({
                ...prev,
                achievements: [...prev.achievements, achievementInput.trim()]
            }));
            setAchievementInput('');
        }
    };

    const removeAchievement = (index) => {
        setFormData(prev => ({
            ...prev,
            achievements: prev.achievements.filter((_, i) => i !== index)
        }));
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', { 
            year: 'numeric', 
            month: 'long' 
        });
    };

    return (
        <div className="experience-form">
            <div className="form-header">
                <h2>Expérience professionnelle</h2>
                <p>Ajoutez vos expériences de travail</p>
            </div>

            <div className="experience-list">
                {experienceList.map((exp, index) => (
                    <div key={index} className="experience-item">
                        <div className="experience-content">
                            <h3 className="experience-title">{exp.title}</h3>
                            <div className="experience-details">
                                <span className="experience-company">{exp.company}</span>
                                {exp.location && (
                                    <span className="experience-location"> • {exp.location}</span>
                                )}
                            </div>
                            <div className="experience-dates">
                                {formatDate(exp.startDate)} - {exp.endDate ? formatDate(exp.endDate) : 'Présent'}
                            </div>
                            {exp.description && (
                                <p className="experience-description">{exp.description}</p>
                            )}
                            {exp.achievements && exp.achievements.length > 0 && (
                                <ul className="experience-achievements">
                                    {exp.achievements.map((achievement, idx) => (
                                        <li key={idx}>{achievement}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <div className="experience-actions">
                            <button
                                onClick={() => handleEdit(index)}
                                className="btn btn-sm btn-secondary"
                            >
                                ✏️ Modifier
                            </button>
                            <button
                                onClick={() => handleDelete(index)}
                                className="btn btn-sm btn-danger"
                            >
                                🗑️ Supprimer
                            </button>
                        </div>
                    </div>
                ))}

                {experienceList.length === 0 && (
                    <div className="empty-state">
                        <p>Aucune expérience ajoutée pour le moment.</p>
                    </div>
                )}
            </div>

            {!isAdding && (
                <button
                    onClick={() => setIsAdding(true)}
                    className="btn btn-primary"
                >
                    ➕ Ajouter une expérience
                </button>
            )}

            {isAdding && (
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-header">
                        <h3>{editingIndex >= 0 ? 'Modifier l\'expérience' : 'Nouvelle expérience'}</h3>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="title" className="form-label">
                                Poste <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                className={`form-input ${errors.title ? 'error' : ''}`}
                                placeholder="Développeur Full Stack"
                            />
                            {errors.title && (
                                <span className="error-message">{errors.title}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="company" className="form-label">
                                Entreprise <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="company"
                                name="company"
                                value={formData.company}
                                onChange={handleChange}
                                className={`form-input ${errors.company ? 'error' : ''}`}
                                placeholder="TechCorp Inc."
                            />
                            {errors.company && (
                                <span className="error-message">{errors.company}</span>
                            )}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="location" className="form-label">
                            Localisation
                        </label>
                        <input
                            type="text"
                            id="location"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            className="form-input"
                            placeholder="Paris, France"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="startDate" className="form-label">
                                Date de début <span className="required">*</span>
                            </label>
                            <input
                                type="month"
                                id="startDate"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                className={`form-input ${errors.startDate ? 'error' : ''}`}
                            />
                            {errors.startDate && (
                                <span className="error-message">{errors.startDate}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="endDate" className="form-label">
                                Date de fin
                            </label>
                            <input
                                type="month"
                                id="endDate"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                className={`form-input ${errors.endDate ? 'error' : ''}`}
                                disabled={formData.current}
                            />
                            {errors.endDate && (
                                <span className="error-message">{errors.endDate}</span>
                            )}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-checkbox">
                            <input
                                type="checkbox"
                                name="current"
                                checked={formData.current}
                                onChange={handleChange}
                            />
                            <span>Poste actuel</span>
                        </label>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description" className="form-label">
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="form-textarea"
                            placeholder="Décrivez vos responsabilités et missions principales..."
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Réalisations</label>
                        <div className="achievements-input">
                            <input
                                type="text"
                                value={achievementInput}
                                onChange={(e) => setAchievementInput(e.target.value)}
                                className="form-input"
                                placeholder="Ajouter une réalisation..."
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addAchievement();
                                    }
                                }}
                            />
                            <button
                                type="button"
                                onClick={addAchievement}
                                className="btn btn-secondary"
                            >
                                ➕ Ajouter
                            </button>
                        </div>
                        <div className="achievements-list">
                            {formData.achievements.map((achievement, index) => (
                                <div key={index} className="achievement-item">
                                    <span>{achievement}</span>
                                    <button
                                        type="button"
                                        onClick={() => removeAchievement(index)}
                                        className="btn btn-sm btn-danger"
                                    >
                                        ❌
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary">
                            💾 {editingIndex >= 0 ? 'Modifier' : 'Ajouter'}
                        </button>
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="btn btn-secondary"
                        >
                            ❌ Annuler
                        </button>
                    </div>
                </form>
            )}

            <div className="form-tips">
                <h3>💡 Conseils</h3>
                <ul>
                    <li>Commencez par votre expérience la plus récente</li>
                    <li>Utilisez des verbes d'action pour décrire vos réalisations</li>
                    <li>Quantifiez vos résultats quand c'est possible</li>
                    <li>Adaptez le contenu au poste visé</li>
                </ul>
            </div>
        </div>
    );
};

export default ExperienceForm;
