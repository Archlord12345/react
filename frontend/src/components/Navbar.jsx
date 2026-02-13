import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useNavbar } from '../hooks/useNavbar';
import { useDepartement } from '../hooks/useDepartement';

export function Navbar() {
  const { navbar, loading } = useNavbar();
  const { departement } = useDepartement();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  // Fermer le menu mobile lors du changement de route
  useEffect(() => {
    const navbarCollapse = document.getElementById('navbarNav');
    if (navbarCollapse && navbarCollapse.classList.contains('show')) {
      // Utiliser l'instance Bootstrap si disponible pour une fermeture propre
      if (window.bootstrap && window.bootstrap.Collapse) {
        const bsCollapse = window.bootstrap.Collapse.getInstance(navbarCollapse);
        if (bsCollapse) {
          bsCollapse.hide();
        } else {
          navbarCollapse.classList.remove('show');
        }
      } else {
        navbarCollapse.classList.remove('show');
      }
    }

    // Fermer aussi tous les dropdowns ouverts
    const dropdowns = document.querySelectorAll('.dropdown-menu.show');
    dropdowns.forEach(el => el.classList.remove('show'));
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle.show');
    dropdownToggles.forEach(el => {
      el.classList.remove('show');
      el.setAttribute('aria-expanded', 'false');
    });
  }, [location]);

  return (
    <nav className="navbar navbar-expand-lg navbar-light sticky-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <img
            src="../img/logo.png"
            alt="Logo"
            className="cms-logo img-fluid"
          />
          <span>
            {departement?.nom
              ? `Département de ${departement.nom}`
              : 'Département'}
          </span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          {loading ? (
            <ul className="navbar-nav ms-auto align-items-center">
              <li className="nav-item">
                <span className="nav-link">Chargement du menu...</span>
              </li>
            </ul>
          ) : (
            <ul className="navbar-nav ms-auto align-items-center">
              {navbar.map((category) => (
                <li key={category.id} className="nav-item dropdown">
                  <a
                    className={`nav-link dropdown-toggle ${category.links?.some((link) =>
                      isActive(link.url || link.path)
                    )
                        ? 'active'
                        : ''
                      }`}
                    href="#"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {category.nom_fr || category.nom}
                  </a>
                  {category.links && category.links.length > 0 && (
                    <ul className="dropdown-menu dropdown-menu-dark">
                      {category.links.map((link) => {
                        const linkPath =
                          link.url || link.path || `/${link.slug || ''}`;
                        return (
                          <li key={link.id}>
                            <Link
                              className="dropdown-item"
                              to={linkPath}
                            >
                              {link.label_fr || link.titre_fr || link.nom}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              ))}
              <li className="nav-item ms-3">
                <Link className="nav-link btn btn-outline-primary btn-sm px-3" to="/admin/login">
                  <i className="bx bx-lock-alt me-1"></i>Admin
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
}
