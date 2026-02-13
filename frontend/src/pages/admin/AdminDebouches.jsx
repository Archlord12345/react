import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';
import { DebouchesForm } from '../../components/admin/DebouchesForm';
import { Pagination } from '../../components/admin/Pagination';
import { useToast } from '../../hooks/useToast';

export function AdminDebouches() {
    const [debouches, setDebouches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list');
    const [currentItem, setCurrentItem] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const { notify } = useToast();
    const itemsPerPage = 10;

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(API_ENDPOINTS.debouches);
            if (response.ok) {
                const data = await response.json();
                setDebouches(data);
            }
        } catch (e) {
            console.error('Erreur chargement débouchés:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Confirmer la suppression ?')) return;
        try {
            const response = await fetch(`${API_BASE_URL}/api/debouches/${id}`, { method: 'DELETE' });
            if (response.ok) {
                fetchData();
                notify('Débouché supprimé avec succès', 'success');
            }
        } catch (err) {
            console.error(err);
            notify('Erreur lors de la suppression', 'error');
        }
    };

    const filteredData = debouches.filter(d =>
        d.intitule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.diplome_requis?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalItems = filteredData.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    if (view === 'create' || view === 'edit') {
        return (
            <div className="animate-fade-in">
                <div className="mb-4">
                    <button className="btn btn-link text-decoration-none p-0 d-flex align-items-center gap-2" onClick={() => setView('list')}>
                        <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                            <i className="bx bx-arrow-back text-white"></i>
                        </div>
                        <span className="text-primary fw-bold">Retour à la liste</span>
                    </button>
                    <h2 className="fw-bold mt-3">{view === 'create' ? 'Nouveau Débouché' : 'Modifier le Débouché'}</h2>
                </div>
                <div className="admin-card p-4">
                    <DebouchesForm
                        item={view === 'edit' ? currentItem : null}
                        onSuccess={() => {
                            setView('list');
                            fetchData();
                            notify('Donnée enregistrée avec succès', 'success');
                        }}
                        onCancel={() => setView('list')}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold text-primary mb-1">Gestion des Débouchés</h2>
                    <p className="text-muted mb-0">Gérez les débouchés professionnels par diplôme</p>
                </div>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setView('create')}>
                    <i className="bx bx-plus me-2"></i>Nouveau Débouché
                </button>
            </div>

            <div className="admin-card mb-4">
                <div className="p-3">
                    <div className="input-group">
                        <span className="input-group-text border-0 bg-transparent">
                            <i className="bx bx-search text-muted fs-5"></i>
                        </span>
                        <input
                            type="text"
                            className="form-control border-0 shadow-none"
                            placeholder="Rechercher par intitulé ou diplôme..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="admin-card overflow-hidden">
                <div className="table-responsive">
                    <table className="table admin-table align-middle mb-0">
                        <thead>
                            <tr>
                                <th className="px-4 py-3">DIPLÔME REQUIS</th>
                                <th className="py-3">INTITULÉ</th>
                                <th className="py-3 text-end px-4">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="text-center py-5">
                                        <div className="spinner-border text-primary"></div>
                                    </td>
                                </tr>
                            ) : paginatedData.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="text-center py-5">
                                        <i className="bx bx-inbox fs-1 text-muted mb-2"></i>
                                        <p className="text-muted">Aucun débouché trouvé.</p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedData.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3">
                                            <span className="badge bg-primary-light text-primary">{item.diplome_requis}</span>
                                        </td>
                                        <td className="py-3 fw-bold">{item.intitule}</td>
                                        <td className="py-3 text-end px-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button
                                                    className="btn-icon edit"
                                                    onClick={() => { setCurrentItem(item); setView('edit'); }}
                                                    title="Modifier"
                                                >
                                                    <i className="bx bx-edit-alt fs-5 text-primary"></i>
                                                </button>
                                                <button
                                                    className="btn-icon delete"
                                                    onClick={() => handleDelete(item.id)}
                                                    title="Supprimer"
                                                >
                                                    <i className="bx bx-trash fs-5 text-danger"></i>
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
