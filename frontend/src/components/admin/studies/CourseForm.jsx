import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function CourseForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        code: '',
        intitule: '',
        id_ens: '',
        horaires: '',
        salle: '',
        niveau: 'Licence 1',
        jours: []
    });
    const [personnels, setPersonnels] = useState([]);
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        const fetchPersonnels = async () => {
            const res = await fetch(API_ENDPOINTS.personnels);
            const data = await res.json();
            setPersonnels(data);
        };
        fetchPersonnels();

        if (item) {
            setFormData({
                code: item.code || '',
                intitule: item.intitule || '',
                id_ens: item.id_ens || '',
                horaires: item.horaires || '',
                salle: item.salle || '',
                niveau: item.niveau || 'Licence 1',
                jours: item.jours ? item.jours.split(',').map(j => j.trim()) : []
            });
        }
    }, [item]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleJoursChange = (jour) => {
        setFormData(prev => {
            const currentJours = prev.jours;
            if (currentJours.includes(jour)) {
                return { ...prev, jours: currentJours.filter(j => j !== jour) };
            } else {
                return { ...prev, jours: [...currentJours, jour] };
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = item
                ? `${API_BASE_URL}/api/cours/${item.code}`
                : `${API_BASE_URL}/api/cours`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    jours: formData.jours.join(', ')
                })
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
                <label className="form-label fw-bold">Code UE</label>
                <input type="text" name="code" className="form-control" placeholder="Ex: MAT101" value={formData.code} onChange={handleChange} required disabled={!!item} />
            </div>
            <div className="col-md-8">
                <label className="form-label fw-bold">Intitulé du cours</label>
                <input type="text" name="intitule" className="form-control" value={formData.intitule} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Enseignant</label>
                <select name="id_ens" className="form-select" value={formData.id_ens} onChange={handleChange} required>
                    <option value="">Sélectionner un enseignant...</option>
                    {personnels.map(p => (
                        <option key={p.id} value={p.id}>{p.nom} ({p.grade})</option>
                    ))}
                </select>
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Niveau</label>
                <select name="niveau" className="form-select" value={formData.niveau} onChange={handleChange} required>
                    <option value="Licence 1">Licence 1</option>
                    <option value="Licence 2">Licence 2</option>
                    <option value="Licence 3">Licence 3</option>
                    <option value="Master 1">Master 1</option>
                    <option value="Master 2">Master 2</option>
                    <option value="Doctorat">Doctorat</option>
                </select>
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Jours</label>
                <div className="d-flex flex-wrap gap-2">
                    {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'].map(jour => (
                        <div key={jour} className="form-check">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id={`jour-${jour}`}
                                checked={formData.jours.includes(jour)}
                                onChange={() => handleJoursChange(jour)}
                            />
                            <label className="form-check-label" htmlFor={`jour-${jour}`}>
                                {jour}
                            </label>
                        </div>
                    ))}
                </div>
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Horaires</label>
                <input type="text" name="horaires" className="form-control" placeholder="Ex: 08h-10h" value={formData.horaires} onChange={handleChange} required />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Salle</label>
                <input type="text" name="salle" className="form-control" placeholder="Ex: Salle S001" value={formData.salle} onChange={handleChange} required />
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end pt-3 border-top">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter le cours')}
                </button>
            </div>
        </form>
    );
}
