import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';
import { CourseForm } from '../../components/admin/studies/CourseForm';
import { ProgramForm } from '../../components/admin/studies/ProgramForm';
import { GraduationWorkForm } from '../../components/admin/studies/GraduationWorkForm';
import { Pagination } from '../../components/admin/Pagination';
import { useToast } from '../../hooks/useToast';

export function AdminEtudes() {
    const [activeTab, setActiveTab] = useState('cours');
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
        { id: 'cours', label: 'Cours', endpoint: API_ENDPOINTS.cours },
        { id: 'programmes', label: 'Programmes', endpoint: API_ENDPOINTS.programmes },
        { id: 'theses', label: 'Thèses', endpoint: API_ENDPOINTS.theses },
        { id: 'memoires', label: 'Mémoires', endpoint: API_ENDPOINTS.memoires },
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
            const url = activeTab === 'cours'
                ? `${API_BASE_URL}/api/cours/${id}`
                : `${API_BASE_URL}/api/${activeTab}/${id}`;
            const response = await fetch(url, { method: 'DELETE' });
            if (response.ok) {
                fetchData();
                notify('Donnée supprimée avec succès', 'success');
            }
            else setError('Erreur lors de la suppression');
        } catch (e) { console.error(e); }
    };

    const filteredData = data.filter(item => {
        const searchValue = searchTerm.toLowerCase();
        return (
            item.code?.toLowerCase().includes(searchValue) ||
            item.intitule?.toLowerCase().includes(searchValue) ||
            item.diplome?.toLowerCase().includes(searchValue) ||
            item.titre?.toLowerCase().includes(searchValue) ||
            item.nom_etudiant?.toLowerCase().includes(searchValue)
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
            case 'cours': return <CourseForm {...props} />;
            case 'programmes': return <ProgramForm {...props} />;
            case 'theses': return <GraduationWorkForm {...props} type="theses" />;
            case 'memoires': return <GraduationWorkForm {...props} type="memoires" />;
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
                <h2 className="fw-bold">Gestion des Études</h2>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setView('create')}>
                    <i className="bx bx-plus me-2"></i>Ajouter {activeTab === 'memoires' ? 'un' : activeTab === 'cours' ? 'un' : 'une'} {activeTab.slice(0, -1)}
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
                            placeholder="Rechercher par code, titre, étudiant..."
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
                                <th className="px-4 py-3">Code / Titre / Diplôme</th>
                                <th className="py-3">Détails</th>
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
                                    <tr key={item.id || item.code}>
                                        <td className="px-4 py-3">
                                            <div className="fw-bold">{item.code ? `[${item.code}] ${item.intitule}` : (item.diplome || item.titre)}</div>
                                            {(activeTab === 'theses' || activeTab === 'memoires') && <small className="text-muted">Étudiant: {item.nom_etudiant}</small>}
                                        </td>
                                        <td className="py-3">
                                            {activeTab === 'cours' && <span className="small text-muted">{item.niveau} - {item.jours} {item.horaires}</span>}
                                            {activeTab === 'programmes' && <span className="small text-muted">{item.cycle}</span>}
                                            {(activeTab === 'theses' || activeTab === 'memoires') && <span className="small text-muted">Année: {new Date(parseFloat(item.annee_soutenance)).getFullYear()}</span>}
                                        </td>
                                        <td className="py-3 text-end px-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button className="btn btn-outline-primary btn-sm rounded-circle p-2" onClick={() => { setCurrentItem(item); setView('edit'); }}>
                                                    <i className="bx bx-edit-alt fs-5"></i>
                                                </button>
                                                <button className="btn btn-outline-danger btn-sm rounded-circle p-2" onClick={() => handleDelete(item.id || item.code)}>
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
