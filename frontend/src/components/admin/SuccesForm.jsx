import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function SuccesForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        nom: '',
        profession: '',
        specialite: '',
        bibliographie: '',
        promotion: '',
        niveau: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                nom: item.nom || '',
                profession: item.profession || '',
                specialite: item.specialite || '',
                bibliographie: item.bibliographie || '',
                promotion: item.promotion || '',
                niveau: item.niveau || ''
            });
            setPreview(item.photo ? `${API_BASE_URL}/${item.photo}` : null);
        }
    }, [item]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (file) data.append('photo', file);

        try {
            const url = item
                ? `${API_BASE_URL}/api/succes/${item.id}`
                : `${API_BASE_URL}/api/succes`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, { method, body: data });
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
                <label className="form-label fw-bold">Nom complet</label>
                <input type="text" name="nom" className="form-control" value={formData.nom} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Profession</label>
                <input type="text" name="profession" className="form-control" value={formData.profession} onChange={handleChange} />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Specialite</label>
                <input type="text" name="specialite" className="form-control" value={formData.specialite} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Promotion</label>
                <input type="text" name="promotion" className="form-control" placeholder="Ex: 2015-2016" value={formData.promotion} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Niveau</label>
                <select name="niveau" className="form-select" value={formData.niveau} onChange={handleChange}>
                    <option value="">Sélectionner...</option>
                    <option value="Licence">Licence</option>
                    <option value="Master">Master</option>
                    <option value="Doctorat">Doctorat</option>
                </select>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Bibliographie / Parcours</label>
                <textarea name="bibliographie" className="form-control" rows="4" value={formData.bibliographie} onChange={handleChange}></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Photo</label>
                <div className="d-flex align-items-start gap-4">
                    {preview && <img src={preview} alt="" className="rounded shadow-sm" style={{ width: '150px', height: '150px', objectFit: 'cover' }} />}
                    <div className="flex-grow-1">
                        <input type="file" className="form-control" accept="image/*" onChange={handleFileChange} />
                    </div>
                </div>
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : item ? 'Mettre a jour' : 'Ajouter'}
                </button>
            </div>
        </form>
    );
}
