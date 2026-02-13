import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function CursusForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        niveau: '',
        matieres: '',
        type: 'fondamentale'
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                niveau: item.niveau || '',
                matieres: item.matieres || '',
                type: item.type || 'fondamentale'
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
                ? `${API_BASE_URL}/api/cursus/${item.id}`
                : `${API_BASE_URL}/api/cursus`;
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
            <div className="col-md-6">
                <label className="form-label fw-bold">Niveau</label>
                <select name="niveau" className="form-select" value={formData.niveau} onChange={handleChange} required>
                    <option value="">Sélectionner...</option>
                    <option value="Licence 1">Licence 1</option>
                    <option value="Licence 2">Licence 2</option>
                    <option value="Licence 3">Licence 3</option>
                    <option value="Master 1">Master 1</option>
                    <option value="Master 2">Master 2</option>
                    <option value="Doctorat">Doctorat</option>
                </select>
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Type</label>
                <select name="type" className="form-select" value={formData.type} onChange={handleChange}>
                    <option value="fondamentale">Fondamentale</option>
                    <option value="transversale">Transversale</option>
                    <option value="optionnelle">Optionnelle</option>
                </select>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Matières (séparées par des virgules)</label>
                <textarea name="matieres" className="form-control" rows="4" placeholder="Ex: Algèbre, Analyse, Probabilités..." value={formData.matieres} onChange={handleChange}></textarea>
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end pt-3 border-top">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter')}
                </button>
            </div>
        </form>
    );
}
