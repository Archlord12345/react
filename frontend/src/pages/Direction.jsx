import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { useDepartement } from '../hooks/useDepartement';
import { normalizeImagePath, formatDate } from '../hooks/utils';

export function Direction() {
  const { departement, loading: deptLoading } = useDepartement();
  const [jurys, setJurys] = useState([]);
  const [juryLoading, setJuryLoading] = useState(true);

  useEffect(() => {
    async function fetchJurys() {
      try {
        const res = await fetch('/api/jury');
        if (res.ok) {
          const data = await res.json();
          setJurys(data);
        }
      } catch (e) {
        console.error('Erreur chargement jurys:', e);
      } finally {
        setJuryLoading(false);
      }
    }
    fetchJurys();
  }, []);

  if (deptLoading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  const heroChips = [
    `${jurys.length} jurys`
  ];

  return (
    <div id="main">
      <PageHero
        title="Direction du Département"
        subtitle="L'excellence académique au service des étudiants."
        chips={heroChips}
      />
      {/* BREADCRUMB */}
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link to="/">Accueil</Link>
              </li>
              <li className="breadcrumb-item"><Link to="/a-propos">Département</Link></li>
              <li className="breadcrumb-item active" aria-current="page">
                Direction
              </li>
            </ol>
          </nav>
        </div>
      </section>

      {/* CONTENT */}
      <section className="py-5 section-dynamic direction-hero">
        <div className="container">
          <div className="section-title-wrap text-center mb-5">
            <h2 className="fw-bold">Direction du Département</h2>
            <p className="text-muted">L'excellence académique au service des étudiants</p>
          </div>

          {/* Chef de Département */}
          <div className="row justify-content-center mb-5">
            <div className="col-lg-5 col-md-8 col-12 mx-auto">
              <div className="card border-0 shadow-lg text-center hover-card">
                <div className="card-body p-5">
                  <div className="mb-4 position-relative d-inline-block">
                    <img
                      src={normalizeImagePath(departement?.photo, '/img/chef_departement.png')}
                      alt="Chef de Département"
                      className="rounded-circle border border-4 border-primary img-fluid"
                      style={{ width: 180, height: 180, objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = '/img/logo.png';
                      }}
                    />
                    <div
                      className="position-absolute bottom-0 end-0 bg-primary text-white rounded-circle p-2 shadow"
                      style={{ transform: 'translate(25%, 25%)' }}
                    >
                      <i className="bx bxs-badge-check" style={{ fontSize: '1.5rem' }}></i>
                    </div>
                  </div>
                  <h3 className="fw-bold mb-1">{departement?.nom_chef || 'Chargement...'}</h3>
                  <p
                    className="text-primary text-uppercase fw-bold mb-4 ls-1"
                    style={{ letterSpacing: 1 }}
                  >
                    Chef de Département
                  </p>

                  <div className="d-flex flex-column gap-3 align-items-center">
                    {departement?.email && (
                      <a
                        href={`mailto:${departement.email}`}
                        className="text-decoration-none text-muted d-flex align-items-center gap-2"
                      >
                        <i className="bx bx-envelope text-primary fs-5"></i>{' '}
                        {departement.email}
                      </a>
                    )}
                    {departement?.phone1 && (
                      <div className="text-muted d-flex align-items-center gap-2">
                        <i className="bx bx-phone text-primary fs-5"></i>{' '}
                        {departement.phone1}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Jurys Section */}
      <section className="py-5 bg-light border-top border-bottom section-dynamic direction-jury">
        <div className="container">
          <div className="section-title-wrap mb-4 text-start">
            <h2 className="h3">
              <i className="bx bxs-group text-primary me-2"></i>Compositions des Jurys
            </h2>
            <p className="text-muted">Organisation pédagogique par niveau d'étude</p>
          </div>

          <div className="row g-4 justify-content-center">
            {juryLoading ? (
              <div className="col-12 text-center">
                <div className="spinner-border text-primary"></div>
              </div>
            ) : (
              jurys.map((j) => (
                <div className="col-lg col-md-4 mb-4" key={j.id}>
                  <div className="jury-card shadow-sm hover-card bg-white h-100">
                    <div
                      className="card-header bg-primary text-white p-3 fw-bold"
                      style={{ fontSize: '0.9rem' }}
                    >
                      {j.libelle}
                    </div>
                    <div className="card-body p-3">
                      <div className="jury-member mb-2">
                        <span className="d-block small text-muted text-uppercase fw-bold">
                          Président
                        </span>
                        <span className="text-primary fw-bold">
                          {j.president || 'À déterminer'}
                        </span>
                      </div>
                      <div className="jury-member mb-2">
                        <span className="d-block small text-muted text-uppercase fw-bold">
                          Vice-président
                        </span>
                        <span className="fst-italic">
                          {j.vice_president || 'À déterminer'}
                        </span>
                      </div>
                      <div className="jury-member">
                        <span className="d-block small text-muted text-uppercase fw-bold">
                          Rapporteur
                        </span>
                        <span className="fst-italic text-muted">
                          {j.rapporteur || 'À déterminer'}
                        </span>
                      </div>
                    </div>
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
