import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';
import { formatDate } from '../../hooks/utils';
import { AxeForm } from '../../components/admin/research/AxeForm';
import { CentreForm } from '../../components/admin/research/CentreForm';
import { SeminaireForm } from '../../components/admin/research/SeminaireForm';
import { PublicationForm } from '../../components/admin/research/PublicationForm';
import { Pagination } from '../../components/admin/Pagination';
import { useToast } from '../../hooks/useToast';

export function AdminRecherche() {
    const [activeTab, setActiveTab] = useState('axes');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list', 'create', 'edit'
    const [currentItem, setCurrentItem] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const { notify } = useToast();

    const itemsPerPage = 8;

    const tabs = [
        { id: 'axes', label: 'Axes', endpoint: API_ENDPOINTS.recherche.axes },
        { id: 'centres', label: 'Centres', endpoint: API_ENDPOINTS.recherche.centres },
        { id: 'seminaires', label: 'Séminaires', endpoint: API_ENDPOINTS.recherche.seminaires },
        { id: 'publications', label: 'Publications', endpoint: API_ENDPOINTS.recherche.publications },
    ];

    const fetchData = async () => {
        setLoading(true);
        try {
            setError(null);
            const endpoint = tabs.find(t => t.id === activeTab).endpoint;
            const response = await fetch(endpoint);
            if (!response.ok) {
                throw new Error('Erreur lors du chargement des données.');
            }
            const result = await response.json();
            setData(result);
        } catch (e) {
            console.error(e);
            setError(e.message || 'Erreur de chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        setView('list');
        setSearchTerm('');
        setCurrentPage(1);
    }, [activeTab]);

    const handleDelete = async (id) => {
        if (!window.confirm('Confirmer la suppression ?')) return;
        try {
            const response = await fetch(`${API_BASE_URL}/api/recherche/${activeTab}/${id}`, { method: 'DELETE' });
            if (response.ok) {
                fetchData();
                notify('Element supprimé avec succès', 'success');
            }
            else setError('Erreur lors de la suppression');
        } catch (e) { console.error(e); }
    };

    const filteredData = data.filter(item => {
        const searchValue = searchTerm.toLowerCase();
        return (
            item.titre_fr?.toLowerCase().includes(searchValue) ||
            item.titre?.toLowerCase().includes(searchValue) ||
            item.nom?.toLowerCase().includes(searchValue) ||
            item.auteur?.toLowerCase().includes(searchValue) ||
            item.journal?.toLowerCase().includes(searchValue)
        );
    });

    const totalItems = filteredData.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const renderForm = () => {
        const props = {
            item: view === 'edit' ? currentItem : null,
            onSuccess: () => {
                setView('list');
                fetchData();
                notify('Donnée enregistrée avec succès', 'success');
            },
            onCancel: () => setView('list')
        };
        switch (activeTab) {
            case 'axes': return <AxeForm {...props} />;
            case 'centres': return <CentreForm {...props} />;
            case 'seminaires': return <SeminaireForm {...props} />;
            case 'publications': return <PublicationForm {...props} />;
            default: return null;
        }
    };

    if (view !== 'list') {
        return (
            <div>
                <button className="btn btn-link text-decoration-none p-0 mb-4" onClick={() => setView('list')}>
                    <i className="bx bx-arrow-back me-2"></i>Retour
                </button>
                <div className="card border-0 shadow-sm p-4">{renderForm()}</div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold">Gestion Recherche</h2>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setView('create')}>
                    <i className="bx bx-plus me-2"></i>Ajouter {activeTab === 'seminaires' ? 'un' : 'une'} {activeTab.slice(0, -1)}
                </button>
            </div>

            {error && (
                <div className="alert alert-warning border-0 bg-warning-subtle mb-4">
                    <i className="bx bx-error-circle me-2"></i>{error}
                </div>
            )}

            <ul className="nav nav-pills mb-4 bg-white p-2 rounded shadow-sm">
                {tabs.map(tab => (
                    <li className="nav-item" key={tab.id}>
                        <button
                            className={`nav-link rounded-pill px-4 ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    </li>
                ))}
            </ul>

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-3">
                    <div className="input-group">
                        <span className="input-group-text bg-transparent border-0">
                            <i className="bx bx-search text-muted fs-5"></i>
                        </span>
                        <input
                            type="text"
                            className="form-control border-0 shadow-none"
                            placeholder="Rechercher par titre, nom, auteur..."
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
                                <th className="px-4 py-3">Titre / Nom</th>
                                <th className="py-3">Info</th>
                                <th className="py-3 text-end px-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="3" className="text-center py-5"><div className="spinner-border text-primary"></div></td></tr>
                            ) : filteredData.length === 0 ? (
                                <tr><td colSpan="3" className="text-center py-5 text-muted">Aucune donnée trouvée.</td></tr>
                            ) : (
                                paginatedData.map(item => (
                                    <tr key={item.id}>
                                        <td className="px-4 py-3">
                                            <div className="fw-bold">{item.titre_fr || item.titre || item.nom}</div>
                                            {activeTab === 'publications' && <small className="text-muted">{item.auteur}</small>}
                                        </td>
                                        <td className="py-3">
                                            {activeTab === 'seminaires' && <span className="small text-muted">{formatDate(item.date_evenement)} - {item.lieu}</span>}
                                            {activeTab === 'publications' && <span className="small text-muted">{item.journal} ({item.annee})</span>}
                                            {activeTab === 'axes' && <span className="small text-muted">Axe de recherche</span>}
                                            {activeTab === 'centres' && <span className="small text-muted">Institut</span>}
                                        </td>
                                        <td className="py-3 text-end px-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button className="btn btn-outline-primary btn-sm rounded-circle p-2" onClick={() => { setCurrentItem(item); setView('edit'); }}>
                                                    <i className="bx bx-edit-alt fs-5"></i>
                                                </button>
                                                <button className="btn btn-outline-danger btn-sm rounded-circle p-2" onClick={() => handleDelete(item.id)}>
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
