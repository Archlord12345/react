import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export function Cours() {
  const [cours, setCours] = useState([]);
  const [loading, setLoading] = useState(true);

  // Regrouper par niveau
  const [niveauxData, setNiveauxData] = useState({});
  const [activeNiveau, setActiveNiveau] = useState('');

  useEffect(() => {
    async function fetchCours() {
      try {
        const response = await fetch('/api/cours');
        if (response.ok) {
          const data = await response.json();
          setCours(data);

          const grouped = {};
          data.forEach(c => {
            const niveau = c.niveau || 'Autres';
            if (!grouped[niveau]) grouped[niveau] = [];
            grouped[niveau].push(c);
          });
          setNiveauxData(grouped);

          const keys = Object.keys(grouped);
          if (keys.length > 0) setActiveNiveau(keys[0]);
        }
      } catch (e) {
        console.error('Erreur chargement cours:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchCours();
  }, []);

  const getDayDetails = (niveauCours) => {
    const now = new Date();
    const daysFr = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const today = daysFr[now.getDay()];
    return { today, coursDuJour: (niveauCours || []).filter(c => c.horaires && c.jours && c.jours.includes(today)) };
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  const { today, coursDuJour } = getDayDetails(niveauxData[activeNiveau]);
  const totalCours = cours.length;
  const totalNiveaux = Object.keys(niveauxData).length;
  const coursAujourdHui = cours.filter((c) => c.jours && c.jours.includes(today)).length;
  const coursStats = [
    { label: 'Cours', value: totalCours, icon: 'bx-book-open' },
    { label: 'Niveaux', value: totalNiveaux, icon: 'bx-layer' },
    { label: `Cours du ${today}`, value: coursAujourdHui, icon: 'bx-calendar' }
  ];

  return (
    <div id="main">
      <header className="page-header programmes-hero">
        <div className="container py-4">
          <h1 className="display-4 fw-bold text-white">Cours et Horaires</h1>
          <p className="lead text-white">Consultez les cours offerts et planifiez votre semestre.</p>
          <div className="programmes-hero-meta">
            <span className="hero-chip">{totalCours} cours</span>
            <span className="hero-chip">{totalNiveaux} niveaux</span>
            <span className="hero-chip">{coursAujourdHui} aujourd'hui</span>
          </div>
        </div>
      </header>
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/nos-diplomes">Études</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Cours et Horaires</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="container py-5 cours-section section-dynamic">
        <div className="row g-3 mb-4 course-stats justify-content-center">
          {coursStats.map((stat) => (
            <div className="col-md-4 col-sm-6" key={stat.label}>
              <div className="stat-card">
                <div className="stat-icon bg-primary-subtle text-primary">
                  <i className={`bx ${stat.icon}`}></i>
                </div>
                <div>
                  <h3 className="stat-value">{stat.value}</h3>
                  <p className="stat-label">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="row">
          <div className="col-lg-3 mb-4 mb-lg-0">
            <h3 className="h5 fw-bold mb-4" style={{ color: "#70255a" }}>Parcourir les niveaux</h3>
            <div className="nav flex-column nav-pills shadow-sm rounded overflow-hidden" id="v-pills-tab" role="tablist">
              {Object.keys(niveauxData).map((niveau) => (
                <button
                  key={niveau}
                  className={`nav-link border-0 text-start py-3 px-4 fw-bold ${activeNiveau === niveau ? 'active' : 'bg-white text-dark'}`}
                  style={{ borderRadius: 0, borderBottom: "1px solid #f0f0f0", transition: "all 0.2s" }}
                  onClick={() => setActiveNiveau(niveau)}
                >
                  {niveau}
                </button>
              ))}
            </div>
          </div>

          <div className="col-lg-9">
            <div className="tab-content">
              <div className="tab-pane fade show active">
                <h2 className="fw-bold mb-4" style={{ color: "#70255a" }}>Cours de {activeNiveau}</h2>
                <div className="row">
                  <div className="col-md-8">
                    {niveauxData[activeNiveau]?.length === 0 ? (
                      <p className="text-muted">Aucun cours trouvé pour ce niveau.</p>
                    ) : (
                      niveauxData[activeNiveau]?.map((c) => (
                        <div className="course-card border-start border-5 p-4 bg-white shadow-sm mb-4 rounded-end transition-all hover-card" key={c.id} style={{ borderLeftColor: "#a46497" }}>
                          <h4 className="fw-bold mb-3" style={{ color: "#70255a" }}>
                            <i className='bx bxs-book me-2'></i> {c.code} - {c.intitule}
                          </h4>
                          {c.enseignant_nom && (
                            <div className="d-flex align-items-center mb-2 text-muted">
                              <i className='bx bx-user me-2 text-primary'></i> {c.enseignant_nom}
                            </div>
                          )}
                          {c.horaires && (
                            <div className="d-flex align-items-center mb-2 text-muted">
                              <i className='bx bx-time me-2 text-primary'></i> {c.horaires}
                            </div>
                          )}
                          {c.jours && (
                            <div className="d-flex align-items-start mb-2 text-muted">
                              <i className='bx bx-calendar me-2 text-primary mt-1'></i>
                              <div className="d-flex flex-wrap gap-1">
                                {c.jours.split(',').map((jour, idx) => (
                                  <span key={idx} className="badge bg-primary-light text-primary">{jour.trim()}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {c.salle && (
                            <div className="d-flex align-items-center text-muted">
                              <i className='bx bx-building me-2 text-primary'></i> {c.salle}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="col-md-4">
                    <div className="schedule-block bg-light p-4 rounded shadow-sm border">
                      <h3 className="h5 fw-bold mb-4" style={{ color: "#70255a" }}>
                        <i className='bx bx-calendar me-2'></i> Horaire du jour
                      </h3>
                      {coursDuJour.length === 0 ? (
                        <p className="text-muted fst-italic small">Aucun cours programmé ce {today}.</p>
                      ) : (
                        coursDuJour.map((c) => (
                          <div className="schedule-item border-start border-primary border-4 ps-3 bg-white p-3 shadow-sm mb-3 rounded" key={c.id}>
                            <span className="day-badge text-uppercase x-small fw-bold text-primary d-block mb-1">
                              {c.jours ? c.jours.split(',').map(j => j.trim()).join(', ') : today}
                            </span>
                            <span className="time fw-bold d-block mb-1">{c.horaires}</span>
                            <span className="course-title d-block mb-1 fw-bold">{c.intitule}</span>
                            <span className="location small text-muted">
                              <i className='bx bx-map-pin me-1 text-primary'></i> {c.salle || 'À préciser'}
                            </span>
                          </div>
                        ))
                      )}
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
