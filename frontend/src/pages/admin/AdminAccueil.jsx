import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';
import { normalizeImagePath } from '../../hooks/utils';

export function AdminAccueil() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const { notify } = useToast();

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/departement`);
            if (response.ok) {
                const result = await response.json();
                setData(result);
                setPhotoPreview(result.photo ? normalizeImagePath(result.photo) : null);
            }
        } catch (e) {
            console.error('Erreur chargement département:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        setPhotoFile(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPhotoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const formData = new FormData();
            // Ajouter tous les champs texte
            const textFields = [
                'nom_chef', 'email', 'slogan', 'bienvenue',
                'missions_enseignement', 'missions_recherche', 'missions_appui_au_developpement',
                'proffesseurs', 'etudiants', 'theses', 'projets',
                'phone1', 'phone2', 'addresse', 'horraires', 'couverture'
            ];
            textFields.forEach(key => {
                formData.append(key, data[key] || '');
            });
            // Ajouter le fichier photo ou conserver l'URL existante
            if (photoFile) {
                formData.append('photo', photoFile);
            } else {
                formData.append('photo', data.photo || '');
            }

            const response = await fetch(`${API_BASE_URL}/api/departement`, {
                method: 'PUT',
                body: formData
            });
            if (response.ok) {
                notify('Informations mises à jour avec succès', 'success');
                setPhotoFile(null);
                fetchData();
            } else {
                notify('Erreur lors de la mise à jour', 'error');
            }
        } catch (err) {
            console.error(err);
            notify('Erreur de connexion', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold text-primary mb-1">Page d'Accueil</h2>
                    <p className="text-muted mb-0">Modifiez les informations affichées sur la page d'accueil</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Section Chef de Département */}
                <div className="admin-card mb-4">
                    <div className="p-4">
                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <i className="bx bx-user-circle text-primary fs-4"></i>
                            Chef de Département
                        </h5>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Nom du Chef</label>
                                <input type="text" name="nom_chef" className="form-control" value={data?.nom_chef || ''} onChange={handleChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Email</label>
                                <input type="email" name="email" className="form-control" value={data?.email || ''} onChange={handleChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Slogan</label>
                                <input type="text" name="slogan" className="form-control" value={data?.slogan || ''} onChange={handleChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Photo du Chef</label>
                                <div className="d-flex align-items-center gap-3">
                                    <div className="flex-shrink-0">
                                        {photoPreview ? (
                                            <img src={photoPreview} alt="Preview" className="rounded shadow-sm border" style={{ width: '80px', height: '80px', objectFit: 'cover' }} />
                                        ) : (
                                            <div className="bg-light rounded shadow-sm border d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                                                <i className="bx bx-user fs-1 text-secondary"></i>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-grow-1">
                                        <input type="file" className="form-control" accept="image/*" onChange={handlePhotoChange} />
                                        <p className="text-muted small mt-1 mb-0">Format carré recommandé (400x400px)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section Mot de bienvenue */}
                <div className="admin-card mb-4">
                    <div className="p-4">
                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <i className="bx bx-message-square-detail text-primary fs-4"></i>
                            Mot de Bienvenue
                        </h5>
                        <div className="row g-3">
                            <div className="col-12">
                                <label className="form-label fw-bold">Texte de bienvenue</label>
                                <textarea name="bienvenue" className="form-control" rows="6" value={data?.bienvenue || ''} onChange={handleChange} placeholder="Message de bienvenue du chef de département..."></textarea>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section Missions */}
                <div className="admin-card mb-4">
                    <div className="p-4">
                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <i className="bx bx-target-lock text-primary fs-4"></i>
                            Missions du Département
                        </h5>
                        <div className="row g-3">
                            <div className="col-12">
                                <label className="form-label fw-bold">Enseignement</label>
                                <textarea name="missions_enseignement" className="form-control" rows="3" value={data?.missions_enseignement || ''} onChange={handleChange}></textarea>
                            </div>
                            <div className="col-12">
                                <label className="form-label fw-bold">Recherche</label>
                                <textarea name="missions_recherche" className="form-control" rows="3" value={data?.missions_recherche || ''} onChange={handleChange}></textarea>
                            </div>
                            <div className="col-12">
                                <label className="form-label fw-bold">Appui au Développement</label>
                                <textarea name="missions_appui_au_developpement" className="form-control" rows="3" value={data?.missions_appui_au_developpement || ''} onChange={handleChange}></textarea>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section Statistiques */}
                <div className="admin-card mb-4">
                    <div className="p-4">
                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <i className="bx bx-bar-chart-alt-2 text-primary fs-4"></i>
                            Chiffres Clés
                        </h5>
                        <div className="row g-3">
                            <div className="col-md-3">
                                <label className="form-label fw-bold">Enseignants</label>
                                <input type="text" name="proffesseurs" className="form-control" value={data?.proffesseurs || ''} onChange={handleChange} />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-bold">Étudiants</label>
                                <input type="text" name="etudiants" className="form-control" value={data?.etudiants || ''} onChange={handleChange} />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-bold">Thèses</label>
                                <input type="text" name="theses" className="form-control" value={data?.theses || ''} onChange={handleChange} />
                            </div>
                            <div className="col-md-3">
                                <label className="form-label fw-bold">Projets</label>
                                <input type="text" name="projets" className="form-control" value={data?.projets || ''} onChange={handleChange} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section Contact */}
                <div className="admin-card mb-4">
                    <div className="p-4">
                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2">
                            <i className="bx bx-phone text-primary fs-4"></i>
                            Informations de Contact
                        </h5>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Téléphone 1</label>
                                <input type="text" name="phone1" className="form-control" value={data?.phone1 || ''} onChange={handleChange} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Téléphone 2</label>
                                <input type="text" name="phone2" className="form-control" value={data?.phone2 || ''} onChange={handleChange} />
                            </div>
                            <div className="col-12">
                                <label className="form-label fw-bold">Adresse</label>
                                <textarea name="addresse" className="form-control" rows="2" value={data?.addresse || ''} onChange={handleChange}></textarea>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-bold">Horaires</label>
                                <input type="text" name="horraires" className="form-control" value={data?.horraires || ''} onChange={handleChange} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bouton de sauvegarde */}
                <div className="d-flex justify-content-end gap-3 mb-4">
                    <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={() => { setPhotoFile(null); fetchData(); }}>
                        <i className="bx bx-reset me-2"></i>Réinitialiser
                    </button>
                    <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={saving}>
                        {saving ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Enregistrement...
                            </>
                        ) : (
                            <>
                                <i className="bx bx-save me-2"></i>Enregistrer les modifications
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
