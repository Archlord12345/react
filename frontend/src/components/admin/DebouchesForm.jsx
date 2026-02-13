import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function DebouchesForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        diplome_requis: '',
        intitule: ''
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                diplome_requis: item.diplome_requis || '',
                intitule: item.intitule || ''
            });
        }
    }, [item]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);

        try {
            const url = item
                ? `${API_BASE_URL}/api/debouches/${item.id}`
                : `${API_BASE_URL}/api/debouches`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                onSuccess();
            } else {
                notify("Erreur lors de l'enregistrement", 'error');
            }
        } catch (error) {
            console.error(error);
            notify('Erreur de connexion', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-4">
            <div className="col-md-6">
                <label className="form-label fw-bold">Diplome requis</label>
                <select
                    name="diplome_requis"
                    className="form-select"
                    value={formData.diplome_requis}
                    onChange={handleChange}
                    required
                >
                    <option value="">Selectionner...</option>
                    <option value="Licence">Licence</option>
                    <option value="Master">Master</option>
                    <option value="Doctorat">Doctorat</option>
                </select>
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Intitule du debouche</label>
                <input
                    type="text"
                    name="intitule"
                    className="form-control"
                    placeholder="Ex: Data Scientist, Actuaire..."
                    value={formData.intitule}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end pt-3 border-top">
                <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={onCancel}
                >
                    Annuler
                </button>
                <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-5"
                    disabled={loading}
                >
                    {loading ? 'Envoi...' : item ? 'Mettre a jour' : 'Ajouter'}
                </button>
            </div>
        </form>
    );
}
