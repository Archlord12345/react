import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function PublicationForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        titre: '',
        auteur: '',
        annee: new Date().getFullYear(),
        journal: '',
        lien: '#'
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                titre: item.titre || '',
                auteur: item.auteur || '',
                annee: item.annee || new Date().getFullYear(),
                journal: item.journal || '',
                lien: item.lien || '#'
            });
        }
    }, [item]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = item
                ? `${API_BASE_URL}/api/recherche/publications/${item.id}`
                : `${API_BASE_URL}/api/recherche/publications`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) onSuccess();
            else notify('Erreur lors de l\'enregistrement', 'error');
        } catch (err) {
            console.error(err);
            notify('Erreur de connexion', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-4">
            <div className="col-12">
                <label className="form-label fw-bold">Titre de la publication</label>
                <input type="text" name="titre" className="form-control" value={formData.titre} onChange={handleChange} required />
            </div>
            <div className="col-md-8">
                <label className="form-label fw-bold">Auteur(s)</label>
                <input type="text" name="auteur" className="form-control" placeholder="Nom des auteurs..." value={formData.auteur} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Année</label>
                <input type="number" name="annee" className="form-control" value={formData.annee} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Journal / Revue</label>
                <input type="text" name="journal" className="form-control" value={formData.journal} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Lien (DOI, PDF, etc.)</label>
                <input type="text" name="lien" className="form-control" value={formData.lien} onChange={handleChange} />
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter')}
                </button>
            </div>
        </form>
    );
}
