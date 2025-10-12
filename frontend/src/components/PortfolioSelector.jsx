import React, { useState, useEffect } from 'react';

const PortfolioSelector = ({ portfolio, onUpdate }) => {
    const [portfolioList, setPortfolioList] = useState(portfolio || []);
    const [isAdding, setIsAdding] = useState(false);
    const [editingIndex, setEditingIndex] = useState(-1);

    useEffect(() => {
        setPortfolioList(portfolio || []);
    }, [portfolio]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        url: '',
        githubUrl: '',
        thumbnail: '',
        technologies: [],
        category: '',
        featured: false
    });

    const [errors, setErrors] = useState({});
    const [technologyInput, setTechnologyInput] = useState('');

    const portfolioCategories = [
        'Application Web',
        'Application Mobile',
        'Site Web',
        'API/Backend',
        'Design UI/UX',
        'Jeu Vidéo',
        'Script/Automatisation',
        'Data Science',
        'Autres'
    ];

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
            newErrors.title = 'Le titre est requis';
        }

        if (!formData.description.trim()) {
            newErrors.description = 'La description est requise';
        }

        if (formData.url && !/^https?:\/\/.+/.test(formData.url)) {
            newErrors.url = 'L\'URL doit commencer par http:// ou https://';
        }

        if (formData.githubUrl && !/^https?:\/\/.+/.test(formData.githubUrl)) {
            newErrors.githubUrl = 'L\'URL GitHub doit commencer par http:// ou https://';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            const newPortfolio = [...portfolioList];
            
            if (editingIndex >= 0) {
                newPortfolio[editingIndex] = { ...formData };
            } else {
                newPortfolio.push({ ...formData });
            }
            
            setPortfolioList(newPortfolio);
            onUpdate(newPortfolio);
            
            // Reset form
            setFormData({
                title: '',
                description: '',
                url: '',
                githubUrl: '',
                thumbnail: '',
                technologies: [],
                category: '',
                featured: false
            });
            setErrors({});
            setIsAdding(false);
            setEditingIndex(-1);
        }
    };

    const handleEdit = (index) => {
        setFormData(portfolioList[index]);
        setEditingIndex(index);
        setIsAdding(true);
    };

    const handleDelete = (index) => {
        const newPortfolio = portfolioList.filter((_, i) => i !== index);
        setPortfolioList(newPortfolio);
        onUpdate(newPortfolio);
    };

    const handleCancel = () => {
        setFormData({
            title: '',
            description: '',
            url: '',
            githubUrl: '',
            thumbnail: '',
            technologies: [],
            category: '',
            featured: false
        });
        setErrors({});
        setIsAdding(false);
        setEditingIndex(-1);
    };

    const addTechnology = () => {
        if (technologyInput.trim()) {
            setFormData(prev => ({
                ...prev,
                technologies: [...prev.technologies, technologyInput.trim()]
            }));
            setTechnologyInput('');
        }
    };

    const removeTechnology = (index) => {
        setFormData(prev => ({
            ...prev,
            technologies: prev.technologies.filter((_, i) => i !== index)
        }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setFormData(prev => ({
                    ...prev,
                    thumbnail: event.target.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const groupedPortfolio = portfolioList.reduce((acc, work) => {
        const category = work.category || 'Non catégorisé';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(work);
        return acc;
    }, {});

    return (
        <div className="portfolio-form">
            <div className="form-header">
                <h2>Portfolio</h2>
                <p>Présentez vos projets et réalisations</p>
            </div>

            <div className="portfolio-list">
                {Object.keys(groupedPortfolio).map(category => (
                    <div key={category} className="portfolio-category">
                        <h3 className="category-title">{category}</h3>
                        <div className="portfolio-grid">
                            {groupedPortfolio[category].map((work, index) => (
                                <div key={index} className={`portfolio-item ${work.featured ? 'featured' : ''}`}>
                                    {work.thumbnail && (
                                        <div className="portfolio-thumbnail">
                                            <img src={work.thumbnail} alt={work.title} />
                                        </div>
                                    )}
                                    <div className="portfolio-content">
                                        <h4 className="portfolio-title">
                                            {work.title}
                                            {work.featured && <span className="featured-badge">⭐</span>}
                                        </h4>
                                        <p className="portfolio-description">{work.description}</p>
                                        {work.technologies && work.technologies.length > 0 && (
                                            <div className="portfolio-technologies">
                                                {work.technologies.map((tech, idx) => (
                                                    <span key={idx} className="technology-tag">
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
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
                                    <div className="portfolio-actions">
                                        <button
                                            onClick={() => handleEdit(portfolioList.indexOf(work))}
                                            className="btn btn-sm btn-secondary"
                                        >
                                            ✏️ Modifier
                                        </button>
                                        <button
                                            onClick={() => handleDelete(portfolioList.indexOf(work))}
                                            className="btn btn-sm btn-danger"
                                        >
                                            🗑️ Supprimer
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {portfolioList.length === 0 && (
                    <div className="empty-state">
                        <p>Aucun projet ajouté pour le moment.</p>
                    </div>
                )}
            </div>

            {!isAdding && (
                <button
                    onClick={() => setIsAdding(true)}
                    className="btn btn-primary"
                >
                    ➕ Ajouter un projet
                </button>
            )}

            {isAdding && (
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-header">
                        <h3>{editingIndex >= 0 ? 'Modifier le projet' : 'Nouveau projet'}</h3>
                    </div>

                    <div className="form-group">
                        <label htmlFor="title" className="form-label">
                            Titre du projet <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className={`form-input ${errors.title ? 'error' : ''}`}
                            placeholder="Application E-commerce"
                        />
                        {errors.title && (
                            <span className="error-message">{errors.title}</span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="category" className="form-label">
                            Catégorie
                        </label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="form-select"
                        >
                            <option value="">Sélectionner une catégorie</option>
                            {portfolioCategories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description" className="form-label">
                            Description <span className="required">*</span>
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className={`form-textarea ${errors.description ? 'error' : ''}`}
                            placeholder="Décrivez votre projet, les fonctionnalités, les défis relevés..."
                            rows={4}
                        />
                        {errors.description && (
                            <span className="error-message">{errors.description}</span>
                        )}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="url" className="form-label">
                                URL du projet
                            </label>
                            <input
                                type="url"
                                id="url"
                                name="url"
                                value={formData.url}
                                onChange={handleChange}
                                className={`form-input ${errors.url ? 'error' : ''}`}
                                placeholder="https://mon-projet.com"
                            />
                            {errors.url && (
                                <span className="error-message">{errors.url}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="githubUrl" className="form-label">
                                URL GitHub
                            </label>
                            <input
                                type="url"
                                id="githubUrl"
                                name="githubUrl"
                                value={formData.githubUrl}
                                onChange={handleChange}
                                className={`form-input ${errors.githubUrl ? 'error' : ''}`}
                                placeholder="https://github.com/user/repo"
                            />
                            {errors.githubUrl && (
                                <span className="error-message">{errors.githubUrl}</span>
                            )}
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="thumbnail" className="form-label">
                            Image de présentation
                        </label>
                        <input
                            type="file"
                            id="thumbnail"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="form-input"
                        />
                        {formData.thumbnail && (
                            <div className="thumbnail-preview">
                                <img src={formData.thumbnail} alt="Aperçu" />
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Technologies utilisées</label>
                        <div className="technologies-input">
                            <input
                                type="text"
                                value={technologyInput}
                                onChange={(e) => setTechnologyInput(e.target.value)}
                                className="form-input"
                                placeholder="React, Node.js, MongoDB..."
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addTechnology();
                                    }
                                }}
                            />
                            <button
                                type="button"
                                onClick={addTechnology}
                                className="btn btn-secondary"
                            >
                                ➕ Ajouter
                            </button>
                        </div>
                        <div className="technologies-list">
                            {formData.technologies.map((tech, index) => (
                                <div key={index} className="technology-item">
                                    <span>{tech}</span>
                                    <button
                                        type="button"
                                        onClick={() => removeTechnology(index)}
                                        className="btn btn-sm btn-danger"
                                    >
                                        ❌
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-checkbox">
                            <input
                                type="checkbox"
                                name="featured"
                                checked={formData.featured}
                                onChange={handleChange}
                            />
                            <span>Projet mis en avant</span>
                        </label>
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
                    <li>Choisissez vos meilleurs projets pour impressionner</li>
                    <li>Ajoutez des images de qualité pour attirer l'attention</li>
                    <li>Décrivez clairement votre rôle et vos contributions</li>
                    <li>Mentionnez les technologies et outils utilisés</li>
                    <li>Incluez des liens vers le projet et le code source</li>
                </ul>
            </div>
        </div>
    );
};

export default PortfolioSelector;
