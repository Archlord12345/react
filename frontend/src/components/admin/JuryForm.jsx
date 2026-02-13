import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function JuryForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        libelle: '',
        president: '',
        vice_president: '',
        rapporteur: ''
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                libelle: item.libelle || '',
                president: item.president || '',
                vice_president: item.vice_president || '',
                rapporteur: item.rapporteur || ''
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
                ? `${API_BASE_URL}/api/jury/${item.id}`
                : `${API_BASE_URL}/api/jury`;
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
                <label className="form-label fw-bold">Libellé du jury</label>
                <input type="text" name="libelle" className="form-control" placeholder="Ex: Jury de Licence 2024" value={formData.libelle} onChange={handleChange} required />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Président</label>
                <input type="text" name="president" className="form-control" placeholder="Nom du président" value={formData.president} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Vice-Président</label>
                <input type="text" name="vice_president" className="form-control" placeholder="Nom du vice-président" value={formData.vice_president} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Rapporteur</label>
                <input type="text" name="rapporteur" className="form-control" placeholder="Nom du rapporteur" value={formData.rapporteur} onChange={handleChange} />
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
