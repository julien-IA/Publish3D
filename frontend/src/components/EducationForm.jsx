import React, { useState, useEffect } from 'react';

const EducationForm = ({ education, onUpdate }) => {
    const [educationList, setEducationList] = useState(education || []);
    const [isAdding, setIsAdding] = useState(false);
    const [editingIndex, setEditingIndex] = useState(-1);

    useEffect(() => {
        setEducationList(education || []);
    }, [education]);

    const [formData, setFormData] = useState({
        degree: '',
        institution: '',
        location: '',
        startDate: '',
        endDate: '',
        description: '',
        gpa: '',
        honors: ''
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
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

        if (!formData.degree.trim()) {
            newErrors.degree = 'Le diplôme est requis';
        }

        if (!formData.institution.trim()) {
            newErrors.institution = 'L\'établissement est requis';
        }

        if (!formData.startDate) {
            newErrors.startDate = 'La date de début est requise';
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
            const newEducation = [...educationList];
            
            if (editingIndex >= 0) {
                newEducation[editingIndex] = { ...formData };
            } else {
                newEducation.push({ ...formData });
            }
            
            setEducationList(newEducation);
            onUpdate(newEducation);
            
            // Reset form
            setFormData({
                degree: '',
                institution: '',
                location: '',
                startDate: '',
                endDate: '',
                description: '',
                gpa: '',
                honors: ''
            });
            setErrors({});
            setIsAdding(false);
            setEditingIndex(-1);
        }
    };

    const handleEdit = (index) => {
        setFormData(educationList[index]);
        setEditingIndex(index);
        setIsAdding(true);
    };

    const handleDelete = (index) => {
        const newEducation = educationList.filter((_, i) => i !== index);
        setEducationList(newEducation);
        onUpdate(newEducation);
    };

    const handleCancel = () => {
        setFormData({
            degree: '',
            institution: '',
            location: '',
            startDate: '',
            endDate: '',
            description: '',
            gpa: '',
            honors: ''
        });
        setErrors({});
        setIsAdding(false);
        setEditingIndex(-1);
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
        <div className="education-form">
            <div className="form-header">
                <h2>Formation</h2>
                <p>Ajoutez vos diplômes et formations</p>
            </div>

            <div className="education-list">
                {educationList.map((edu, index) => (
                    <div key={index} className="education-item">
                        <div className="education-content">
                            <h3 className="education-degree">{edu.degree}</h3>
                            <div className="education-details">
                                <span className="education-institution">{edu.institution}</span>
                                {edu.location && (
                                    <span className="education-location"> • {edu.location}</span>
                                )}
                            </div>
                            <div className="education-dates">
                                {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Présent'}
                            </div>
                            {edu.description && (
                                <p className="education-description">{edu.description}</p>
                            )}
                        </div>
                        <div className="education-actions">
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

                {educationList.length === 0 && (
                    <div className="empty-state">
                        <p>Aucune formation ajoutée pour le moment.</p>
                    </div>
                )}
            </div>

            {!isAdding && (
                <button
                    onClick={() => setIsAdding(true)}
                    className="btn btn-primary"
                >
                    ➕ Ajouter une formation
                </button>
            )}

            {isAdding && (
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-header">
                        <h3>{editingIndex >= 0 ? 'Modifier la formation' : 'Nouvelle formation'}</h3>
                    </div>

                    <div className="form-group">
                        <label htmlFor="degree" className="form-label">
                            Diplôme <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="degree"
                            name="degree"
                            value={formData.degree}
                            onChange={handleChange}
                            className={`form-input ${errors.degree ? 'error' : ''}`}
                            placeholder="Master en Informatique"
                        />
                        {errors.degree && (
                            <span className="error-message">{errors.degree}</span>
                        )}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="institution" className="form-label">
                                Établissement <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="institution"
                                name="institution"
                                value={formData.institution}
                                onChange={handleChange}
                                className={`form-input ${errors.institution ? 'error' : ''}`}
                                placeholder="Université de Paris"
                            />
                            {errors.institution && (
                                <span className="error-message">{errors.institution}</span>
                            )}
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
                            />
                            {errors.endDate && (
                                <span className="error-message">{errors.endDate}</span>
                            )}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="gpa" className="form-label">
                                Note moyenne
                            </label>
                            <input
                                type="text"
                                id="gpa"
                                name="gpa"
                                value={formData.gpa}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="15.5/20 ou 3.8/4.0"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="honors" className="form-label">
                                Distinctions
                            </label>
                            <input
                                type="text"
                                id="honors"
                                name="honors"
                                value={formData.honors}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Mention Très Bien, Summa Cum Laude"
                            />
                        </div>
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
                            placeholder="Décrivez votre formation, les cours suivis, les projets réalisés..."
                            rows={3}
                        />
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
                    <li>Commencez par votre formation la plus récente</li>
                    <li>Incluez les formations pertinentes pour votre domaine</li>
                    <li>Mentionnez les distinctions et mentions obtenues</li>
                    <li>Décrivez les projets ou travaux importants</li>
                </ul>
            </div>
        </div>
    );
};

export default EducationForm;
