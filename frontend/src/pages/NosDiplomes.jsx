import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUIContent } from '../hooks/useUIContent';
import { PageHero } from '../components/PageHero';
import { normalizeImagePath } from '../hooks/utils';

export function NosDiplomes() {
  const { getValue } = useUIContent();
  const [succes, setSucces] = useState([]);
  const [debouches, setDebouches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [succesRes, debouchesRes] = await Promise.all([
          fetch('/api/succes'),
          fetch('/api/debouches')
        ]);

        if (succesRes.ok) setSucces(await succesRes.json());
        if (debouchesRes.ok) setDebouches(await debouchesRes.json());
      } catch (e) {
        console.error('Erreur chargement diplômes:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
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
        title={getValue('diplomes', 'header') || 'Success Stories'}
        subtitle={getValue('diplomes', 'subtitle') || 'Découvrez les parcours inspirants de nos anciens étudiants.'}
        chips={[`${succes.length} profils`, `${debouches.length} débouchés`]}
      />
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/a-propos">Département</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Nos Diplômés</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row text-center mb-5">
            <div className="col-12">
              <h2 className="fw-bold">{getValue('diplomes', 'header') || 'Success Stories'}</h2>
              <p className="text-muted">{getValue('diplomes', 'subtitle') || 'Découvrez les parcours inspirants de nos anciens étudiants'}</p>
              <div className="divider mx-auto bg-primary" style={{ width: 80, height: 4 }}></div>
            </div>
          </div>

          <div className="row gy-5">
            {succes.length === 0 ? (
              <div className="col-12 text-center py-5">
                <p className="text-muted">Aucune success story disponible pour le moment.</p>
              </div>
            ) : (
              succes.map((s) => (
                <div className="col-lg-12 mx-auto" key={s.id}>
                  <div className="card border-0 shadow-lg overflow-hidden hover-card transition-all" style={{ minHeight: "450px" }}>
                    <div className="row g-0 h-100">
                      <div className="col-md-4">
                        <img
                          src={normalizeImagePath(s.photo, '/img/chef_departement.png')}
                          className="img-fluid h-100 w-100"
                          style={{ objectFit: "cover", minHeight: "350px" }}
                          alt={s.nom}
                          onError={(e) => { e.target.src = '/img/logo.png'; }}
                        />
                      </div>
                      <div className="col-md-8">
                        <div className="card-body p-lg-5 p-4 d-flex flex-column h-100">
                          <h2 className="card-title text-primary fw-bold display-6 mb-2">{s.nom}</h2>
                          <p className="text-muted fw-bold mb-1 fs-5">{s.profession || ''}</p>
                          <p className="text-muted small mb-0">{s.specialite || ''}</p>

                          <hr className="my-4" />

                          <div className="position-relative">
                            <i className="bx bxs-quote-left text-light position-absolute top-0 start-0 translate-middle-x fs-1 opacity-50" style={{ zIndex: -1 }}></i>
                            <p className="card-text fst-italic fs-5 text-dark" style={{ lineHeight: "1.7", position: "relative" }}>
                              "{s.bibliographie || ''}"
                            </p>
                          </div>

                          <div className="mt-auto pt-4 d-flex gap-2">
                            <span className="badge bg-secondary p-2 px-3 fw-normal">Promo {s.promotion || 'N/A'}</span>
                            <span className="badge bg-info text-dark p-2 px-3 fw-normal">{s.niveau || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="row mt-5 pt-5">
            <div className="col-12">
              <hr className="my-5" />
              <h2 className="fw-bold text-center mb-3">Opportunités de Carrière</h2>
              <p className="lead text-center text-muted mb-5">Découvrez les débouchés professionnels après une formation en Mathématiques</p>

              <div className="row g-4">
                {debouches.length === 0 ? (
                  <div className="col-12 text-center py-4 bg-light rounded">
                    <p className="text-muted mb-0">Données sur les débouchés en cours de mise à jour.</p>
                  </div>
                ) : (
                  debouches.map((d) => (
                    <div className="col-md-6 col-lg-4" key={d.id}>
                      <div className="card h-100 border-0 shadow-sm hover-card bg-light p-2 transition-all">
                        <div className="card-body">
                          <div className="d-flex align-items-center mb-3">
                            <div className="icon-circle bg-primary text-white me-3 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px", borderRadius: "50%" }}>
                              <i className='bx bx-briefcase fs-5'></i>
                            </div>
                            <span className="badge bg-white text-primary border border-primary px-3 py-2 rounded-pill small">
                              {d.diplome_requis}
                            </span>
                          </div>
                          <p className="mb-0 fw-bold fs-5" style={{ color: "#70255a" }}>{d.intitule}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
