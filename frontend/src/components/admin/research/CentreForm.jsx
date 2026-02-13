import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function CentreForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        nom: '',
        description: '',
        lien: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                nom: item.nom || '',
                description: item.description || '',
                lien: item.lien || ''
            });
            setPreview(item.logo ? `${API_BASE_URL}/${item.logo}` : null);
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
        if (file) data.append('logo', file);

        try {
            const url = item
                ? `${API_BASE_URL}/api/recherche/centres/${item.id}`
                : `${API_BASE_URL}/api/recherche/centres`;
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
                <label className="form-label fw-bold">Nom du Centre / Institut</label>
                <input type="text" name="nom" className="form-control" value={formData.nom} onChange={handleChange} required />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Description</label>
                <textarea name="description" className="form-control" rows="3" value={formData.description} onChange={handleChange} required></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Lien Web (URL)</label>
                <input type="url" name="lien" className="form-control" placeholder="https://..." value={formData.lien} onChange={handleChange} />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Logo</label>
                <div className="d-flex align-items-start gap-4">
                    {preview && <img src={preview} alt="" className="rounded shadow-sm border p-2" style={{ width: '100px', height: '100px', objectFit: 'contain' }} />}
                    <div className="flex-grow-1">
                        <input type="file" className="form-control" onChange={handleFileChange} />
                    </div>
                </div>
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter le centre')}
                </button>
            </div>
        </form>
    );
}
