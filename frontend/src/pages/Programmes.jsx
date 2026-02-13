import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export function Programmes({ type = '1er-cycle' }) {
  const [cours, setCours] = useState([]);
  const [personnels, setPersonnels] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [cursus, setCursus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [coursRes, ensRes, programmesRes, cursusRes] = await Promise.all([
          fetch('/api/cours'),
          fetch('/api/personnels'),
          fetch('/api/programmes'),
          fetch('/api/cursus')
        ]);

        if (coursRes.ok) {
          const coursData = await coursRes.json();
          setCours(coursData);
        }
        if (ensRes.ok) {
          const personnelsData = await ensRes.json();
          setPersonnels(personnelsData);
        }
        if (programmesRes.ok) {
          const programmesData = await programmesRes.json();
          setProgrammes(programmesData);
        }
        if (cursusRes.ok) {
          const cursusData = await cursusRes.json();
          setCursus(cursusData);
        }
      } catch (e) {
        console.error('Erreur chargement programmes:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [type]);

  const isFirstCycle = type === '1er-cycle';
  const romanToNumber = (value = '') => {
    const romanMap = { i: 1, v: 5, x: 10, l: 50, c: 100 };
    const chars = value.toLowerCase().split('');
    return chars.reduce((total, current, index) => {
      const currentVal = romanMap[current] || 0;
      const nextVal = romanMap[chars[index + 1]] || 0;
      if (currentVal < nextVal) return total - currentVal;
      return total + currentVal;
    }, 0);
  };
  const extractLevelNumbers = (label = '') => {
    const numbers = [];
    const digitMatches = label.match(/\d+/g);
    if (digitMatches) numbers.push(...digitMatches.map(Number));
    const romanMatches = label.match(/\b[ivxlc]+\b/gi);
    if (romanMatches) {
      romanMatches.forEach((roman) => {
        const parsed = romanToNumber(roman);
        if (parsed) numbers.push(parsed);
      });
    }
    return numbers;
  };
  const getLevelRange = (label = '') => {
    const values = extractLevelNumbers(label);
    if (!values.length) return { min: null, max: null };
    return { min: Math.min(...values), max: Math.max(...values) };
  };
  const extractNiveauNumber = (label = '') => {
    const { min } = getLevelRange(label);
    return min;
  };
  const isHigherCycleLabel = (label = '') => {
    const lower = label.toLowerCase();
    return (
      lower.includes('master') ||
      lower.includes('doctorat') ||
      lower.includes('cycle supérieur') ||
      lower.includes('cycle superieur') ||
      lower.includes('supérieur') ||
      lower.includes('superieur') ||
      /\bm[12]\b/.test(lower) ||
      /\bd[1-4]\b/.test(lower)
    );
  };
  const isFirstCycleLabel = (label = '') => {
    const lower = label.toLowerCase();
    if (!lower) return false;
    if (isHigherCycleLabel(lower)) return false;
    if (lower.includes('licence') || /\bl[1-3]\b/.test(lower)) return true;
    const { max } = getLevelRange(lower);
    if (max !== null) return max <= 3;
    return false;
  };

  const filteredCours = cours.filter((c) => {
    const niveau = c.niveau || '';
    return isFirstCycle ? isFirstCycleLabel(niveau) : niveau && !isFirstCycleLabel(niveau);
  });
  const niveaus = Array.from(new Set(filteredCours.map((c) => c.niveau).filter(Boolean))).sort(
    (a, b) => {
      const aNum = extractNiveauNumber(a) ?? Number.MAX_SAFE_INTEGER;
      const bNum = extractNiveauNumber(b) ?? Number.MAX_SAFE_INTEGER;
      if (aNum !== bNum) return aNum - bNum;
      return a.localeCompare(b, 'fr', { numeric: true });
    }
  );

  const team = personnels.filter(e =>
    isFirstCycle
      ? ['assistant', 'chargé de cours', 'maitre de conference', 'professeur'].includes(e.grade?.toLowerCase())
      : ['professeur', 'maitre de conference'].includes(e.grade?.toLowerCase())
  ).slice(0, 6);

  const [debouches, setDebouches] = useState([]);

  useEffect(() => {
    async function fetchDebouches() {
      try {
        const res = await fetch('/api/debouches');
        if (res.ok) setDebouches(await res.json());
      } catch (e) {
        console.error('Erreur chargement débouchés:', e);
      }
    }
    fetchDebouches();
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  const diplomeLabels = {
    licence: 'Licence',
    master: 'Master',
    doctorat: 'Doctorat'
  };

  const debouchesForCycle = debouches.filter((deb) => {
    const diplome = (deb.diplome_requis || '').toLowerCase();
    if (isFirstCycle) return diplome.includes('licence');
    return diplome.includes('master') || diplome.includes('doctorat');
  });

  const debouchesByDiplome = debouchesForCycle.reduce((acc, deb) => {
    const key = (deb.diplome_requis || 'autres').toLowerCase();
    if (!acc[key]) acc[key] = [];
    acc[key].push(deb);
    return acc;
  }, {});

  const diplomeOrder = isFirstCycle ? ['licence'] : ['master', 'doctorat'];

  const programmesForCycle = programmes.filter((programme) => {
    const cycle = (programme.cycle || '').toLowerCase();
    if (isFirstCycle) {
      return cycle.includes('1er') || cycle.includes('premier') || cycle.includes('licence');
    }
    if (cycle.includes('1er') || cycle.includes('premier') || cycle.includes('licence')) {
      return false;
    }
    return (
      cycle.includes('cycle') ||
      cycle.includes('doctorat') ||
      cycle.includes('supérieur') ||
      cycle.includes('master')
    );
  });

  const cursusForCycle = cursus.filter((item) => {
    const niveau = (item.niveau || '').toLowerCase();
    const { min, max } = getLevelRange(niveau);
    if (isFirstCycle) {
      if (isHigherCycleLabel(niveau)) return false;
      if (max !== null) return max <= 3;
      return niveau.includes('licence') || niveau.includes('niveau') || niveau.includes('niveaux');
    }
    if (isHigherCycleLabel(niveau)) return true;
    if (max !== null) return max >= 4 || (min !== null && min >= 4);
    return niveau.includes('master') || niveau.includes('transversal') || niveau.includes('doctorat');
  });

  const cursusByType = cursusForCycle.reduce((acc, item) => {
    const key = item.type || 'Parcours';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const programmeIcons = {
    '1er cycle': 'bx-book-open',
    'cycle supérieur': 'bx-layer',
    doctorat: 'bx-crown',
    master: 'bx-layer'
  };

  const cursusIcons = {
    'filière mathématiques': 'bx-calculator',
    'autres filières': 'bx-sitemap',
    professionnalisant: 'bx-briefcase'
  };

  const programStats = [
    { label: 'Programmes', value: programmesForCycle.length, icon: 'bx-layer' },
    { label: 'Cours', value: filteredCours.length, icon: 'bx-book-open' },
    { label: 'Enseignants', value: team.length, icon: 'bx-user' }
  ];
  const programmeHighlights = [
    { label: 'Niveaux', value: niveaus.length, icon: 'bx-grid' },
    { label: 'Cursus', value: cursusForCycle.length, icon: 'bx-layer' },
    { label: 'Débouchés', value: debouchesForCycle.length, icon: 'bx-briefcase' }
  ];

  return (
    <div id="main">
      <header className="page-header programmes-hero">
        <div className="container">
          <h1 className="display-4 fw-bold">
            {isFirstCycle ? 'Programme de 1er cycle' : 'Programme de Cycles Supérieurs'}
          </h1>
          <p className="lead">L'excellence au service de la formation et de la recherche</p>
          <div className="programmes-hero-meta">
            <span className="hero-chip">{isFirstCycle ? 'Licence' : 'Master / Doctorat'}</span>
            <span className="hero-chip">{filteredCours.length} cours</span>
            <span className="hero-chip">{team.length} enseignants</span>
          </div>
        </div>
      </header>
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/nos-diplomes">Études</Link></li>
              <li className="breadcrumb-item active" aria-current="page">
                {isFirstCycle ? '1er cycle' : 'Cycles Supérieurs'}
              </li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="container mb-5 mt-0 pt-0 section-dynamic programmes-section">
        <div className="row">
          <div className="col-lg-3 programmes-sidebar mb-4 mb-lg-0">
            <div className="programme-snapshot">
              <div className="snapshot-header">
                <span className="snapshot-tag">{isFirstCycle ? '1er cycle' : 'Cycle supérieur'}</span>
                <h4 className="fw-bold mb-2">Repères clés</h4>
                <p className="text-muted small mb-0">
                  Un aperçu rapide des piliers académiques du département.
                </p>
              </div>
              <div className="snapshot-metrics">
                {programmeHighlights.map((item) => (
                  <div className="snapshot-metric" key={item.label}>
                    <span className="snapshot-icon">
                      <i className={`bx ${item.icon}`}></i>
                    </span>
                    <div>
                      <div className="snapshot-value">{item.value}</div>
                      <div className="snapshot-label">{item.label}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="snapshot-footer">
                <span className="snapshot-pill">
                  <i className="bx bx-award"></i>
                  {isFirstCycle ? 'Licence en Mathématiques' : 'Master / Doctorat'}
                </span>
                <span className="snapshot-pill">
                  <i className="bx bx-calendar"></i>
                  {filteredCours.length} cours offerts
                </span>
              </div>
              <div className="programme-nav">
                <a href="#programme-presentation">Présentation <i className="bx bx-chevron-right"></i></a>
                <a href="#programme-cursus">Cursus <i className="bx bx-chevron-right"></i></a>
                <a href="#programme-cours">Cours par niveau <i className="bx bx-chevron-right"></i></a>
                <a href="#programme-debouches">Débouchés <i className="bx bx-chevron-right"></i></a>
                <a href="#programme-equipe">Équipe <i className="bx bx-chevron-right"></i></a>
              </div>
            </div>
          </div>

          <div className="col-lg-9 content-area ps-lg-5 programmes-content">
            <blockquote className="blockquote fst-italic text-muted mb-4 border-start ps-3 program-quote" style={{ borderLeft: '4px solid #a46497 !important' }}>
              « L'essence même de la réflexion c'est de comprendre ce qu'on n'avait pas compris »
              <footer className="blockquote-footer mt-1">Gaston Bachelard</footer>
            </blockquote>

            <div className="row g-3 mb-4 program-stats">
              {programStats.map((stat) => (
                <div className="col-md-4" key={stat.label}>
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

            <h2>
              {isFirstCycle ? 'Programme de 1er Cycle (Licence)' : 'Programme de Cycles Supérieurs'}
            </h2>
            <p className="section-subtitle">
              Diplôme délivré : <strong>{isFirstCycle ? 'Licence en Mathématiques' : 'Master / Doctorat en Mathématiques'}</strong>
            </p>

            {programmesForCycle.length > 0 && (
              <>
                <h5 className="program-title mt-4" id="programme-presentation">Présentation du programme</h5>
                <div className="row g-3">
                  {programmesForCycle.map((programme) => {
                    const cycleKey = (programme.cycle || '').toLowerCase();
                    const icon = programmeIcons[cycleKey] || 'bx-book-open';
                    return (
                      <div className="col-md-6" key={programme.id}>
                        <div className="card h-100 border-0 shadow-sm hover-card p-4">
                          <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="icon-box bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: 52, height: 52 }}>
                              <i className={`bx ${icon} fs-3`}></i>
                            </div>
                            <div>
                              <h6 className="fw-bold mb-1 text-uppercase small text-muted">{programme.cycle}</h6>
                              <h5 className="fw-bold mb-0">{programme.diplome}</h5>
                            </div>
                          </div>
                          <p className="text-muted mb-0">{programme.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {cursusForCycle.length > 0 && (
              <>
                <h5 className="program-title mt-5" id="programme-cursus">Cursus & matières clés</h5>
                {Object.entries(cursusByType).map(([type, items]) => {
                  const typeKey = type.toLowerCase();
                  const icon = cursusIcons[typeKey] || 'bx-layer';
                  return (
                    <div className="mb-4" key={type}>
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <div className="icon-box bg-light text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                          <i className={`bx ${icon}`}></i>
                        </div>
                        <h6 className="text-uppercase small text-muted mb-0">{type}</h6>
                      </div>
                      <div className="row g-3">
                        {items.map((item) => (
                          <div className="col-md-6" key={item.id}>
                            <div className="card h-100 border-0 shadow-sm p-3">
                              <h6 className="fw-bold mb-2">
                                <i className="bx bx-bookmark text-primary me-2"></i>
                                {item.niveau}
                              </h6>
                              <ul className="list-unstyled small text-muted mb-0">
                                {(item.matieres || '')
                                  .split(',')
                                  .map((matiere, idx) => (
                                    <li key={idx} className="d-flex align-items-start gap-2 mb-1">
                                      <i className="bx bx-check text-success mt-1"></i>
                                      <span>{matiere.trim()}</span>
                                    </li>
                                  ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            <h5 className="program-title" id="programme-cours">Cours par niveau</h5>
            <div className="accordion shadow-sm programme-levels" id="coursAccordion">
              {niveaus.map((niveau, idx) => {
                const coursNiveau = filteredCours.filter(c => c.niveau === niveau);
                return (
                  <div className="accordion-item" key={idx}>
                    <h2 className="accordion-header" id={`heading${idx}`}>
                      <button
                        className={`accordion-button ${idx === 0 ? '' : 'collapsed'}`}
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#collapse${idx}`}
                        aria-expanded={idx === 0}
                        aria-controls={`collapse${idx}`}
                      >
                        <div className="d-flex w-100 align-items-center justify-content-between gap-3">
                          <span className="fw-bold">{niveau}</span>
                          <span className="level-badge">{coursNiveau.length} cours</span>
                        </div>
                      </button>
                    </h2>
                    <div
                      id={`collapse${idx}`}
                      className={`accordion-collapse collapse ${idx === 0 ? 'show' : ''}`}
                      aria-labelledby={`heading${idx}`}
                      data-bs-parent="#coursAccordion"
                    >
                      <div className="accordion-body">
                        {coursNiveau.length > 0 ? (
                          <div className="programme-course-list">
                            {coursNiveau.map((c, cIdx) => (
                              <div className="programme-course-item" key={cIdx}>
                                <div className="course-icon">
                                  <i className="bx bxs-book"></i>
                                </div>
                                <div className="course-content flex-grow-1">
                                  <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-1">
                                    <h6 className="fw-bold mb-0">
                                      {c.code || ''} {c.code ? '-' : ''} {c.intitule}
                                    </h6>
                                    {c.horaires && (
                                      <span className="course-pill">
                                        <i className="bx bx-time"></i>
                                        {c.horaires}
                                      </span>
                                    )}
                                  </div>
                                  {c.enseignant_nom && (
                                    <p className="small text-muted mb-1">
                                      <i className="bx bx-user me-2"></i>{c.enseignant_nom}
                                    </p>
                                  )}
                                  {c.salle && (
                                    <p className="small text-muted mb-0">
                                      <i className="bx bx-building me-2"></i>{c.salle}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted">Aucun cours trouvé pour ce niveau.</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DEBOUCHES */}
            {debouchesForCycle.length > 0 ? (
              <>
                <h5 className="program-title mt-5" id="programme-debouches">Débouchés et opportunités</h5>
                {diplomeOrder.map((key) => {
                  const items = debouchesByDiplome[key];
                  if (!items || items.length === 0) return null;
                  return (
                    <div className="mb-4" key={key}>
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <span className="badge bg-primary-subtle text-primary border border-primary px-3 py-2 rounded-pill">
                          {diplomeLabels[key] || key}
                        </span>
                        <span className="small text-muted">Débouchés associés au cycle {diplomeLabels[key] || key}</span>
                      </div>
                      <div className="row g-3">
                        {items.map((deb) => (
                          <div className="col-md-6" key={deb.id}>
                            <div className="d-flex align-items-start p-3 bg-white shadow-sm rounded border-start border-4 border-primary h-100">
                              <div className="icon-box-premium me-3" style={{ padding: '8px', borderRadius: '8px' }}>
                                <i className="bx bx-briefcase fs-4"></i>
                              </div>
                              <div>
                                <h6 className="fw-bold mb-1">{deb.intitule}</h6>
                                <p className="small text-muted mb-0">Diplôme requis : {deb.diplome_requis}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </>
            ) : (
              <div className="alert alert-light border mt-4">
                Aucun débouché disponible pour ce cycle actuellement.
              </div>
            )}

            <h5 className="program-title mt-5" id="programme-equipe">Équipe {isFirstCycle ? 'enseignante' : 'de recherche'}</h5>
            <div className="row g-4">
              {team.map((ens, idx) => (
                <div className="col-md-6" key={idx}>
                  <div className="card h-100 border-0 shadow-sm hover-card">
                    <div className="card-body">
                      <h6 className="card-title fw-bold mb-1">{ens.nom}</h6>
                      <p className="small text-primary fw-bold mb-2">{ens.grade}</p>
                      {ens.email && (
                        <p className="small mb-0 text-muted">
                          <i className="bx bx-envelope text-primary me-2"></i>{ens.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
