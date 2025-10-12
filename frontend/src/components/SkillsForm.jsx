import React, { useState, useEffect } from 'react';

const SkillsForm = ({ skills, onUpdate }) => {
    const [skillsList, setSkillsList] = useState(skills || []);
    const [isAdding, setIsAdding] = useState(false);
    const [editingIndex, setEditingIndex] = useState(-1);

    useEffect(() => {
        setSkillsList(skills || []);
    }, [skills]);

    const [formData, setFormData] = useState({
        name: '',
        level: 0,
        category: '',
        description: ''
    });

    const [errors, setErrors] = useState({});

    const skillCategories = [
        'Langages de programmation',
        'Frameworks et bibliothèques',
        'Bases de données',
        'Outils de développement',
        'Design et UI/UX',
        'Gestion de projet',
        'Langues',
        'Soft skills',
        'Autres'
    ];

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

        if (!formData.name.trim()) {
            newErrors.name = 'Le nom de la compétence est requis';
        }

        if (formData.level < 0 || formData.level > 100) {
            newErrors.level = 'Le niveau doit être entre 0 et 100';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            const newSkills = [...skillsList];
            
            if (editingIndex >= 0) {
                newSkills[editingIndex] = { ...formData };
            } else {
                newSkills.push({ ...formData });
            }
            
            setSkillsList(newSkills);
            onUpdate(newSkills);
            
            // Reset form
            setFormData({
                name: '',
                level: 0,
                category: '',
                description: ''
            });
            setErrors({});
            setIsAdding(false);
            setEditingIndex(-1);
        }
    };

    const handleEdit = (index) => {
        setFormData(skillsList[index]);
        setEditingIndex(index);
        setIsAdding(true);
    };

    const handleDelete = (index) => {
        const newSkills = skillsList.filter((_, i) => i !== index);
        setSkillsList(newSkills);
        onUpdate(newSkills);
    };

    const handleCancel = () => {
        setFormData({
            name: '',
            level: 0,
            category: '',
            description: ''
        });
        setErrors({});
        setIsAdding(false);
        setEditingIndex(-1);
    };

    const getLevelLabel = (level) => {
        if (level >= 90) return 'Expert';
        if (level >= 70) return 'Avancé';
        if (level >= 50) return 'Intermédiaire';
        if (level >= 30) return 'Débutant';
        return 'Novice';
    };

    const getLevelColor = (level) => {
        if (level >= 90) return '#28a745';
        if (level >= 70) return '#17a2b8';
        if (level >= 50) return '#ffc107';
        if (level >= 30) return '#fd7e14';
        return '#dc3545';
    };

    const groupedSkills = skillsList.reduce((acc, skill) => {
        const category = skill.category || 'Non catégorisé';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(skill);
        return acc;
    }, {});

    return (
        <div className="skills-form">
            <div className="form-header">
                <h2>Compétences</h2>
                <p>Listez vos compétences techniques et professionnelles</p>
            </div>

            <div className="skills-list">
                {Object.keys(groupedSkills).map(category => (
                    <div key={category} className="skills-category">
                        <h3 className="category-title">{category}</h3>
                        <div className="skills-grid">
                            {groupedSkills[category].map((skill, index) => (
                                <div key={index} className="skill-item">
                                    <div className="skill-content">
                                        <h4 className="skill-name">{skill.name}</h4>
                                        {skill.description && (
                                            <p className="skill-description">{skill.description}</p>
                                        )}
                                        {skill.level > 0 && (
                                            <div className="skill-level">
                                                <div className="skill-bar">
                                                    <div 
                                                        className="skill-progress" 
                                                        style={{ 
                                                            width: `${skill.level}%`,
                                                            backgroundColor: getLevelColor(skill.level)
                                                        }}
                                                    />
                                                </div>
                                                <span className="skill-label">
                                                    {getLevelLabel(skill.level)} ({skill.level}%)
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="skill-actions">
                                        <button
                                            onClick={() => handleEdit(skillsList.indexOf(skill))}
                                            className="btn btn-sm btn-secondary"
                                        >
                                            ✏️ Modifier
                                        </button>
                                        <button
                                            onClick={() => handleDelete(skillsList.indexOf(skill))}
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

                {skillsList.length === 0 && (
                    <div className="empty-state">
                        <p>Aucune compétence ajoutée pour le moment.</p>
                    </div>
                )}
            </div>

            {!isAdding && (
                <button
                    onClick={() => setIsAdding(true)}
                    className="btn btn-primary"
                >
                    ➕ Ajouter une compétence
                </button>
            )}

            {isAdding && (
                <form onSubmit={handleSubmit} className="form">
                    <div className="form-header">
                        <h3>{editingIndex >= 0 ? 'Modifier la compétence' : 'Nouvelle compétence'}</h3>
                    </div>

                    <div className="form-group">
                        <label htmlFor="name" className="form-label">
                            Nom de la compétence <span className="required">*</span>
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`form-input ${errors.name ? 'error' : ''}`}
                            placeholder="JavaScript, React, Python..."
                        />
                        {errors.name && (
                            <span className="error-message">{errors.name}</span>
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
                            {skillCategories.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="level" className="form-label">
                            Niveau ({formData.level}% - {getLevelLabel(formData.level)})
                        </label>
                        <input
                            type="range"
                            id="level"
                            name="level"
                            min="0"
                            max="100"
                            value={formData.level}
                            onChange={handleChange}
                            className="form-range"
                        />
                        <div className="level-labels">
                            <span>Novice</span>
                            <span>Débutant</span>
                            <span>Intermédiaire</span>
                            <span>Avancé</span>
                            <span>Expert</span>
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
                            placeholder="Décrivez votre expérience avec cette compétence, les projets réalisés..."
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
                    <li>Listez les compétences pertinentes pour votre domaine</li>
                    <li>Évaluez honnêtement votre niveau de maîtrise</li>
                    <li>Organisez par catégories pour une meilleure lisibilité</li>
                    <li>Mentionnez les certifications ou formations liées</li>
                </ul>
            </div>
        </div>
    );
};

export default SkillsForm;
