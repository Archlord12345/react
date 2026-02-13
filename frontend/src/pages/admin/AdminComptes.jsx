import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../hooks/useToast';

export function AdminComptes() {
    const [comptes, setComptes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list', 'create', 'edit'
    const [currentCompte, setCurrentCompte] = useState(null);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: ''
    });
    const { notify } = useToast();

    const fetchComptes = async () => {
        setLoading(true);
        try {
            setError(null);
            const token = localStorage.getItem('admin_token');
            const response = await fetch(`${API_BASE_URL}/api/admin/comptes`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) {
                throw new Error('Erreur lors du chargement des comptes.');
            }
            const data = await response.json();
            setComptes(data);
        } catch (e) {
            console.error('Erreur chargement comptes:', e);
            setError(e.message || 'Erreur de chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComptes();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce compte admin ?')) return;

        try {
            const token = localStorage.getItem('admin_token');
            const response = await fetch(`${API_BASE_URL}/api/admin/comptes/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                fetchComptes();
                notify('Compte supprimé avec succès', 'success');
            } else {
                const data = await response.json();
                setError(data.error || 'Erreur lors de la suppression');
            }
        } catch (e) {
            console.error('Delete error:', e);
            setError('Erreur lors de la suppression');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (view === 'create' && formData.password !== formData.confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        if (formData.password.length < 6) {
            setError('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        try {
            const token = localStorage.getItem('admin_token');
            const url = view === 'create' 
                ? `${API_BASE_URL}/api/admin/comptes`
                : `${API_BASE_URL}/api/admin/comptes/${currentCompte.id}`;
            
            const method = view === 'create' ? 'POST' : 'PUT';
            
            const body = view === 'create' 
                ? { username: formData.username, password: formData.password }
                : { password: formData.password };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            if (response.ok) {
                setView('list');
                fetchComptes();
                setFormData({ username: '', password: '', confirmPassword: '' });
                notify(view === 'create' ? 'Compte créé avec succès' : 'Mot de passe mis à jour', 'success');
            } else {
                const data = await response.json();
                setError(data.error || 'Erreur lors de l\'enregistrement');
            }
        } catch (e) {
            console.error('Submit error:', e);
            setError('Erreur lors de l\'enregistrement');
        }
    };

    const handleEdit = (compte) => {
        setCurrentCompte(compte);
        setFormData({ username: compte.username, password: '', confirmPassword: '' });
        setView('edit');
    };

    const handleCreate = () => {
        setCurrentCompte(null);
        setFormData({ username: '', password: '', confirmPassword: '' });
        setView('create');
    };

    if (view === 'create' || view === 'edit') {
        return (
            <div>
                <div className="mb-4">
                    <button className="btn btn-link text-decoration-none p-0" onClick={() => setView('list')}>
                        <i className="bx bx-arrow-back me-2"></i>Retour à la liste
                    </button>
                    <h2 className="fw-bold mt-3">
                        {view === 'create' ? 'Créer un Compte Admin' : 'Modifier le Mot de Passe'}
                    </h2>
                </div>

                {error && (
                    <div className="alert alert-danger border-0 mb-4">
                        <i className="bx bx-error-circle me-2"></i>{error}
                    </div>
                )}

                <div className="card border-0 shadow-sm p-4">
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-bold">Nom d'utilisateur</label>
                            <input
                                type="text"
                                className="form-control"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                disabled={view === 'edit'}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-bold">
                                {view === 'create' ? 'Mot de passe' : 'Nouveau mot de passe'}
                            </label>
                            <input
                                type="password"
                                className="form-control"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                minLength="6"
                            />
                            <small className="text-muted">Minimum 6 caractères</small>
                        </div>

                        {view === 'create' && (
                            <div className="mb-3">
                                <label className="form-label fw-bold">Confirmer le mot de passe</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                    required
                                    minLength="6"
                                />
                            </div>
                        )}

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-primary rounded-pill px-4">
                                {view === 'create' ? 'Créer le compte' : 'Mettre à jour'}
                            </button>
                            <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setView('list')}>
                                Annuler
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">Gestion des Comptes Admin</h2>
                <button className="btn btn-primary rounded-pill px-4" onClick={handleCreate}>
                    <i className="bx bx-plus me-2"></i>Nouveau Compte
                </button>
            </div>

            {error && (
                <div className="alert alert-warning border-0 bg-warning-subtle mb-4">
                    <i className="bx bx-error-circle me-2"></i>{error}
                </div>
            )}

            <div className="card border-0 shadow-sm overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                            <tr>
                                <th className="px-4 py-3">Nom d'utilisateur</th>
                                <th className="py-3">Date de création</th>
                                <th className="py-3 text-end px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="text-center py-5">
                                        <div className="spinner-border text-primary"></div>
                                    </td>
                                </tr>
                            ) : comptes.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="text-center py-5 text-muted">
                                        Aucun compte admin trouvé.
                                    </td>
                                </tr>
                            ) : (
                                comptes.map((compte) => (
                                    <tr key={compte.id}>
                                        <td className="px-4 py-3">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center"
                                                     style={{ width: '40px', height: '40px' }}>
                                                    <i className="bx bx-user text-primary fs-5"></i>
                                                </div>
                                                <h6 className="mb-0 fw-bold">{compte.username}</h6>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <span className="text-muted">
                                                {compte.created_at ? new Date(compte.created_at).toLocaleDateString('fr-FR') : '-'}
                                            </span>
                                        </td>
                                        <td className="py-3 text-end px-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button
                                                    className="btn btn-outline-primary btn-sm rounded-circle p-2"
                                                    onClick={() => handleEdit(compte)}
                                                    title="Modifier le mot de passe"
                                                >
                                                    <i className="bx bx-key fs-5"></i>
                                                </button>
                                                <button
                                                    className="btn btn-outline-danger btn-sm rounded-circle p-2"
                                                    onClick={() => handleDelete(compte.id)}
                                                    title="Supprimer"
                                                >
                                                    <i className="bx bx-trash fs-5"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
