import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function GraduationWorkForm({ item, type, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        titre: '',
        nom_etudiant: '',
        annee_soutenance: '',
        id_enseignant: ''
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
            // Convertir le timestamp en format date HTML (AAAA-MM-JJ)
            let dateVal = '';
            if (item.annee_soutenance) {
                const d = new Date(parseFloat(item.annee_soutenance));
                if (!isNaN(d.getTime())) dateVal = d.toISOString().split('T')[0];
            }

            setFormData({
                titre: item.titre || '',
                nom_etudiant: item.nom_etudiant || '',
                annee_soutenance: dateVal,
                id_enseignant: item.id_enseignant || ''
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

        const timestamp = new Date(formData.annee_soutenance).getTime();
        const payload = { ...formData, annee_soutenance: timestamp };

        try {
            const baseUrl = type === 'theses' ? 'theses' : 'memoires';
            const url = item
                ? `${API_BASE_URL}/api/${baseUrl}/${item.id}`
                : `${API_BASE_URL}/api/${baseUrl}`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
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
                <label className="form-label fw-bold">Titre du travail</label>
                <input type="text" name="titre" className="form-control" value={formData.titre} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Nom de l'étudiant</label>
                <input type="text" name="nom_etudiant" className="form-control" value={formData.nom_etudiant} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Date de soutenance</label>
                <input type="date" name="annee_soutenance" className="form-control" value={formData.annee_soutenance} onChange={handleChange} required />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Directeur de thèse / mémoire</label>
                <select name="id_enseignant" className="form-select" value={formData.id_enseignant} onChange={handleChange} required>
                    <option value="">Sélectionner un enseignant...</option>
                    {personnels.map(p => (
                        <option key={p.id} value={p.id}>{p.nom} ({p.grade})</option>
                    ))}
                </select>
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
