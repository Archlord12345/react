import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function BrochureForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        libelle: '',
        description: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                libelle: item.libelle || '',
                description: item.description || ''
            });
        }
    }, [item]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append('libelle', formData.libelle);
        data.append('description', formData.description);
        if (file) data.append('document', file);

        try {
            const url = item
                ? `${API_BASE_URL}/api/brochures/${item.id}`
                : `${API_BASE_URL}/api/brochures`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, { method, body: data });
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
                <label className="form-label fw-bold">Nom de la brochure</label>
                <input type="text" name="libelle" className="form-control" value={formData.libelle} onChange={handleChange} required />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Description</label>
                <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleChange} required></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Fichier (PDF recommandé)</label>
                <input type="file" className="form-control" onChange={handleFileChange} accept=".pdf,.doc,.docx" />
                {item && item.document && <p className="small text-muted mt-2">Fichier actuel : {item.document}</p>}
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end pt-3 border-top">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter la brochure')}
                </button>
            </div>
        </form>
    );
}
