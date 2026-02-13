import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function ArticleForm({ article, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        titre_fr: '',
        titre_en: '',
        resume_fr: '',
        resume_en: '',
        rubriques: 'Actualité',
        categorie: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const { notify } = useToast();

    useEffect(() => {
        if (article) {
            setFormData({
                titre_fr: article.titre_fr || '',
                titre_en: article.titre_en || '',
                resume_fr: article.resume_fr || '',
                resume_en: article.resume_en || '',
                rubriques: article.rubrique || 'Actualité',
                categorie: article.categorie || ''
            });
            setPreview(article.couverture ? `${API_BASE_URL}/${article.couverture}` : null);
        }
    }, [article]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (file) data.append('couverture', file);

        try {
            const url = article
                ? `${API_BASE_URL}/api/articles/${article.id}`
                : `${API_BASE_URL}/api/articles`;
            const method = article ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                body: data
            });

            if (response.ok) {
                onSuccess();
            } else {
                const errorData = await response.json();
                notify(errorData.error || 'Une erreur est survenue', 'error');
            }
        } catch (err) {
            console.error('Submit error:', err);
            notify('Erreur de connexion', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-4">
            <div className="col-md-6">
                <label className="form-label fw-bold">Titre (FR)</label>
                <input
                    type="text"
                    name="titre_fr"
                    className="form-control"
                    value={formData.titre_fr}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Titre (EN)</label>
                <input
                    type="text"
                    name="titre_en"
                    className="form-control"
                    value={formData.titre_en}
                    onChange={handleChange}
                />
            </div>

            <div className="col-md-6">
                <label className="form-label fw-bold">Rubrique</label>
                <select
                    name="rubriques"
                    className="form-select"
                    value={formData.rubriques}
                    onChange={handleChange}
                >
                    <option value="Actualité">Actualité</option>
                    <option value="Événement">Événement</option>
                    <option value="Babillard">Babillard</option>
                </select>
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Catégorie / Mot-clé</label>
                <input
                    type="text"
                    name="categorie"
                    className="form-control"
                    placeholder="Ex: Examens, Recherche..."
                    value={formData.categorie}
                    onChange={handleChange}
                />
            </div>

            <div className="col-12">
                <label className="form-label fw-bold">Résumé (FR)</label>
                <textarea
                    name="resume_fr"
                    className="form-control"
                    rows="4"
                    value={formData.resume_fr}
                    onChange={handleChange}
                    required
                ></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Résumé (EN)</label>
                <textarea
                    name="resume_en"
                    className="form-control"
                    rows="4"
                    value={formData.resume_en}
                    onChange={handleChange}
                ></textarea>
            </div>

            <div className="col-12">
                <label className="form-label fw-bold">Image de couverture</label>
                <div className="d-flex align-items-start gap-4">
                    {preview && (
                        <img
                            src={preview}
                            alt="Preview"
                            className="rounded shadow-sm"
                            style={{ width: '200px', height: '120px', objectFit: 'cover' }}
                        />
                    )}
                    <div className="flex-grow-1">
                        <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                        <p className="text-muted small mt-2">Format recommandé : 1200x600px. Max 5MB.</p>
                    </div>
                </div>
            </div>

            <div className="col-12 mt-5 pt-3 border-top d-flex gap-3 justify-content-end">
                <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Annuler
                </button>
                <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-5"
                    disabled={loading}
                >
                    {loading ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span>Enregistrement...</>
                    ) : (
                        article ? 'Mettre à jour' : 'Créer l\'article'
                    )}
                </button>
            </div>
        </form>
    );
}
