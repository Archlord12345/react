import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUIContent } from '../hooks/useUIContent';
import { PageHero } from '../components/PageHero';
import { formatDate } from '../hooks/utils';

export function Brochure() {
  const { getValue } = useUIContent();
  const [brochures, setBrochures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBrochures() {
      try {
        const response = await fetch('/api/brochures');
        if (response.ok) {
          const data = await response.json();
          setBrochures(data);
        }
      } catch (e) {
        console.error('Erreur chargement brochures:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchBrochures();
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div id="main">
      <PageHero
        title={getValue('brochure', 'header') || 'Guides & Brochures'}
        subtitle={getValue('brochure', 'subtitle') || 'Téléchargez les documents officiels du département.'}
        chips={[`${brochures.length} documents`, 'Accès rapide']}
      />
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/a-propos">Département</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Brochures</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row text-center mb-5">
            <div className="col-12">
              <h2 className="fw-bold">{getValue('brochure', 'header') || 'Guides & Brochures'}</h2>
              <p className="text-muted">{getValue('brochure', 'subtitle') || 'Téléchargez les documents officiels du département'}</p>
              <div className="divider mx-auto bg-primary" style={{ width: 80, height: 4 }}></div>
            </div>
          </div>

          <div className="row gy-4">
            {brochures.length === 0 ? (
              <div className="col-12 text-center py-5">
                <i className='bx bx-file-blank fs-1 text-muted mb-3'></i>
                <p className="text-muted">Aucune brochure disponible pour le moment.</p>
              </div>
            ) : (
              brochures.map((b) => (
                <div className="col-md-6 col-lg-4" key={b.id}>
                  <div className="card h-100 border-0 shadow-sm p-4 hover-card transition-all">
                    <div className="d-flex align-items-center mb-4">
                      <div className="icon-box bg-light text-primary rounded p-3 me-3 d-flex align-items-center justify-content-center" style={{ width: "60px", height: "60px" }}>
                        <i className='bx bxs-file-pdf fs-1'></i>
                      </div>
                      <div className="overflow-hidden">
                        <h5 className="fw-bold mb-0 text-truncate">{b.libelle}</h5>
                        <small className="text-muted">
                          {formatDate(b.date_publication)}
                        </small>
                      </div>
                    </div>
                    <p className="text-muted small mb-4 flex-grow-1">
                      {b.description || 'Pas de description disponible pour ce document.'}
                    </p>
                    <a
                      href={`../${b.document}`}
                      className="btn btn-outline-primary btn-sm mt-auto w-100 rounded-pill py-2"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className='bx bx-download me-1'></i> Télécharger
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
