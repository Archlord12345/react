import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function AxeForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        titre_fr: '',
        titre_en: '',
        description_fr: '',
        description_en: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                titre_fr: item.titre_fr || '',
                titre_en: item.titre_en || '',
                description_fr: item.description_fr || '',
                description_en: item.description_en || ''
            });
            setPreview(item.photo ? `${API_BASE_URL}/${item.photo}` : null);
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
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (file) data.append('photo', file);

        try {
            const url = item
                ? `${API_BASE_URL}/api/recherche/axes/${item.id}`
                : `${API_BASE_URL}/api/recherche/axes`;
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
            <div className="col-md-6">
                <label className="form-label fw-bold">Titre (FR)</label>
                <input type="text" name="titre_fr" className="form-control" value={formData.titre_fr} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Titre (EN)</label>
                <input type="text" name="titre_en" className="form-control" value={formData.titre_en} onChange={handleChange} />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Description (FR)</label>
                <textarea name="description_fr" className="form-control" rows="5" value={formData.description_fr} onChange={handleChange} required></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Description (EN)</label>
                <textarea name="description_en" className="form-control" rows="5" value={formData.description_en} onChange={handleChange}></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Image / Affiche</label>
                <div className="d-flex align-items-start gap-4">
                    {preview && <img src={preview} alt="" className="rounded shadow-sm" style={{ width: '150px' }} />}
                    <div className="flex-grow-1">
                        <input type="file" className="form-control" onChange={handleFileChange} />
                    </div>
                </div>
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Créer l\'axe')}
                </button>
            </div>
        </form>
    );
}
