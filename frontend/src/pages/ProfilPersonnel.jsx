import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { PageHero } from '../components/PageHero';
import { normalizeImagePath } from '../hooks/utils';

export function ProfilPersonnel() {
  const { id } = useParams();
  const [personnel, setPersonnel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPersonnel() {
      try {
        const response = await fetch(`/api/personnels/${id}`);
        if (response.ok) {
          const data = await response.json();
          setPersonnel(data);
        } else {
          setError('Personnel non trouvé');
        }
      } catch (e) {
        setError('Erreur de connexion');
        console.error('Erreur chargement profil:', e);
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      fetchPersonnel();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (error || !personnel) {
    return (
      <div className="container py-5 text-center">
        <h2>Personnel non trouvé</h2>
        <p className="text-muted">{error || 'Le profil demandé n\'existe pas.'}</p>
        <Link to="/enseignants-permanents" className="btn btn-primary rounded-pill px-4">Retour à la liste</Link>
      </div>
    );
  }

  const fullNameParts = [personnel.prenom, personnel.nom].filter(Boolean);
  const fullName = fullNameParts.length ? fullNameParts.join(' ') : (personnel.nom || 'Profil');
  const displayGrade = personnel.grade || personnel.role || 'Profil';
  const theses = personnel.theses?.filter(t => t.type === 'Thèse') || [];
  const memoires = personnel.theses?.filter(t => t.type === 'Mémoire') || [];
  const heroChips = [
    displayGrade,
    `${theses.length} thèses`,
    `${memoires.length} mémoires`
  ];

  return (
    <div id="main">
      <PageHero
        title={fullName}
        subtitle="Profil et activités académiques"
        chips={heroChips}
      />
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item">Administration</li>
              <li className="breadcrumb-item active" aria-current="page">Profil</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-9 mx-auto">
              <div className="profile-header d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5 pb-4 border-bottom border-primary border-2">
                <div className="mb-4 mb-md-0">
                  <h2 className="fw-bold text-dark mb-1">{fullName}</h2>
                  <p className="text-primary fs-4 fw-bold mb-0">{displayGrade}</p>
                </div>
                <div className="flex-shrink-0">
                  <img
                    src={normalizeImagePath(personnel.photo, '/img/chef_departement.png')}
                    alt={fullName}
                    className="rounded shadow-lg border border-4 border-white"
                    style={{ width: "200px", height: "240px", objectFit: "cover" }}
                    onError={(e) => { e.target.src = '/img/logo.png'; }}
                  />
                </div>
              </div>

              <div className="row g-5 mb-5">
                <div className="col-md-5">
                  <h4 className="fw-bold mb-4 text-uppercase small tracking-wider" style={{ color: "#70255a" }}>Informations de contact</h4>

                  <div className="d-flex flex-column gap-3">
                    <div className="d-flex align-items-center">
                      <div className="icon-circle bg-light text-primary me-3 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px", borderRadius: "50%" }}>
                        <i className='bx bx-envelope fs-5'></i>
                      </div>
                      <div>
                        <small className="text-muted d-block">Courriel</small>
                        <span className="fw-bold">{personnel.email || 'Non renseigné'}</span>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div className="icon-circle bg-light text-primary me-3 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px", borderRadius: "50%" }}>
                        <i className='bx bx-phone fs-5'></i>
                      </div>
                      <div>
                        <small className="text-muted d-block">Téléphone</small>
                        <span className="fw-bold">{personnel.telephone ? `+237 ${personnel.telephone}` : 'Non renseigné'}</span>
                      </div>
                    </div>

                    <div className="d-flex align-items-center">
                      <div className="icon-circle bg-light text-primary me-3 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px", borderRadius: "50%" }}>
                        <i className='bx bx-map-pin fs-5'></i>
                      </div>
                      <div>
                        <small className="text-muted d-block">Bureau</small>
                        <span className="fw-bold">{personnel.bureau || 'Non renseigné'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-7">
                  <h4 className="fw-bold mb-4 text-uppercase small tracking-wider" style={{ color: "#70255a" }}>Domaines d'Expertise</h4>
                  {personnel.expertise ? (
                    <ul className="list-group list-group-flush border-0">
                      {personnel.expertise.split(',').map((e, idx) => (
                        <li key={idx} className="list-group-item bg-transparent border-0 ps-0 d-flex align-items-center">
                          <i className='bx bx-check-circle text-success me-2'></i> {e.trim()}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted italic">Non renseigné</p>
                  )}
                </div>
              </div>

              {/* Sections with Purple headers matching original design */}
              <div className="sections-container d-flex flex-column gap-4">
                <div className="card border-0 shadow-sm overflow-hidden">
                  <div className="card-header border-0 fs-5 fw-bold text-white py-3 ps-4" style={{ backgroundColor: "#a370f7" }}>
                    Informations Générales
                  </div>
                  <div className="card-body bg-dark text-light p-4">
                    <p className="fw-bold text-primary mb-2">Unités de Recherche</p>
                    <ul className="mb-4">
                      {personnel.unite_recherche ? (
                        personnel.unite_recherche.split(',').map((u, idx) => <li key={idx}>{u.trim()}</li>)
                      ) : (
                        <li>Département de Mathématiques</li>
                      )}
                    </ul>
                    <div className="row g-4">
                      <div className="col-sm-6">
                        <p className="fw-bold text-primary mb-1">Bureau</p>
                        <p className="mb-0">{personnel.bureau || 'Non renseigné'}</p>
                      </div>
                      <div className="col-sm-6">
                        <p className="fw-bold text-primary mb-1">Grade</p>
                        <p className="mb-0">{displayGrade}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm overflow-hidden">
                  <div className="card-header border-0 fs-5 fw-bold text-white py-3 ps-4" style={{ backgroundColor: "#a370f7" }}>
                    Enseignent
                  </div>
                  <div className="card-body bg-dark text-light p-4">
                    {personnel.ues && personnel.ues.length > 0 ? (
                      <ul className="list-group list-group-flush bg-transparent">
                        {personnel.ues.map((ue, idx) => (
                          <li key={idx} className="list-group-item bg-transparent text-light border-secondary border-opacity-25 px-0">
                            <strong>{ue.intitule}</strong> <span className="text-primary mx-2">|</span> {ue.niveau}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted italic mb-0">Aucun enseignement enregistré pour le moment.</p>
                    )}
                  </div>
                </div>

                <div className="card border-0 shadow-sm overflow-hidden">
                  <div className="card-header border-0 fs-5 fw-bold text-white py-3 ps-4" style={{ backgroundColor: "#a370f7" }}>
                    Direction de Thèse et Mémoire
                  </div>
                  <div className="card-body bg-dark text-light p-4">
                    <div className="row g-4">
                      <div className="col-md-6">
                        <p className="fw-bold text-primary mb-3">Thèses de Doctorat</p>
                        <ul className="list-unstyled">
                          {theses.length > 0 ? (
                            theses.map((t, idx) => (
                              <li key={idx} className="mb-2 d-flex">
                                <i className='bx bx-check-circle text-success me-2 mt-1'></i>
                                <span>{t.titre} <small className="text-muted">({t.auteur}, {t.annee})</small></span>
                              </li>
                            ))
                          ) : (
                            <li className="text-muted small">Aucune thèse enregistrée.</li>
                          )}
                        </ul>
                      </div>
                      <div className="col-md-6">
                        <p className="fw-bold text-primary mb-3">Mémoires</p>
                        <ul className="list-unstyled">
                          {memoires.length > 0 ? (
                            memoires.map((m, idx) => (
                              <li key={idx} className="mb-2 d-flex">
                                <i className='bx bx-check-circle text-success me-2 mt-1'></i>
                                <span>{m.titre} <small className="text-muted">({m.auteur}, {m.annee})</small></span>
                              </li>
                            ))
                          ) : (
                            <li className="text-muted small">Aucun mémoire enregistré.</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
