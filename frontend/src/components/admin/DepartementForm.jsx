import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function DepartementForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        phone1: '',
        phone2: '',
        facebook: '',
        twitter: '',
        linkedin: '',
        addresse: '',
        horraires: '',
        slogan: '',
        nom_chef: '',
        bienvenue: '',
        missions_enseignement: '',
        missions_recherche: '',
        missions_appui_au_developpement: '',
        universite: '',
        faculte: '',
        proffesseurs: '',
        etudiants: '',
        theses: '',
        projets: ''
    });
    const [photo, setPhoto] = useState(null);
    const [couverture, setCouverture] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [couverturePreview, setCouverturePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                nom: item.nom || '',
                email: item.email || '',
                phone1: item.phone1 || '',
                phone2: item.phone2 || '',
                facebook: item.facebook || '',
                twitter: item.twitter || '',
                linkedin: item.linkedin || '',
                addresse: item.addresse || '',
                horraires: item.horraires || '',
                slogan: item.slogan || '',
                nom_chef: item.nom_chef || '',
                bienvenue: item.bienvenue || '',
                missions_enseignement: item.missions_enseignement || '',
                missions_recherche: item.missions_recherche || '',
                missions_appui_au_developpement: item.missions_appui_au_developpement || '',
                universite: item.universite || '',
                faculte: item.faculte || '',
                proffesseurs: item.proffesseurs || '',
                etudiants: item.etudiants || '',
                theses: item.theses || '',
                projets: item.projets || ''
            });
            setPhotoPreview(item.photo ? `${API_BASE_URL}/${item.photo}` : null);
            setCouverturePreview(item.couverture ? `${API_BASE_URL}/${item.couverture}` : null);
        }
    }, [item]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        setPhoto(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPhotoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleCouvertureChange = (e) => {
        const file = e.target.files[0];
        setCouverture(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setCouverturePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        if (photo) data.append('photo', photo);
        if (couverture) data.append('couverture', couverture);

        try {
            const url = item
                ? `${API_BASE_URL}/api/departement/${item.id}`
                : `${API_BASE_URL}/api/departement`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, { method, body: data });
            if (response.ok) {
                onSuccess();
            } else {
                notify('Erreur lors de l\'enregistrement', 'error');
            }
        } catch (err) {
            console.error(err);
            notify('Erreur de connexion', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="row g-4">
                <div className="col-12">
                    <h5 className="fw-bold text-primary mb-3">Informations générales</h5>
                </div>
                <div className="col-md-6">
                    <label className="form-label fw-bold">Nom du département</label>
                    <input type="text" name="nom" className="form-control" value={formData.nom} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                    <label className="form-label fw-bold">Nom du chef de département</label>
                    <input type="text" name="nom_chef" className="form-control" value={formData.nom_chef} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                    <label className="form-label fw-bold">Email</label>
                    <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                    <label className="form-label fw-bold">Téléphone 1</label>
                    <input type="text" name="phone1" className="form-control" value={formData.phone1} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                    <label className="form-label fw-bold">Téléphone 2</label>
                    <input type="text" name="phone2" className="form-control" value={formData.phone2} onChange={handleChange} />
                </div>
                <div className="col-12">
                    <label className="form-label fw-bold">Adresse</label>
                    <input type="text" name="addresse" className="form-control" value={formData.addresse} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Université</label>
                    <input type="text" name="universite" className="form-control" value={formData.universite} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Faculté</label>
                    <input type="text" name="faculte" className="form-control" value={formData.faculte} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Horaires</label>
                    <input type="text" name="horraires" className="form-control" placeholder="Ex: Lundi-Vendredi, 8h-17h" value={formData.horraires} onChange={handleChange} />
                </div>

                <div className="col-12 pt-3">
                    <h5 className="fw-bold text-primary mb-3">Réseaux sociaux</h5>
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Facebook</label>
                    <input type="text" name="facebook" className="form-control" value={formData.facebook} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Twitter</label>
                    <input type="text" name="twitter" className="form-control" value={formData.twitter} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">LinkedIn</label>
                    <input type="text" name="linkedin" className="form-control" value={formData.linkedin} onChange={handleChange} />
                </div>

                <div className="col-12 pt-3">
                    <h5 className="fw-bold text-primary mb-3">Statistiques</h5>
                </div>
                <div className="col-md-3">
                    <label className="form-label fw-bold">Nombre de professeurs</label>
                    <input type="number" name="proffesseurs" className="form-control" value={formData.proffesseurs} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                    <label className="form-label fw-bold">Nombre d'étudiants</label>
                    <input type="number" name="etudiants" className="form-control" value={formData.etudiants} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                    <label className="form-label fw-bold">Nombre de thèses</label>
                    <input type="number" name="theses" className="form-control" value={formData.theses} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                    <label className="form-label fw-bold">Nombre de projets</label>
                    <input type="number" name="projets" className="form-control" value={formData.projets} onChange={handleChange} />
                </div>

                <div className="col-12 pt-3">
                    <h5 className="fw-bold text-primary mb-3">Contenu</h5>
                </div>
                <div className="col-12">
                    <label className="form-label fw-bold">Message de bienvenue</label>
                    <textarea name="bienvenue" className="form-control" rows="3" value={formData.bienvenue} onChange={handleChange}></textarea>
                </div>
                <div className="col-12">
                    <label className="form-label fw-bold">Slogan</label>
                    <input type="text" name="slogan" className="form-control" value={formData.slogan} onChange={handleChange} />
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Mission Enseignement</label>
                    <textarea name="missions_enseignement" className="form-control" rows="3" value={formData.missions_enseignement} onChange={handleChange}></textarea>
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Mission Recherche</label>
                    <textarea name="missions_recherche" className="form-control" rows="3" value={formData.missions_recherche} onChange={handleChange}></textarea>
                </div>
                <div className="col-md-4">
                    <label className="form-label fw-bold">Mission Développement</label>
                    <textarea name="missions_appui_au_developpement" className="form-control" rows="3" value={formData.missions_appui_au_developpement} onChange={handleChange}></textarea>
                </div>

                <div className="col-12 pt-3">
                    <h5 className="fw-bold text-primary mb-3">Images</h5>
                </div>
                <div className="col-md-6">
                    <label className="form-label fw-bold">Photo du chef</label>
                    <div className="d-flex align-items-start gap-3">
                        {photoPreview && <img src={photoPreview} alt="" className="rounded shadow-sm" style={{ width: '100px', height: '100px', objectFit: 'cover' }} />}
                        <input type="file" className="form-control" accept="image/*" onChange={handlePhotoChange} />
                    </div>
                </div>
                <div className="col-md-6">
                    <label className="form-label fw-bold">Photo de couverture</label>
                    <div className="d-flex align-items-start gap-3">
                        {couverturePreview && <img src={couverturePreview} alt="" className="rounded shadow-sm" style={{ width: '100px', height: '100px', objectFit: 'cover' }} />}
                        <input type="file" className="form-control" accept="image/*" onChange={handleCouvertureChange} />
                    </div>
                </div>

                <div className="col-12 d-flex gap-3 justify-content-end pt-4 border-top mt-4">
                    <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                        {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter')}
                    </button>
                </div>
            </div>
        </form>
    );
}
