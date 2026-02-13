import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUIContent } from '../hooks/useUIContent';
import { normalizeImagePath, formatDate } from '../hooks/utils';
import { PageHero } from '../components/PageHero';

export function Recherche({ type = 'axes' }) {
  const { getValue } = useUIContent();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        let endpoint = '';
        switch (type) {
          case 'axes':
            endpoint = '/api/recherche/axes';
            break;
          case 'centres':
            endpoint = '/api/recherche/centres';
            break;
          case 'publications':
            endpoint = '/api/recherche/publications';
            break;
          case 'seminaires':
            endpoint = '/api/recherche/seminaires';
            break;
          case 'theses':
            const [resTheses, resMemoires] = await Promise.all([
              fetch('/api/theses'),
              fetch('/api/memoires')
            ]);
            const theses = resTheses.ok ? await resTheses.json() : [];
            const memoires = resMemoires.ok ? await resMemoires.json() : [];
            setData([...theses.map(t => ({ ...t, typeDoc: 'Thèse' })), ...memoires.map(m => ({ ...m, typeDoc: 'Mémoire' }))]);
            setLoading(false);
            return;
          default:
            endpoint = '/api/laboratoire';
        }

        const response = await fetch(endpoint);
        if (response.ok) {
          const result = await response.json();
          setData(result);
        }
      } catch (e) {
        console.error('Erreur chargement recherche:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [type]);

  const titles = {
    axes: 'Axes de Recherche',
    centres: 'Centres et Instituts Associés',
    publications: 'Publications Récentes',
    seminaires: 'Séminaires et Colloques',
    theses: 'Thèses et Mémoires',
  };

  const breadcrumbs = {
    axes: 'Axes de recherche',
    centres: 'Centres et instituts',
    publications: 'Publications',
    seminaires: 'Séminaires et colloques',
    theses: 'Thèses et mémoires',
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  const stats = [
    { label: titles[type], value: data.length, icon: 'bx-atom' }
  ];
  const heroChips = [
    `${data.length} éléments`,
    titles[type],
    type === 'seminaires' ? 'Événements' : 'Recherche'
  ];

  const renderContent = () => {
    if (data.length === 0) {
      return (
        <div className="col-12 text-center py-5">
          <i className="bx bx-folder-open fs-1 text-muted mb-3"></i>
          <p className="text-muted">Aucune donnée disponible pour cette section.</p>
        </div>
      );
    }

    switch (type) {
      case 'axes':
        return data.map((item, index) => {
          const icons = ['bx-line-chart', 'bx-code-block', 'bx-shape-triangle', 'bx-trending-up'];
          const imageUrl = normalizeImagePath(item.photo || item.image);
          const title = item.titre_fr || item.libelle || 'Axe de Recherche';
          const description = item.description_fr || item.description || '';
          const coordinator = item.coordonateur || item.coordinateur || 'Non spécifié';

          return (
            <div className="col-lg-6 mb-4" key={item.id || index}>
              <div className="card h-100 border-0 shadow-sm overflow-hidden hover-card transition-all">
                <div className="position-relative bg-light" style={{ minHeight: '200px' }}>
                  {imageUrl && !imageUrl.includes('uy1_campus.jpg') ? (
                    <img
                      src={imageUrl}
                      className="w-100"
                      alt={title}
                      style={{ height: 'auto', display: 'block', maxHeight: '400px', objectFit: 'contain' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : null}
                </div>

                <div className="card-body p-4">
                  <h4 className="card-title fw-bold text-dark mb-3">{title}</h4>

                  <div className="d-flex align-items-center gap-2 mb-3">
                    <div className="icon-xs bg-light text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: 30, height: 30 }}>
                      <i className="bx bx-user fs-6"></i>
                    </div>
                    <div>
                      <p className="small text-muted mb-0">Coordinateur: <span className="fw-bold text-dark">{coordinator}</span></p>
                    </div>
                  </div>

                  {description && (
                    <p className="text-muted small lh-base mb-4 line-clamp-3">{description}</p>
                  )}

                  <button className="btn btn-outline-primary btn-sm rounded-pill px-4">En savoir plus</button>
                </div>
              </div>
            </div>
          );
        });

      case 'centres':
        return data.map((item, index) => {
          const colors = ['#70255a', '#2c3e50', '#16a085', '#2980b9'];
          return (
            <div className="col-lg-6 mb-4" key={item.id || index}>
              <div className="card h-100 border-0 shadow-sm hover-card overflow-hidden">
                <div className="position-relative">
                  <img src={normalizeImagePath(item.logo)} className="card-img-top" alt={item.nom} style={{ height: 220, objectFit: 'cover' }} />
                  <div className="position-absolute top-0 start-0 w-100 h-100" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' }}></div>
                  <div className="position-absolute bottom-0 start-0 p-4">
                    <h3 className="card-title text-white mb-0 fw-bold">{item.nom}</h3>
                  </div>
                </div>
                <div className="card-body p-4">
                  <p className="card-text text-muted mb-4">{item.description || 'Description du centre de recherche en cours d\'actualisation.'}</p>
                  <div className="d-flex justify-content-between align-items-center mt-auto">
                    {item.localisation && (
                      <span className="small text-muted"><i className="bx bx-map me-2"></i>{item.localisation}</span>
                    )}
                    {item.lien && item.lien !== '#' && (
                      <a href={item.lien} target="_blank" rel="noopener noreferrer" className="btn btn-brand btn-sm rounded-pill px-4">
                        Consulter <i className="bx bx-link-external ms-1"></i>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        });

      case 'publications':
        return (
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-bottom py-4 px-4">
                <div className="d-flex align-items-center">
                  <div className="icon-box bg-primary-light text-primary rounded-circle p-2 me-3">
                    <i className="bx bx-book-open fs-3"></i>
                  </div>
                  <h3 className="mb-0 fw-bold">Derniers Travaux de Recherche</h3>
                </div>
              </div>
              <div className="card-body p-0">
                <div className="list-group list-group-flush">
                  {data.map((item, index) => (
                    <div className="list-group-item p-4 p-md-5 border-0 border-bottom last-border-0 hover-bg-light transition-all" key={item.id || index}>
                      <div className="row align-items-center">
                        <div className="col-md-9">
                          <h5 className="fw-bold mb-2 text-dark">{item.titre}</h5>
                          <div className="d-flex flex-wrap gap-3 mt-3">
                            <span className="small text-muted">
                              <i className="bx bx-user text-primary me-2"></i> {item.auteurs || 'Auteurs non spécifiés'}
                            </span>
                            <span className="small text-muted">
                              <i className="bx bx-calendar text-primary me-2"></i> {item.annee || 'N/A'}
                            </span>
                            {item.revue && (
                              <span className="small text-muted">
                                <i className="bx bx-news text-primary me-2"></i> {item.revue}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="col-md-3 text-md-end mt-3 mt-md-0">
                          {item.lien && item.lien !== '#' && (
                            <a href={item.lien} target="_blank" rel="noopener noreferrer" className="btn btn-outline-dark btn-sm rounded-pill px-4">
                              Accéder <i className="bx bx-right-arrow-alt ms-1"></i>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'seminaires':
        return data.map((item, index) => {
          const dateStr = formatDate(item.date_evenement);
          return (
            <div className="col-lg-6 mb-4" key={item.id || index}>
              <div className="card h-100 border-0 shadow-sm overflow-hidden hover-card">
                <div className="row g-0 flex-column h-100">
                  <div className="col-12 position-relative">
                    <img src={normalizeImagePath(item.image)} className="w-100" alt={item.titre} style={{ height: 200, objectFit: 'cover' }} />
                    <div className="position-absolute top-0 end-0 m-3">
                      <span className="badge bg-white text-primary px-3 py-2 rounded shadow-sm">{item.categorie || 'Événement'}</span>
                    </div>
                  </div>
                  <div className="col-12 flex-grow-1 p-4 d-flex flex-column">
                    <h5 className="card-title fw-bold text-dark mb-3 leading-tight">{item.titre}</h5>
                    <div className="d-flex flex-wrap gap-3 mb-4 mt-auto">
                      <div className="d-flex align-items-center">
                        <i className="bx bx-calendar text-primary me-2 fs-5"></i>
                        <span className="small text-muted fw-bold">{dateStr}</span>
                      </div>
                      {item.lieu && (
                        <div className="d-flex align-items-center">
                          <i className="bx bx-map text-primary me-2 fs-5"></i>
                          <span className="small text-muted fw-bold">{item.lieu}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-muted small line-clamp-3 mb-0">{item.description || 'Détails de l\'événement en attente de publication.'}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        });

      case 'theses':
        return (
          <div className="col-12">
            <div className="card border-0 shadow-sm overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="bg-primary text-white border-0">
                    <tr>
                      <th className="px-4 py-3 border-0">Catégorie</th>
                      <th className="py-3 border-0">Titre des travaux</th>
                      <th className="py-3 border-0">Étudiant / Doctorant</th>
                      <th className="py-3 border-0">Supervision</th>
                      <th className="py-3 text-center border-0">Année</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3">
                          <span className={`badge ${item.typeDoc === 'Thèse' ? 'bg-primary' : 'bg-dark'} px-3 py-2 rounded-pill shadow-sm`}>
                            {item.typeDoc}
                          </span>
                        </td>
                        <td className="py-3 fw-bold text-dark" style={{ maxWidth: '400px' }}>{item.titre}</td>
                        <td className="py-3">
                          <div className="d-flex align-items-center gap-2">
                            <div className="bg-light rounded-circle d-flex align-items-center justify-content-center" style={{ width: 30, height: 30 }}>
                              <i className="bx bx-user text-muted"></i>
                            </div>
                            <span>{item.nom_etudiant || 'Anonyme'}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="small text-dark fw-bold">{item.directeur_nom || 'N/A'}</span>
                          <br />
                          <span className="small text-muted">{item.codirecteur_nom ? `& ${item.codirecteur_nom}` : ''}</span>
                        </td>
                        <td className="py-3 text-center">
                          <span className="badge bg-light text-dark fw-bold">{item.annee_soutenance ? new Date(parseFloat(item.annee_soutenance)).getFullYear() : 'N/A'}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div id="main">
      <PageHero
        title={titles[type]}
        subtitle={getValue('recherche', 'subtitle') || "Découvrez nos axes de recherche, laboratoires d'excellence et les travaux scientifiques de nos équipes."}
        chips={heroChips}
      />
      <section className="bg-light py-3 pt-3 pb-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/axes-de-recherche">Recherche</Link></li>
              <li className="breadcrumb-item active" aria-current="page">{breadcrumbs[type]}</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5 mt-0 pt-5 recherche-section section-dynamic">
        <div className="container">
          <div className="row">
            <div className="col-12 text-center mb-5">
              <h2 className="fw-bold mb-3">{titles[type]}</h2>
              <p className="text-muted mx-auto" style={{ maxWidth: '800px' }}>
                {getValue('recherche', 'subtitle') ||
                  "Découvrez nos axes de recherche, laboratoires d'excellence et les travaux scientifiques de nos équipes."}
              </p>
              <div className="divider mx-auto bg-primary mt-4" style={{ width: 80, height: 4 }}></div>
            </div>
          </div>

          <div className="row g-3 mb-5 justify-content-center">
            {stats.map((stat) => (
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

          <div className="row gy-4 pb-5">
            {renderContent()}
          </div>
        </div>
      </section>
    </div>
  );
}
