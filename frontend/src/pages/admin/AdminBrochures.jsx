import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';
import { formatDate } from '../../hooks/utils';
import { BrochureForm } from '../../components/admin/BrochureForm';
import { Pagination } from '../../components/admin/Pagination';
import { useToast } from '../../hooks/useToast';

export function AdminBrochures() {
    const [brochures, setBrochures] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list', 'create', 'edit'
    const [currentBrochure, setCurrentBrochure] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const { notify } = useToast();

    const itemsPerPage = 8;

    const fetchBrochures = async () => {
        setLoading(true);
        try {
            setError(null);
            const response = await fetch(API_ENDPOINTS.brochures);
            if (!response.ok) {
                throw new Error('Erreur lors du chargement des brochures.');
            }
            const data = await response.json();
            setBrochures(data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        fetchBrochures();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Confirmer la suppression ?')) return;
        try {
            const response = await fetch(`${API_BASE_URL}/api/brochures/${id}`, { method: 'DELETE' });
            if (response.ok) {
                fetchBrochures();
                notify('Brochure supprimée avec succès', 'success');
            }
            else setError('Erreur lors de la suppression');
        } catch (e) { console.error(e); }
    };

    const filteredBrochures = brochures.filter((b) => {
        const searchValue = searchTerm.toLowerCase();
        return (
            b.libelle?.toLowerCase().includes(searchValue) ||
            b.description?.toLowerCase().includes(searchValue)
        );
    });

    const totalItems = filteredBrochures.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedBrochures = filteredBrochures.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    if (view !== 'list') {
        return (
            <div>
                <button className="btn btn-link text-decoration-none p-0 mb-4" onClick={() => setView('list')}>
                    <i className="bx bx-arrow-back me-2"></i>Retour
                </button>
                <div className="card border-0 shadow-sm p-4">
                    <BrochureForm
                        item={view === 'edit' ? currentBrochure : null}
                        onSuccess={() => {
                            setView('list');
                            fetchBrochures();
                            notify('Brochure enregistrée avec succès', 'success');
                        }}
                        onCancel={() => setView('list')}
                    />
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">Gestion des Brochures</h2>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setView('create')}>
                    <i className="bx bx-plus me-2"></i>Nouvelle Brochure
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
                            placeholder="Rechercher par libellé ou description..."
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
                                <th className="px-4 py-3">Libellé</th>
                                <th className="py-3">Date</th>
                                <th className="py-3 text-end px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="3" className="text-center py-5"><div className="spinner-border text-primary"></div></td></tr>
                            ) : filteredBrochures.length === 0 ? (
                                <tr><td colSpan="3" className="text-center py-5 text-muted">Aucune brochure trouvée.</td></tr>
                            ) : (
                                paginatedBrochures.map(b => (
                                    <tr key={b.id}>
                                        <td className="px-4 py-3">
                                            <div className="fw-bold">{b.libelle}</div>
                                            <small className="text-muted">{b.description.substring(0, 100)}...</small>
                                        </td>
                                        <td className="py-3 text-muted">{formatDate(b.date_publication)}</td>
                                        <td className="py-3 text-end px-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button className="btn btn-outline-primary btn-sm rounded-circle p-2" onClick={() => { setCurrentBrochure(b); setView('edit'); }}>
                                                    <i className="bx bx-edit-alt fs-5"></i>
                                                </button>
                                                <button className="btn btn-outline-danger btn-sm rounded-circle p-2" onClick={() => handleDelete(b.id)}>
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
