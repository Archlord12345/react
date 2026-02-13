import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';
import { PersonnelForm } from '../../components/admin/PersonnelForm';
import { Pagination } from '../../components/admin/Pagination';
import { useToast } from '../../hooks/useToast';

export function AdminPersonnels() {
    const [personnels, setPersonnels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list', 'create', 'edit'
    const [currentPersonnel, setCurrentPersonnel] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const { notify } = useToast();

    const itemsPerPage = 8;

    const fetchPersonnels = async () => {
        setLoading(true);
        try {
            setError(null);
            const response = await fetch(API_ENDPOINTS.personnels);
            if (!response.ok) {
                throw new Error('Erreur lors du chargement des personnels.');
            }
            const data = await response.json();
            setPersonnels(data);
        } catch (e) {
            console.error('Erreur chargement personnels:', e);
            setError(e.message || 'Erreur de chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPersonnels();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce personnel ?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/api/personnels/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                fetchPersonnels();
                notify('Personnel supprimé avec succès', 'success');
            } else {
                setError('Erreur lors de la suppression');
            }
        } catch (e) {
            console.error('Delete error:', e);
            setError('Erreur lors de la suppression');
        }
    };

    const handleSuccess = () => {
        setView('list');
        fetchPersonnels();
        notify('Personnel enregistré avec succès', 'success');
    };

    const filteredPersonnels = personnels.filter(p =>
        p.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.grade?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalItems = filteredPersonnels.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedPersonnels = filteredPersonnels.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    if (view === 'create' || view === 'edit') {
        return (
            <div>
                <div className="mb-4">
                    <button className="btn btn-link text-decoration-none p-0" onClick={() => setView('list')}>
                        <i className="bx bx-arrow-back me-2"></i>Retour à la liste
                    </button>
                    <h2 className="fw-bold mt-3">
                        {view === 'create' ? 'Ajouter un Personnel' : 'Modifier le Personnel'}
                    </h2>
                </div>
                <div className="card border-0 shadow-sm p-4">
                    <PersonnelForm
                        personnel={view === 'edit' ? currentPersonnel : null}
                        onSuccess={handleSuccess}
                        onCancel={() => setView('list')}
                    />
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">Gestion des Enseignants</h2>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setView('create')}>
                    <i className="bx bx-plus me-2"></i>Nouveau Personnel
                </button>
            </div>

            {error && (
                <div className="alert alert-warning border-0 bg-warning-subtle mb-4">
                    <i className="bx bx-error-circle me-2"></i>{error}
                </div>
            )}

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-3">
                    <div className="input-group">
                        <span className="input-group-text bg-transparent border-0">
                            <i className="bx bx-search text-muted fs-5"></i>
                        </span>
                        <input
                            type="text"
                            className="form-control border-0 shadow-none"
                            placeholder="Rechercher par nom, grade ou email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                            <tr>
                                <th className="px-4 py-3">Personnel</th>
                                <th className="py-3">Grade</th>
                                <th className="py-3">Contact</th>
                                <th className="py-3 text-end px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-5">
                                        <div className="spinner-border text-primary"></div>
                                    </td>
                                </tr>
                            ) : filteredPersonnels.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-5 text-muted">
                                        Aucun personnel trouvé.
                                    </td>
                                </tr>
                            ) : (
                                paginatedPersonnels.map((p) => (
                                    <tr key={p.id}>
                                        <td className="px-4 py-3">
                                            <div className="d-flex align-items-center">
                                                <img
                                                    src={`${API_BASE_URL}/${p.photo}`}
                                                    alt=""
                                                    className="rounded-circle me-3"
                                                    style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                                                    onError={(e) => e.target.src = '/img/photos/default.png'}
                                                />
                                                <h6 className="mb-0 fw-bold">{p.nom}</h6>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <span className="badge bg-light text-dark border">
                                                {p.grade}
                                            </span>
                                        </td>
                                        <td className="py-3">
                                            <div className="small">
                                                <div className="text-muted"><i className="bx bx-envelope me-1"></i>{p.email}</div>
                                                <div className="text-muted"><i className="bx bx-phone me-1"></i>{p.telephone}</div>
                                            </div>
                                        </td>
                                        <td className="py-3 text-end px-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button
                                                    className="btn btn-outline-primary btn-sm rounded-circle p-2"
                                                    onClick={async () => {
                                                        const res = await fetch(`${API_BASE_URL}/api/personnels/${p.id}`);
                                                        const fullP = await res.json();
                                                        setCurrentPersonnel(fullP);
                                                        setView('edit');
                                                    }}
                                                >
                                                    <i className="bx bx-edit-alt fs-5"></i>
                                                </button>
                                                <button
                                                    className="btn btn-outline-danger btn-sm rounded-circle p-2"
                                                    onClick={() => handleDelete(p.id)}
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

            <Pagination
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                currentPage={currentPage}
                onPageChange={(page) => setCurrentPage(Math.min(page, totalPages))}
            />
        </div>
    );
}
