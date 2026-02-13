import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../hooks/useAdminAuth';

const AdminSidebar = ({ isOpen, onClose }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAdminAuth();

    const menuItems = [
        { path: '/admin', label: 'Dashboard', icon: 'bx-grid-alt' },
        { path: '/admin/accueil', label: 'Accueil', icon: 'bx-home-alt' },
        { path: '/admin/articles', label: 'Actualités', icon: 'bx-news' },
        { path: '/admin/personnels', label: 'Personnel', icon: 'bx-user' },
        { path: '/admin/laboratoire', label: 'Laboratoire', icon: 'bx-test-tube' },
        { path: '/admin/direction', label: 'Direction', icon: 'bx-crown' },
        { path: '/admin/recherche', label: 'Recherche', icon: 'bx-atom' },
        { path: '/admin/etudes', label: 'Études', icon: 'bx-book' },
        { path: '/admin/brochures', label: 'Brochures', icon: 'bx-file' },
        { path: '/admin/succes', label: 'Succès', icon: 'bx-trophy' },
        { path: '/admin/debouches', label: 'Débouchés', icon: 'bx-briefcase' },
        { path: '/admin/comptes', label: 'Comptes', icon: 'bx-shield' },
        { path: '/admin/settings', label: 'Paramètres', icon: 'bx-cog' },
    ];

    const handleLinkClick = () => {
        if (onClose) onClose();
    };

    return (
        <>
            <div className={`admin-sidebar d-flex flex-column justify-content-between ${isOpen ? 'show' : ''}`} style={{
                width: '260px',
                position: 'fixed',
                top: 0,
                left: 0,
                height: '100vh',
                overflowY: 'auto',
                zIndex: 1000
            }}>
                <div className="sidebar-header p-3">
                    <div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #a46497, #8a4b7d)' }}>
                            <i className="bx bx-shield-quarter text-white fs-6"></i>
                        </div>
                        <div>
                            <h6 className="mb-0 fw-bold text-white" style={{ fontSize: '0.9rem', lineHeight: '1.2' }}>CMS Admin</h6>
                            <small className="text-white-50" style={{ fontSize: '0.7rem' }}>Gestion du site</small>
                        </div>
                    </div>
                </div>

                <nav className="nav flex-column px-2 py-2">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={handleLinkClick}
                            className={`nav-link d-flex align-items-center gap-2 py-2 px-2 mb-1 rounded text-decoration-none ${location.pathname === item.path ? 'active' : 'text-light'}`}
                            style={location.pathname === item.path ? {
                                background: 'linear-gradient(135deg, rgba(164, 100, 151, 0.2), rgba(79, 70, 229, 0.3))',
                                boxShadow: '0 0 20px rgba(164, 100, 151, 0.3)'
                            } : {}}
                        >
                            <i className={`bx ${item.icon} fs-5`} style={{ width: '24px', textAlign: 'center' }}></i>
                            <span className="fw-medium" style={{ fontSize: '0.875rem' }}>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="px-2 py-2 mt-auto">
                    <hr className="border-secondary my-2 opacity-25" />
                    {isAuthenticated ? (
                        <button
                            onClick={() => { logout(); navigate('/admin/login'); }}
                            className="nav-link text-danger d-flex align-items-center gap-2 border-0 bg-transparent w-100 py-2 px-2 rounded"
                            style={{ cursor: 'pointer', fontSize: '0.875rem' }}
                        >
                            <i className="bx bx-log-out fs-5" style={{ width: '24px', textAlign: 'center' }}></i>
                            <span className="fw-medium">Déconnexion</span>
                        </button>
                    ) : (
                        <Link to="/admin/login" onClick={handleLinkClick} className="nav-link text-success d-flex align-items-center gap-2 py-2 px-2 rounded text-decoration-none" style={{ fontSize: '0.875rem' }}>
                            <i className="bx bx-log-in fs-5" style={{ width: '24px', textAlign: 'center' }}></i>
                            <span className="fw-medium">Connexion</span>
                        </Link>
                    )}
                    <hr className="border-secondary my-2 opacity-25" />
                    <Link to="/" onClick={handleLinkClick} className="nav-link d-flex align-items-center gap-2 py-2 px-2 rounded text-decoration-none" style={{ fontSize: '0.875rem', color: '#c084b5' }}>
                        <i className="bx bx-home fs-5" style={{ width: '24px', textAlign: 'center' }}></i>
                        <span className="fw-medium">Voir le site</span>
                    </Link>
                </div>
            </div>
            <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={onClose}></div>
        </>
    );
};

export function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
    const closeSidebar = () => setSidebarOpen(false);

    return (
        <div className="d-flex bg-light" style={{ minHeight: '100vh' }}>
            <AdminSidebar isOpen={sidebarOpen} onClose={closeSidebar} />
            <div className="flex-grow-1 d-flex flex-column admin-content" style={{ marginLeft: '260px' }}>
                <header className="admin-header py-3 px-4 d-flex justify-content-between align-items-center sticky-top">
                    <div className="d-flex align-items-center gap-2">
                        <button
                            className="btn btn-link text-muted p-0 d-lg-none"
                            onClick={toggleSidebar}
                            style={{ textDecoration: 'none' }}
                        >
                            <i className="bx bx-menu fs-4"></i>
                        </button>
                        <h5 className="mb-0 fw-bold text-gradient">Administration</h5>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <span className="badge bg-gradient-primary px-3 py-2">
                            <i className="bx bx-shield me-1"></i>
                            Mode Admin
                        </span>
                        <div className="dropdown">
                            <button className="btn btn-light rounded-circle p-2 border shadow-sm hover-lift" type="button">
                                <i className="bx bx-user fs-5" style={{ color: '#a46497' }}></i>
                            </button>
                        </div>
                    </div>
                </header>
                <main className="p-4 flex-grow-1 animate-fade-in" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)' }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
