import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { normalizeImagePath } from '../hooks/utils';

export function Personnels({ type }) {
  const location = useLocation();
  const [personnels, setPersonnels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const path = location.pathname;
  const activeType = type || (path.includes('administratif') ? 'administratif' : 'permanents');

  const titles = {
    permanents: 'Nos Enseignants Permanents',
    administratif: 'Notre Personnel Administratif',
  };

  const subtitles = {
    permanents: 'Une équipe pédagogique d\'excellence au service de la formation.',
    administratif: 'Le support essentiel au bon fonctionnement du département.',
  };

  const vacataireGrades = ['vacataire', 'invités', 'invite', 'professionnel'];

  useEffect(() => {
    async function fetchPersonnels() {
      setLoading(true);
      try {
        const response = await fetch('/api/personnels');
        if (response.ok) {
          const data = await response.json();
          const filtered = data.filter((p) => {
            const grade = (p.grade || '').toLowerCase();
            const statut = (p.statut || '').toLowerCase();
            const categorie = (p.grade_categorie || '').toLowerCase();

            if (activeType === 'administratif') {
              return (
                statut.includes('administratif') ||
                categorie.includes('administratif')
              );
            }

            const isVacataire =
              statut.includes('vacataire') ||
              categorie.includes('vacataire') ||
              vacataireGrades.includes(grade);

            return !isVacataire;
          });
          setPersonnels(filtered);
        }
      } catch (e) {
        console.error('Erreur chargement personnels:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchPersonnels();
  }, [activeType]);

  const filteredData = personnels.filter(p =>
    searchTerm === '' ||
    (p.nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.prenom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.specialite || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const normalizeGrade = (grade = '') => (
    grade
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  );

  const gradeConfig = [
    { key: 'professeur', label: 'Professeurs' },
    { key: 'maitre de conference', label: 'Maîtres de Conférence' },
    { key: 'charge de cours', label: 'Chargés de Cours' },
    { key: 'assistant', label: 'Assistants' }
  ];

  const groupedByGrade = filteredData.reduce((acc, personnel) => {
    const normalizedGrade = normalizeGrade(personnel.grade || '');
    const knownGrade = gradeConfig.find((grade) => grade.key === normalizedGrade);
    const groupKey = knownGrade ? knownGrade.key : 'autres';
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(personnel);
    return acc;
  }, {});

  const orderedSections = gradeConfig
    .map((grade) => ({
      ...grade,
      items: groupedByGrade[grade.key] || []
    }))
    .filter((section) => section.items.length > 0);

  if (groupedByGrade.autres?.length) {
    orderedSections.push({ key: 'autres', label: 'Autres', items: groupedByGrade.autres });
  }

  const gradeSections = orderedSections.length
    ? orderedSections
    : [{ key: 'tous', label: 'Enseignants', items: filteredData }];

  const heroChips = [
    `${filteredData.length} membres`,
    activeType === 'administratif' ? 'Personnel administratif' : 'Corps enseignant',
    `${gradeSections.length} groupes`
  ];

  const renderPersonnelCard = (p) => {
    const fullName = [p.prenom, p.nom].filter(Boolean).join(' ');

    return (
      <div className="col-lg-3 col-md-4 col-sm-6" key={p.id}>
        <div className="card h-100 border-0 shadow-sm hover-card text-center transition-all teacher-card">
          <div className="card-body p-4">
            <div className="mb-4 position-relative d-inline-block">
              <div className="circle-bg position-absolute top-50 start-50 translate-middle bg-primary w-100 h-100 rounded-circle opacity-5" style={{ zIndex: 0, padding: '10px' }}></div>
              <img
                src={normalizeImagePath(p.photo, '/img/chef_departement.png')}
                alt={p.nom}
                className="rounded-circle border border-4 border-white shadow-sm position-relative teacher-avatar"
                style={{ width: 130, height: 130, objectFit: 'cover', zIndex: 1 }}
                onError={(e) => { e.target.src = '/img/chef_departement.png'; }}
              />
            </div>
            <h5 className="fw-bold mb-1 text-dark">{fullName || p.nom}</h5>
            <span className="badge bg-light text-primary px-3 py-1 rounded-pill mb-3 border border-primary-light small teacher-badge">
              {p.grade || p.fonction || 'Membre'}
            </span>

            <div className="d-flex flex-column gap-2 mb-4 teacher-meta">
              {p.specialite && (
                <p className="small text-muted mb-0 d-flex align-items-center justify-content-center">
                  <i className="bx bx-bookmark me-2 text-primary"></i>
                  <span className="text-truncate" title={p.specialite}>{p.specialite}</span>
                </p>
              )}
              {p.email && (
                <p className="small text-muted mb-0 d-flex align-items-center justify-content-center">
                  <i className="bx bx-envelope me-2 text-primary"></i>
                  <span className="text-truncate" style={{ maxWidth: '180px' }} title={p.email}>{p.email}</span>
                </p>
              )}
              {p.telephone && (
                <p className="small text-muted mb-0 d-flex align-items-center justify-content-center">
                  <i className="bx bx-phone-call me-2 text-primary"></i>
                  <span>{p.telephone}</span>
                </p>
              )}
              {p.adresse && (
                <p className="small text-muted mb-0 d-flex align-items-center justify-content-center">
                  <i className="bx bx-map-pin me-2 text-primary"></i>
                  <span className="text-truncate" style={{ maxWidth: '180px' }} title={p.adresse}>{p.adresse}</span>
                </p>
              )}
            </div>

            <Link to={`/personnel/${p.id}`} className="btn btn-outline-primary btn-sm rounded-pill px-4 w-100 transition-all teacher-action">
              Voir le profil <i className="bx bx-right-arrow-alt ms-1"></i>
            </Link>
          </div>
        </div>
      </div>
    );
  };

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
        title={titles[activeType]}
        subtitle={subtitles[activeType]}
        chips={heroChips}
      />
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/a-propos">Administration</Link></li>
              <li className="breadcrumb-item active" aria-current="page">{titles[activeType]}</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5 bg-white section-dynamic teacher-section">
        <div className="container">
          <div className="row mb-5 text-center">
            <div className="col-lg-8 mx-auto">
              <h2 className="fw-bold mb-3">{titles[activeType]}</h2>
              <p className="text-muted">{subtitles[activeType]}</p>
              <div className="divider mx-auto bg-primary mt-4" style={{ width: 80, height: 4 }}></div>
            </div>
          </div>

          <div className="row mb-5 justify-content-center">
            <div className="col-md-6">
              <div className="input-group search-shell shadow-sm rounded-pill overflow-hidden border">
                <span className="input-group-text bg-white border-0 px-4">
                  <i className="bx bx-search text-primary fs-4"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-0 py-3"
                  placeholder="Rechercher par nom, email ou spécialité..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ outline: 'none', boxShadow: 'none' }}
                />
                {searchTerm && (
                  <button className="btn bg-white border-0 text-muted px-3" onClick={() => setSearchTerm('')}>
                    <i className="bx bx-x fs-4"></i>
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredData.length === 0 ? (
            <div className="col-12 text-center py-5">
              <i className="bx bx-user-x fs-1 text-muted mb-3 opacity-25"></i>
              <p className="text-muted fs-5">Aucun membre trouvé dans cette catégorie.</p>
            </div>
          ) : activeType === 'permanents' ? (
            <div className="d-flex flex-column gap-5">
              {gradeSections.map((section, index) => (
                <div key={section.key} className="grade-block">
                  {index > 0 && <div className="grade-separator"></div>}
                  <div className="d-flex align-items-center gap-3 mb-4 grade-header">
                    <h4 className="fw-bold mb-0 text-uppercase small tracking-widest text-primary">
                      {section.label}
                    </h4>
                    <span className="grade-count">{section.items.length}</span>
                    <div className="flex-grow-1 grade-line"></div>
                  </div>
                  <div className="row g-4 teacher-grid justify-content-center">
                    {section.items.map(renderPersonnelCard)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="row g-4 justify-content-center">
              {filteredData.map(renderPersonnelCard)}
            </div>
          )}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="bg-primary rounded-4 p-4 p-md-5 text-center text-white shadow-lg overflow-hidden position-relative">
            <div className="position-absolute top-0 start-0 w-100 h-100 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <h2 className="fw-bold mb-3">Rejoindre notre équipe ?</h2>
            <p className="lead mb-4 opacity-75">Le département est toujours à la recherche de nouveaux talents et de collaborateurs passionnés.</p>
            <a href="#contact" className="btn btn-light btn-lg rounded-pill px-5 text-primary fw-bold">Nous contacter</a>
          </div>
        </div>
      </section>
    </div>
  );
}
