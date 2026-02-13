import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function LaboratoireForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        libelle: '',
        coordinateur: '',
        SIGLE: '',
        email_coordinateur: ''
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                libelle: item.libelle || '',
                coordinateur: item.coordinateur || '',
                SIGLE: item.SIGLE || '',
                email_coordinateur: item.email_coordinateur || ''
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
                ? `${API_BASE_URL}/api/laboratoire/${item.id}`
                : `${API_BASE_URL}/api/laboratoire`;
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
            <div className="col-md-8">
                <label className="form-label fw-bold">Nom du laboratoire</label>
                <input type="text" name="libelle" className="form-control" placeholder="Ex: Laboratoire de Mathématiques Appliquées" value={formData.libelle} onChange={handleChange} required />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Sigle</label>
                <input type="text" name="SIGLE" className="form-control" placeholder="Ex: LMA" value={formData.SIGLE} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Coordinateur</label>
                <input type="text" name="coordinateur" className="form-control" placeholder="Nom du coordinateur" value={formData.coordinateur} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Email du coordinateur</label>
                <input type="email" name="email_coordinateur" className="form-control" placeholder="email@exemple.com" value={formData.email_coordinateur} onChange={handleChange} />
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
