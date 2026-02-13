import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function ProgramForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        cycle: '1er cycle',
        diplome: '',
        description: ''
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                cycle: item.cycle || '1er cycle',
                diplome: item.diplome || '',
                description: item.description || ''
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
                ? `${API_BASE_URL}/api/programmes/${item.id}`
                : `${API_BASE_URL}/api/programmes`;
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
            <div className="col-md-4">
                <label className="form-label fw-bold">Cycle</label>
                <select name="cycle" className="form-select" value={formData.cycle} onChange={handleChange} required>
                    <option value="1er cycle">1er cycle (Licence)</option>
                    <option value="Cycle supérieur">Cycle supérieur (Master/Doctorat)</option>
                </select>
            </div>
            <div className="col-md-8">
                <label className="form-label fw-bold">Nom du diplôme</label>
                <input type="text" name="diplome" className="form-control" placeholder="Ex: Licence en Mathématiques" value={formData.diplome} onChange={handleChange} required />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Description du programme</label>
                <textarea name="description" className="form-control" rows="5" value={formData.description} onChange={handleChange} required></textarea>
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end pt-3 border-top">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter le programme')}
                </button>
            </div>
        </form>
    );
}
