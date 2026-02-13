import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_ENDPOINTS } from '../../config/api';
import { formatDate } from '../../hooks/utils';

export function AdminDashboard() {
    const [stats, setStats] = useState({
        articles: 0,
        personnels: 0,
        theses: 0,
        cours: 0
    });
    const [loading, setLoading] = useState(true);
    const [recentArticles, setRecentArticles] = useState([]);
    const [recentPersonnels, setRecentPersonnels] = useState([]);
    const [apiStatus, setApiStatus] = useState('checking');
    const [statsError, setStatsError] = useState(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setStatsError(null);
                const [artResponse, persResponse, theResponse, couResponse] = await Promise.all([
                    fetch(API_ENDPOINTS.articles),
                    fetch(API_ENDPOINTS.personnels),
                    fetch(API_ENDPOINTS.theses),
                    fetch(API_ENDPOINTS.cours)
                ]);

                if (![artResponse, persResponse, theResponse, couResponse].every(r => r.ok)) {
                    throw new Error('Erreur lors du chargement des statistiques.');
                }

                const [art, pers, the, cou] = await Promise.all([
                    artResponse.json(),
                    persResponse.json(),
                    theResponse.json(),
                    couResponse.json()
                ]);

                setStats({
                    articles: art.length,
                    personnels: pers.length,
                    theses: the.length,
                    cours: cou.length
                });

                setRecentArticles(art.slice(0, 5));
                setRecentPersonnels(pers.slice(0, 5));
                setApiStatus('online');
            } catch (e) {
                console.error('Erreur stats:', e);
                setStatsError(e.message || 'Erreur de chargement.');
                setApiStatus('offline');
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const cards = [
        { label: 'Articles', value: stats.articles, icon: 'bx-news', color: 'primary' },
        { label: 'Enseignants', value: stats.personnels, icon: 'bx-user', color: 'success' },
        { label: 'Thèses/Mémoires', value: stats.theses, icon: 'bx-graduation', color: 'warning' },
        { label: 'Cours', value: stats.cours, icon: 'bx-book', color: 'info' },
    ];

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="text-center">
                <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}></div>
                <p className="text-muted">Chargement du tableau de bord...</p>
            </div>
        </div>
    );

    return (
        <div className="animate-fade-in">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-5">
                <div>
                    <h2 className="fw-bold text-gradient mb-1">Tableau de bord</h2>
                    <p className="text-muted mb-0">Aperçu rapide de l'activité du site.</p>
                </div>
                <div className="d-flex flex-wrap gap-2">
                    <Link className="btn admin-btn admin-btn-primary rounded-pill px-4 py-2" to="/admin/articles">
                        <i className="bx bx-plus me-2"></i>Nouvel article
                    </Link>
                    <Link className="btn admin-btn admin-btn-outline rounded-pill px-4 py-2" to="/admin/personnels">
                        <i className="bx bx-user-plus me-2"></i>Personnel
                    </Link>
                    <Link className="btn btn-outline-dark rounded-pill px-4 py-2" to="/admin/brochures">
                        <i className="bx bx-file me-2"></i>Brochure
                    </Link>
                </div>
            </div>

            {statsError && (
                <div className="alert border-0 mb-4" style={{ 
                    background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
                    borderLeft: '4px solid #f59e0b'
                }}>
                    <div className="d-flex align-items-center">
                        <i className="bx bx-error-circle me-2 fs-5" style={{ color: '#f59e0b' }}></i>
                        <span>{statsError}</span>
                    </div>
                </div>
            )}

            <div className="row g-4 mb-5">
                {cards.map((card, index) => (
                    <div className="col-md-3" key={card.label}>
                        <div className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <div className={`icon-box bg-${card.color}-subtle text-${card.color} rounded p-3`}>
                                    <i className={`bx ${card.icon} fs-3`}></i>
                                </div>
                                <span className={`badge bg-${card.color} rounded-pill`}>Live</span>
                            </div>
                            <h3 className="fw-bold mb-1" style={{ fontSize: '2rem' }}>{card.value}</h3>
                            <p className="text-muted mb-0" style={{ fontWeight: '500' }}>{card.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm p-4 mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold mb-0">Activités Récentes</h5>
                            <Link className="btn btn-sm btn-outline-primary rounded-pill" to="/admin/articles">
                                Voir tout
                            </Link>
                        </div>

                        <div className="row g-4">
                            <div className="col-md-6">
                                <div className="bg-light-subtle rounded-4 p-3 h-100">
                                    <h6 className="fw-bold mb-3">Derniers articles</h6>
                                    {recentArticles.length === 0 ? (
                                        <p className="text-muted mb-0">Aucun article récent.</p>
                                    ) : (
                                        <ul className="list-unstyled mb-0">
                                            {recentArticles.map(article => (
                                                <li key={article.id} className="mb-3">
                                                    <div className="fw-semibold">{article.titre}</div>
                                                    <small className="text-muted">{formatDate(article.date_publication)}</small>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="bg-light-subtle rounded-4 p-3 h-100">
                                    <h6 className="fw-bold mb-3">Derniers personnels</h6>
                                    {recentPersonnels.length === 0 ? (
                                        <p className="text-muted mb-0">Aucun personnel récent.</p>
                                    ) : (
                                        <ul className="list-unstyled mb-0">
                                            {recentPersonnels.map(person => (
                                                <li key={person.id} className="mb-3">
                                                    <div className="fw-semibold">{person.nom}</div>
                                                    <small className="text-muted">{person.grade || 'Grade non défini'}</small>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm p-4 h-100">
                        <h5 className="fw-bold mb-4">Statut Système</h5>
                        <div className="d-flex align-items-center mb-3">
                            <div className={`rounded-circle me-2 ${apiStatus === 'online' ? 'bg-success' : apiStatus === 'offline' ? 'bg-danger' : 'bg-warning'}`} style={{ width: 10, height: 10 }}></div>
                            <span className="small">Serveur API: {apiStatus === 'online' ? 'En ligne' : apiStatus === 'offline' ? 'Hors ligne' : 'Vérification...'}</span>
                        </div>
                        <div className="d-flex align-items-center mb-3">
                            <div className={`rounded-circle me-2 ${stats.articles >= 0 ? 'bg-success' : 'bg-warning'}`} style={{ width: 10, height: 10 }}></div>
                            <span className="small">Base de données: {stats.articles >= 0 ? 'OK' : 'Inconnue'}</span>
                        </div>
                        <div className="d-flex align-items-center mb-3">
                            <div className="bg-info rounded-circle me-2" style={{ width: 10, height: 10 }}></div>
                            <span className="small">Dernière synchronisation: {new Date().toLocaleTimeString()}</span>
                        </div>
                        <hr />
                        <p className="small text-muted mb-0">Version 1.0.0 (Bêta)</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
