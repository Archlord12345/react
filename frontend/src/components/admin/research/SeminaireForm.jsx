import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function SeminaireForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        titre: '',
        date_evenement: '',
        lieu: '',
        description: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            // Convertir le timestamp en format date HTML (AAAA-MM-JJ)
            let dateVal = '';
            if (item.date_evenement) {
                const d = new Date(parseFloat(item.date_evenement));
                if (!isNaN(d.getTime())) {
                    dateVal = d.toISOString().split('T')[0];
                }
            }

            setFormData({
                titre: item.titre || '',
                date_evenement: dateVal,
                lieu: item.lieu || '',
                description: item.description || ''
            });
            setPreview(item.image ? `${API_BASE_URL}/${item.image}` : null);
        }
    }, [item]);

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
        // Convertir la date en timestamp millisecondes pour le backend
        const timestamp = new Date(formData.date_evenement).getTime();

        data.append('titre', formData.titre);
        data.append('date_evenement', timestamp);
        data.append('lieu', formData.lieu);
        data.append('description', formData.description);
        if (file) data.append('image', file);

        try {
            const url = item
                ? `${API_BASE_URL}/api/recherche/seminaires/${item.id}`
                : `${API_BASE_URL}/api/recherche/seminaires`;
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
            <div className="col-md-8">
                <label className="form-label fw-bold">Titre du séminaire</label>
                <input type="text" name="titre" className="form-control" value={formData.titre} onChange={handleChange} required />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Date de l'événement</label>
                <input type="date" name="date_evenement" className="form-control" value={formData.date_evenement} onChange={handleChange} required />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Lieu</label>
                <input type="text" name="lieu" className="form-control" placeholder="Ex: Salle S001, Amphi 700..." value={formData.lieu} onChange={handleChange} required />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Description</label>
                <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleChange}></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Image / Affiche (Optionnel)</label>
                <div className="d-flex align-items-start gap-4">
                    {preview && <img src={preview} alt="" className="rounded shadow-sm border" style={{ width: '150px' }} />}
                    <div className="flex-grow-1">
                        <input type="file" className="form-control" onChange={handleFileChange} />
                    </div>
                </div>
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Programmer')}
                </button>
            </div>
        </form>
    );
}
