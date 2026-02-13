import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function PersonnelForm({ personnel, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        nom: '',
        grade: '',
        email: '',
        telephone: '',
        adresse: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [preview, setPreview] = useState(null);
    const { notify } = useToast();

    useEffect(() => {
        if (personnel) {
            setFormData({
                nom: personnel.nom || '',
                grade: personnel.grade || '',
                email: personnel.email || '',
                telephone: personnel.telephone || '',
                adresse: personnel.adresse || ''
            });
            setPreview(personnel.photo ? `${API_BASE_URL}/${personnel.photo}` : null);
        }
    }, [personnel]);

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
            const url = personnel
                ? `${API_BASE_URL}/api/personnels/${personnel.id}`
                : `${API_BASE_URL}/api/personnels`;
            const method = personnel ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                body: data
            });

            if (response.ok) {
                onSuccess();
            } else {
                const errorData = await response.json();
                notify(errorData.error || 'Une erreur est survenue', 'error');
            }
        } catch (err) {
            console.error('Submit error:', err);
            notify('Erreur de connexion', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-4">
            <div className="col-md-6">
                <label className="form-label fw-bold">Nom complet</label>
                <input
                    type="text"
                    name="nom"
                    className="form-control"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Grade / Titre</label>
                <input
                    type="text"
                    name="grade"
                    className="form-control"
                    placeholder="Ex: Professeur, Maître de Conférences..."
                    value={formData.grade}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="col-md-6">
                <label className="form-label fw-bold">Email</label>
                <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={formData.email}
                    onChange={handleChange}
                />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Téléphone</label>
                <input
                    type="text"
                    name="telephone"
                    className="form-control"
                    value={formData.telephone}
                    onChange={handleChange}
                />
            </div>

            <div className="col-12">
                <label className="form-label fw-bold">Adresse / Bureau</label>
                <input
                    type="text"
                    name="adresse"
                    className="form-control"
                    value={formData.adresse}
                    onChange={handleChange}
                />
            </div>

            <div className="col-12">
                <label className="form-label fw-bold">Photo de profil</label>
                <div className="d-flex align-items-<ctrl94> gap-4">
                    <div className="text-center">
                        {preview ? (
                            <img
                                src={preview}
                                alt="Preview"
                                className="rounded-circle shadow-sm border"
                                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                            />
                        ) : (
                            <div className="bg-light rounded-circle shadow-sm border d-flex align-items-center justify-content-center" style={{ width: '120px', height: '120px' }}>
                                <i className="bx bx-user fs-1 text-secondary"></i>
                            </div>
                        )}
                    </div>
                    <div className="flex-grow-1">
                        <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                        <p className="text-muted small mt-2">Format carré recommandé (ex: 400x400px). Max 2MB.</p>
                    </div>
                </div>
            </div>

            <div className="col-12 mt-5 pt-3 border-top d-flex gap-3 justify-content-end">
                <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Annuler
                </button>
                <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-5"
                    disabled={loading}
                >
                    {loading ? (
                        <><span className="spinner-border spinner-border-sm me-2"></span>Enregistrement...</>
                    ) : (
                        personnel ? 'Mettre à jour' : 'Ajouter le personnel'
                    )}
                </button>
            </div>
        </form>
    );
}
