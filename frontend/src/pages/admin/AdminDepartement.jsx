import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';
import { DepartementForm } from '../../components/admin/DepartementForm';
import { useToast } from '../../hooks/useToast';

export function AdminDepartement() {
    const [departement, setDepartement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('view');
    const { notify } = useToast();

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(API_ENDPOINTS.departement);
            if (response.ok) {
                const data = await response.json();
                setDepartement(data);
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

    if (view === 'edit') {
        return (
            <div className="animate-fade-in">
                <div className="mb-4">
                    <button className="btn btn-link text-decoration-none p-0 d-flex align-items-center gap-2" onClick={() => setView('view')}>
                        <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                            <i className="bx bx-arrow-back text-white"></i>
                        </div>
                        <span className="text-primary fw-bold">Retour</span>
                    </button>
                    <h2 className="fw-bold mt-3">Configuration du Département</h2>
                </div>
                <div className="admin-card p-4">
                    <DepartementForm
                        item={departement}
                        onSuccess={() => {
                            setView('view');
                            fetchData();
                            notify('Configuration enregistrée avec succès', 'success');
                        }}
                        onCancel={() => setView('view')}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold text-primary mb-1">Configuration du Département</h2>
                    <p className="text-muted mb-0">Gérez les informations globales du département</p>
                </div>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setView('edit')}>
                    <i className="bx bx-edit-alt me-2"></i>Modifier
                </button>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            ) : !departement ? (
                <div className="text-center py-5">
                    <p className="text-muted">Aucune configuration trouvée.</p>
                    <button className="btn btn-primary" onClick={() => setView('edit')}>Créer la configuration</button>
                </div>
            ) : (
                <div className="admin-card p-4">
                    <div className="row g-4">
                        <div className="col-md-6">
                            <label className="form-label fw-bold">Nom du département</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.nom}</p>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-bold">Chef de département</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.nom_chef}</p>
                        </div>
                        <div className="col-md-6">
                            <label className="form-label fw-bold">Email</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.email}</p>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-bold">Téléphone 1</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.phone1}</p>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label fw-bold">Téléphone 2</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.phone2}</p>
                        </div>
                        <div className="col-12">
                            <label className="form-label fw-bold">Adresse</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.addresse}</p>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-bold">Université</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.universite}</p>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-bold">Faculté</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.faculte}</p>
                        </div>
                        <div className="col-md-4">
                            <label className="form-label fw-bold">Horaires</label>
                            <p className="form-control-plaintext border-bottom pb-2">{departement.horraires}</p>
                        </div>
                        <div className="col-12 pt-3">
                            <h5 className="fw-bold text-primary mb-3">Statistiques</h5>
                        </div>
                        <div className="col-md-3">
                            <div className="stat-card text-center p-3 bg-light rounded">
                                <h3 className="text-primary mb-1">{departement.proffesseurs}</h3>
                                <small className="text-muted">Professeurs</small>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="stat-card text-center p-3 bg-light rounded">
                                <h3 className="text-primary mb-1">{departement.etudiants}</h3>
                                <small className="text-muted">Étudiants</small>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="stat-card text-center p-3 bg-light rounded">
                                <h3 className="text-primary mb-1">{departement.theses}</h3>
                                <small className="text-muted">Thèses</small>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="stat-card text-center p-3 bg-light rounded">
                                <h3 className="text-primary mb-1">{departement.projets}</h3>
                                <small className="text-muted">Projets</small>
                            </div>
                        </div>
                        {departement.photo && (
                            <div className="col-md-6 pt-3">
                                <label className="form-label fw-bold">Photo du chef</label>
                                <img src={`${API_BASE_URL}/${departement.photo}`} alt="" className="d-block rounded shadow-sm" style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }} />
                            </div>
                        )}
                        {departement.couverture && (
                            <div className="col-md-6 pt-3">
                                <label className="form-label fw-bold">Photo de couverture</label>
                                <img src={`${API_BASE_URL}/${departement.couverture}`} alt="" className="d-block rounded shadow-sm" style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'cover' }} />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
