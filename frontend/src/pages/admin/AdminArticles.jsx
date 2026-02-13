import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';
import { formatDate } from '../../hooks/utils';
import { ArticleForm } from '../../components/admin/ArticleForm';
import { Pagination } from '../../components/admin/Pagination';
import { useToast } from '../../hooks/useToast';

export function AdminArticles() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list', 'create', 'edit'
    const [currentArticle, setCurrentArticle] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const { notify } = useToast();

    const itemsPerPage = 8;

    const fetchArticles = async () => {
        setLoading(true);
        try {
            setError(null);
            const response = await fetch(API_ENDPOINTS.articles);
            if (!response.ok) {
                throw new Error('Erreur lors du chargement des articles.');
            }
            const data = await response.json();
            setArticles(data);
        } catch (e) {
            console.error('Erreur chargement articles:', e);
            setError(e.message || 'Erreur de chargement.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArticles();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/api/articles/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                fetchArticles();
                notify('Article supprimé avec succès', 'success');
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
        fetchArticles();
        notify('Article enregistré avec succès', 'success');
    };

    const filteredArticles = articles.filter(art =>
        art.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        art.rubrique?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalItems = filteredArticles.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedArticles = filteredArticles.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    if (view === 'create' || view === 'edit') {
        return (
            <div className="animate-fade-in">
                <div className="mb-4">
                    <button className="btn btn-link text-decoration-none p-0 d-flex align-items-center gap-2" onClick={() => setView('list')}>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            background: 'linear-gradient(135deg, #a46497, #8a4b7d)',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <i className="bx bx-arrow-back text-white"></i>
                        </div>
                        <span className="text-gradient fw-bold">Retour à la liste</span>
                    </button>
                    <h2 className="fw-bold mt-3 text-gradient">
                        {view === 'create' ? 'Nouvel Article' : 'Modifier l\'Article'}
                    </h2>
                </div>
                <div className="admin-card p-4">
                    <ArticleForm
                        article={view === 'edit' ? currentArticle : null}
                        onSuccess={handleSuccess}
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
                    <h2 className="fw-bold text-gradient mb-1">Gestion des Articles</h2>
                    <p className="text-muted mb-0">Gérez les actualités et publications du site</p>
                </div>
                <button className="btn admin-btn admin-btn-primary rounded-pill px-4" onClick={() => setView('create')}>
                    <i className="bx bx-plus me-2"></i>Nouvel Article
                </button>
            </div>

            {error && (
                <div className="alert border-0 mb-4" style={{ 
                    background: 'linear-gradient(135deg, #fee2e2, #fecaca)',
                    borderLeft: '4px solid #ef4444'
                }}>
                    <div className="d-flex align-items-center">
                        <i className="bx bx-error-circle me-2 fs-5" style={{ color: '#ef4444' }}></i>
                        <span>{error}</span>
                    </div>
                </div>
            )}

            <div className="admin-card mb-4" style={{ background: 'linear-gradient(135deg, #f8fafc, #ffffff)' }}>
                <div className="p-3">
                    <div className="search-box">
                        <div className="input-group">
                            <span className="input-group-text border-0 bg-transparent" style={{ paddingLeft: '1rem' }}>
                                <i className="bx bx-search text-muted fs-5"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control border-0 shadow-none"
                                placeholder="Rechercher un article par titre ou rubrique..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ background: 'transparent', paddingLeft: '0.5rem' }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="admin-card overflow-hidden">
                <div className="table-responsive">
                    <table className="table admin-table align-middle mb-0">
                        <thead>
                            <tr>
                                <th className="px-4 py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>ARTICLE</th>
                                <th className="py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>RUBRIQUE</th>
                                <th className="py-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>DATE</th>
                                <th className="py-3 text-end px-4" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-5">
                                        <div className="spinner-border text-primary" style={{ width: '2.5rem', height: '2.5rem' }}></div>
                                    </td>
                                </tr>
                            ) : filteredArticles.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="text-center py-5">
                                        <div className="d-flex flex-column align-items-center">
                                            <i className="bx bx-inbox fs-1 text-muted mb-2"></i>
                                            <p className="text-muted mb-0">Aucun article trouvé.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedArticles.map((art, index) => (
                                    <tr key={art.id} style={{ animationDelay: `${index * 0.05}s` }} className="animate-fade-in">
                                        <td className="px-4 py-3">
                                            <div className="d-flex align-items-center">
                                                <img
                                                    src={`${API_BASE_URL}/${art.couverture}`}
                                                    alt=""
                                                    className="rounded me-3"
                                                    style={{ width: '48px', height: '48px', objectFit: 'cover', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                                                    onError={(e) => e.target.src = '/img/uy1_campus.jpg'}
                                                />
                                                <div>
                                                    <h6 className="mb-0 fw-bold" style={{ color: '#1e293b' }}>{art.titre}</h6>
                                                    <small style={{ color: '#64748b' }}>{art.categorie || 'Sans catégorie'}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <span style={{
                                                background: art.rubrique === 'Babillard' ? 'linear-gradient(135deg, #dbeafe, #bfdbfe)' :
                                                           art.rubrique === 'Événement' ? 'linear-gradient(135deg, #fef3c7, #fde68a)' :
                                                           'linear-gradient(135deg, #e0e7ff, #c7d2fe)',
                                                color: art.rubrique === 'Babillard' ? '#2563eb' :
                                                       art.rubrique === 'Événement' ? '#d97706' :
                                                       '#a46497',
                                                padding: '6px 12px',
                                                borderRadius: '20px',
                                                fontSize: '0.75rem',
                                                fontWeight: '600'
                                            }}>
                                                {art.rubrique}
                                            </span>
                                        </td>
                                        <td className="py-3" style={{ color: '#64748b', fontWeight: '500' }}>
                                            {formatDate(art.date_publication)}
                                        </td>
                                        <td className="py-3 text-end px-4">
                                            <div className="d-flex justify-content-end gap-2">
                                                <button
                                                    className="btn-icon edit"
                                                    onClick={async () => {
                                                        const res = await fetch(`${API_ENDPOINTS.articleById(art.id)}`);
                                                        const fullArt = await res.json();
                                                        setCurrentArticle(fullArt);
                                                        setView('edit');
                                                    }}
                                                    title="Modifier"
                                                >
                                                    <i className="bx bx-edit-alt fs-5" style={{ color: '#3b82f6' }}></i>
                                                </button>
                                                <button
                                                    className="btn-icon delete"
                                                    onClick={() => handleDelete(art.id)}
                                                    title="Supprimer"
                                                >
                                                    <i className="bx bx-trash fs-5" style={{ color: '#ef4444' }}></i>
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
