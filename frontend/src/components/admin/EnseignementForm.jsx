import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function EnseignementForm({ item, personnels, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        libelle: '',
        id_enseignant: ''
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                libelle: item.libelle || '',
                id_enseignant: item.id_enseignant || ''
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
                ? `${API_BASE_URL}/api/enseignement/${item.id}`
                : `${API_BASE_URL}/api/enseignement`;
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
                <label className="form-label fw-bold">Enseignant</label>
                <select name="id_enseignant" className="form-select" value={formData.id_enseignant} onChange={handleChange} required>
                    <option value="">Sélectionner un enseignant...</option>
                    {personnels.map(p => (
                        <option key={p.id} value={p.id}>{p.nom} ({p.grade})</option>
                    ))}
                </select>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Matière / Cours enseigné</label>
                <input type="text" name="libelle" className="form-control" placeholder="Ex: Analyse Complexe, Algèbre..." value={formData.libelle} onChange={handleChange} required />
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
