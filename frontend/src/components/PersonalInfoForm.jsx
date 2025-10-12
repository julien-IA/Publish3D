import React, { useState, useEffect } from 'react';

const PersonalInfoForm = ({ personalInfo, onUpdate }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        location: '',
        website: '',
        summary: '',
        ...personalInfo
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            ...personalInfo
        }));
    }, [personalInfo]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'Le prénom est requis';
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Le nom est requis';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'L\'email est requis';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'L\'email n\'est pas valide';
        }

        if (formData.phone && !/^[\+]?[0-9\s\-\(\)]{10,}$/.test(formData.phone)) {
            newErrors.phone = 'Le numéro de téléphone n\'est pas valide';
        }

        if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
            newErrors.website = 'L\'URL du site web doit commencer par http:// ou https://';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            onUpdate(formData);
        }
    };

    const handleBlur = () => {
        validateForm();
    };

    return (
        <div className="personal-info-form">
            <div className="form-header">
                <h2>Informations personnelles</h2>
                <p>Renseignez vos informations de base pour votre CV</p>
            </div>

            <form onSubmit={handleSubmit} className="form">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="firstName" className="form-label">
                            Prénom <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`form-input ${errors.firstName ? 'error' : ''}`}
                            placeholder="Votre prénom"
                        />
                        {errors.firstName && (
                            <span className="error-message">{errors.firstName}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="lastName" className="form-label">
                            Nom <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`form-input ${errors.lastName ? 'error' : ''}`}
                            placeholder="Votre nom"
                        />
                        {errors.lastName && (
                            <span className="error-message">{errors.lastName}</span>
                        )}
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="email" className="form-label">
                            Email <span className="required">*</span>
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`form-input ${errors.email ? 'error' : ''}`}
                            placeholder="votre.email@exemple.com"
                        />
                        {errors.email && (
                            <span className="error-message">{errors.email}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="phone" className="form-label">
                            Téléphone
                        </label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`form-input ${errors.phone ? 'error' : ''}`}
                            placeholder="+33 1 23 45 67 89"
                        />
                        {errors.phone && (
                            <span className="error-message">{errors.phone}</span>
                        )}
                    </div>
                </div>

                <div className="form-row">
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

                    <div className="form-group">
                        <label htmlFor="website" className="form-label">
                            Site web
                        </label>
                        <input
                            type="url"
                            id="website"
                            name="website"
                            value={formData.website}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`form-input ${errors.website ? 'error' : ''}`}
                            placeholder="https://votre-site.com"
                        />
                        {errors.website && (
                            <span className="error-message">{errors.website}</span>
                        )}
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="summary" className="form-label">
                        Résumé professionnel
                    </label>
                    <textarea
                        id="summary"
                        name="summary"
                        value={formData.summary}
                        onChange={handleChange}
                        className="form-textarea"
                        placeholder="Décrivez brièvement votre profil professionnel, vos compétences clés et vos objectifs de carrière..."
                        rows={4}
                    />
                    <div className="form-help">
                        {formData.summary.length}/500 caractères
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                        💾 Sauvegarder
                    </button>
                </div>
            </form>

            <div className="form-tips">
                <h3>💡 Conseils</h3>
                <ul>
                    <li>Utilisez un email professionnel</li>
                    <li>Le résumé doit être concis et percutant</li>
                    <li>Incluez votre localisation pour les emplois locaux</li>
                    <li>Vérifiez que tous les liens fonctionnent</li>
                </ul>
            </div>
        </div>
    );
};

export default PersonalInfoForm;
