import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useArticles } from '../hooks/useArticles';
import { useUIContent } from '../hooks/useUIContent';
import { PageHero } from '../components/PageHero';
import { normalizeImagePath, formatDate } from '../hooks/utils';

export function EvenementsEtNouvelles() {
  const { articles, loading } = useArticles();
  const { getValue } = useUIContent();
  const [selectedRubrique, setSelectedRubrique] = useState('Tous');

  const rubriques = ['Tous', 'Actualité', 'Événement'];

  const filteredArticles =
    selectedRubrique === 'Tous'
      ? articles.filter((a) => a.rubrique !== 'Babillard')
      : articles.filter((a) => a.rubrique === selectedRubrique);

  const totalArticles = articles.filter((a) => a.rubrique !== 'Babillard').length;
  const heroChips = [
    `${totalArticles} articles`,
    `${filteredArticles.length} affichés`,
    selectedRubrique === 'Tous' ? 'Toutes rubriques' : selectedRubrique
  ];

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
        title={getValue('news', 'header') || 'Actualités du Département'}
        subtitle={getValue('news', 'subtitle') || 'Restez informés de la vie académique et scientifique.'}
        chips={heroChips}
      />
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/a-propos">Département</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Événements et Nouvelles</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row mb-5 text-center">
            <div className="col-12">
              <h2 className="fw-bold">{getValue('news', 'header') || 'Actualités du Département'}</h2>
              <p className="text-muted">{getValue('news', 'subtitle') || 'Restez informés de la vie académique et scientifique'}</p>
              <div className="divider mx-auto bg-primary" style={{ width: 80, height: 4 }}></div>
            </div>
          </div>

          <div className="row mb-4 justify-content-center">
            <div className="col-auto">
              <div className="btn-group p-1 bg-light rounded-pill shadow-sm">
                {rubriques.map((rub) => (
                  <button
                    key={rub}
                    className={`btn rounded-pill px-4 ${selectedRubrique === rub ? 'btn-primary shadow-sm' : 'btn-light'}`}
                    onClick={() => setSelectedRubrique(rub)}
                  >
                    {rub}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="row g-4 mt-2">
            {filteredArticles.length === 0 ? (
              <div className="col-12 text-center py-5">
                <i className='bx bx-news fs-1 text-muted mb-3'></i>
                <p className="text-muted">Aucun article disponible pour le moment.</p>
              </div>
            ) : (
              filteredArticles.map((item) => (
                <div className="col-lg-4 col-md-6" key={item.id}>
                  <article className="news-card h-100 shadow-sm border-0 transition-all hover-card">
                    <div className="position-relative overflow-hidden">
                      <img
                        src={normalizeImagePath(item.couverture || item.images)}
                        className="news-img img-fluid w-100"
                        alt={item.titre}
                        style={{ height: 220, objectFit: 'cover' }}
                        onError={(e) => { e.target.src = '/img/uy1_campus.jpg'; }}
                      />
                      <span className="position-absolute top-0 end-0 m-3 badge bg-primary px-3 py-2 rounded-pill shadow-sm">
                        {item.rubrique}
                      </span>
                    </div>
                    <div className="news-body p-4 d-flex flex-column">
                      <span className="news-date text-muted small mb-3">
                        <i className="bx bx-calendar text-primary me-2"></i>
                        {formatDate(item.date_publication)}
                      </span>
                      <h4 className="news-title fw-bold mb-3" style={{ height: "3rem", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {item.titre}
                      </h4>
                      <p className="card-text text-muted small mb-4 flex-grow-1" style={{ height: "4.5rem", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>
                        {item.resume_fr || (item.contenu ? item.contenu.substring(0, 150) + '...' : '')}
                      </p>
                      <Link to={`/article/${item.id}`} className="news-link mt-auto fw-bold text-primary">
                        Lire la suite <i className="bx bx-right-arrow-alt align-middle"></i>
                      </Link>
                    </div>
                  </article>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
