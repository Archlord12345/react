import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDepartement } from '../hooks/useDepartement';
import { useUIContent } from '../hooks/useUIContent';
import { useArticles } from '../hooks/useArticles';
import { usePage } from '../hooks/usePage';
import { normalizeImagePath, formatDate } from '../hooks/utils';
import { API_ENDPOINTS } from '../config/api';

export function Home() {
  const { departement } = useDepartement();
  const { getValue, uiContent } = useUIContent();
  const { articles } = useArticles();
  const { page: homePage } = usePage('ACCUEIL', 'fr');

  useEffect(() => {
    // Initialiser le carousel Bootstrap après le rendu
    if (typeof window !== 'undefined' && window.bootstrap) {
      const carouselEl = document.querySelector('#heroCarousel');
      if (carouselEl) {
        const existingInstance = window.bootstrap.Carousel.getInstance(carouselEl);
        if (existingInstance) existingInstance.dispose();
        const newInstance = new window.bootstrap.Carousel(carouselEl, {
          interval: 5000,
          ride: 'carousel',
          pause: 'hover',
        });
        newInstance.cycle();
      }
    }
  }, [articles, homePage]);

  // Actualités pour la section news
  const newsItems = articles
    .filter((a) => a.rubrique === 'Actualité')
    .slice(0, 2);

  // Items pour le babillard
  const babillardItems = articles
    .filter((a) => a.rubrique === 'Babillard')
    .slice(0, 3);

  // Articles pour le carousel (Actualités & Événements)
  const heroArticles = articles
    .filter((a) => a.rubrique === 'Actualité' || a.rubrique === 'Événement')
    .slice(0, 4);


  // Missions directes du département (teaching, research, support)
  const missionItems = uiContent.filter(i => i.section === 'mission_item');

  // Contact Form Logic
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState({ loading: false, success: false, error: null });

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormStatus({ loading: true, success: false, error: null });

    try {
      const response = await fetch(API_ENDPOINTS.contact, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        setFormStatus({ loading: false, success: true, error: null });
        setFormData({ name: '', email: '', subject: '', message: '' });
        // Reset success message after 5 seconds
        setTimeout(() => setFormStatus(prev => ({ ...prev, success: false })), 5000);
      } else {
        throw new Error(data.error || 'Erreur lors de l\'envoi');
      }
    } catch (err) {
      setFormStatus({ loading: false, success: false, error: err.message });
    }
  };

  return (
    <>
      {/* HERO SLIDER */}
      <section id="hero-carousel" className="p-0">
        <div id="heroCarousel" className="carousel slide carousel-fade" data-bs-ride="carousel">
          <div className="carousel-inner">
            {homePage && (
              <div className="carousel-item active" data-bs-interval="5000" style={{ height: '60vh', minHeight: 350 }}>
                <div className="d-flex align-items-center justify-content-center h-100 text-center text-white"
                  style={{ background: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('${normalizeImagePath(homePage.photo)}') center/cover no-repeat` }}
                >
                  <div className="container">
                    <div className="row justify-content-center">
                      <div className="col-lg-8">
                        <h1 className="display-3 display-md-4 fw-bold mb-4">{homePage.titre}</h1>
                        <p className="lead mb-5">{homePage.contenu}</p>
                        <div className="d-flex justify-content-center gap-3">
                          <a href="#about" className="btn btn-brand btn-lg rounded-pill px-5">Découvrir</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {heroArticles.map((article, index) => (
              <div key={article.id} className={`carousel-item ${!homePage && index === 0 ? 'active' : ''}`} data-bs-interval="5000" style={{ height: '60vh', minHeight: 350 }}>
                <div className="d-flex align-items-center justify-content-center h-100 text-center text-white"
                  style={{ background: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('${normalizeImagePath(article.couverture || article.images)}') center/cover no-repeat` }}
                >
                  <div className="container">
                    <div className="row justify-content-center">
                      <div className="col-lg-8">
                        <span className="badge bg-primary mb-3 px-3 py-2 rounded-pill shadow-sm">{article.rubrique}</span>
                        <h1 className="display-3 display-md-4 fw-bold mb-4">{article.titre}</h1>
                        <p className="lead mb-5">{(article.resume_fr || article.contenu || '').substring(0, 150)}...</p>
                        <div className="d-flex justify-content-center gap-3">
                          <Link to="/evenements-et-nouvelles" className="btn btn-brand btn-lg rounded-pill px-5">Lire la suite</Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev">
            <span className="carousel-control-prev-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Précédent</span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next">
            <span className="carousel-control-next-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Suivant</span>
          </button>
        </div>
      </section>

      {/* MOT DU CHEF */}
      <section id="about" className="py-5">
        <div className="container">
          <div className="row justify-content-between align-items-center g-5">
            <div className="col-lg-7">
              <div className="section-header text-start mb-4">
                <h2 className="fw-bold">{getValue('about', 'header') || 'MOT DU CHEF DE DEPARTEMENT'}</h2>
                <div className="divider bg-primary" style={{ width: 60, height: 4 }}></div>
              </div>
              <div className="text-muted fs-5 lh-lg" style={{ whiteSpace: 'pre-wrap' }}>
                {departement?.bienvenue || 'Chargement du contenu...'}
              </div>
            </div>
            <div className="col-lg-4">
              <div className="chef-card text-center p-2 bg-white rounded shadow-lg hover-card transition-all">
                <div className="overflow-hidden rounded mb-3">
                  <img
                    src={normalizeImagePath(departement?.photo, '/img/chef_departement.png')}
                    alt="Chef de Département"
                    className="img-fluid w-100 transition-all"
                    style={{ maxHeight: '450px', objectFit: 'cover' }}
                  />
                </div>
                <div className="chef-info p-3">
                  <h3 className="fw-bold text-dark mb-1">{departement?.nom_chef || 'Chargement...'}</h3>
                  <p className="text-primary fw-bold text-uppercase small mb-2 tracking-wider">Chef de Département</p>
                  <div className="px-3">
                    <i className='bx bxs-quote-left text-primary opacity-25 fs-4'></i>
                    <p className="text-muted fst-italic mb-0 small mx-2 d-inline">
                      {departement?.slogan || 'Chargement du slogan...'}
                    </p>
                    <i className='bx bxs-quote-right text-primary opacity-25 fs-4'></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MISSIONS */}
      <section id="missions" className="py-5 bg-light">
        <div className="container">
          <div className="row mb-5 text-center">
            <div className="col-12">
              <h2 className="fw-bold display-6">{getValue('missions', 'header') || 'Nos Missions'}</h2>
              <div className="divider mx-auto bg-primary" style={{ width: 80, height: 4 }}></div>
            </div>
          </div>
          <div className="row gy-4">
            {(missionItems.length > 0 ? missionItems : [
              { key_name: 'teaching', value_fr: 'Enseignement', icon: 'bx-chalkboard' },
              { key_name: 'research', value_fr: 'Recherche', icon: 'bx-test-tube' },
              { key_name: 'support', value_fr: 'Appui au développement', icon: 'bx-world' }
            ]).map((mission, idx) => {
              let desc = "";
              if (mission.key_name === 'teaching') desc = departement?.missions_enseignement;
              else if (mission.key_name === 'research') desc = departement?.missions_recherche;
              else if (mission.key_name === 'support') desc = departement?.missions_appui_au_developpement;

              return (
                <div key={idx} className="col-md-4">
                  <div className="card h-100 border-0 shadow-sm p-4 text-center hover-card transition-all">
                    <div className="icon-box mb-4 mx-auto bg-primary text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: 80, height: 80 }}>
                      <i className={`bx ${mission.icon || 'bx-check'} fs-1`}></i>
                    </div>
                    <h4 className="fw-bold mb-3">{mission.value_fr || mission.key_name}</h4>
                    <p className="text-muted px-2">{desc || 'Description en cours de chargement...'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* NEWS & BABILLARD */}
      <section id="news" className="py-5">
        <div className="container">
          <div className="section-header text-center mb-5">
            <h2 className="fw-bold display-6">{getValue('news', 'header') || 'Actualités & Babillard'}</h2>
            <p className="text-muted">{getValue('news', 'subtitle') || 'Suivez les derniers événements du département'}</p>
            <div className="divider mx-auto bg-primary" style={{ width: 80, height: 4 }}></div>
          </div>

          <div className="row gy-5 mt-2">
            <div className="col-lg-8">
              <h3 className="mb-4 fw-bold d-flex align-items-center" style={{ color: "#70255a" }}>
                <i className='bx bx-news me-3'></i>
                {getValue('news', 'recent_title') || 'Actualités récentes'}
              </h3>
              <div className="row gy-4">
                {newsItems.length === 0 ? (
                  <div className="col-12 text-center py-4">
                    <p className="text-muted">Aucune actualité disponible.</p>
                  </div>
                ) : (
                  newsItems.map((item) => (
                    <div className="col-lg-6 col-md-6" key={item.id}>
                      <article className="news-card h-100 shadow-sm border-0 rounded overflow-hidden bg-white hover-card transition-all">
                        <img src={normalizeImagePath(item.couverture || item.images)} className="news-img img-fluid w-100" alt={item.titre} style={{ height: 200, objectFit: 'cover' }} />
                        <div className="news-body p-4">
                          <span className="news-date text-muted small d-block mb-2">
                            <i className="bx bx-calendar text-primary me-2"></i>
                            {formatDate(item.date_publication)}
                          </span>
                          <h5 className="news-title fw-bold mb-3" style={{ height: "3rem", overflow: "hidden" }}>{item.titre}</h5>
                          <p className="small text-muted mb-4 " style={{ height: "4.5rem", overflow: "hidden" }}>{item.resume_fr || (item.contenu ? item.contenu.substring(0, 100) + "..." : '')}</p>
                          <Link to="/evenements-et-nouvelles" className="news-link fw-bold text-primary">
                            Lire la suite <i className="bx bx-right-arrow-alt align-middle"></i>
                          </Link>
                        </div>
                      </article>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-5 text-center text-md-start">
                <Link to="/evenements-et-nouvelles" className="btn btn-outline-dark rounded-pill px-4">
                  {getValue('news', 'all_btn') || 'Voir tout les événements'}
                </Link>
              </div>
            </div>

            <div className="col-lg-4">
              <h3 className="mb-4 fw-bold d-flex align-items-center" style={{ color: "#70255a" }}>
                <i className='bx bx-notification me-3'></i>
                {getValue('babillard', 'title') || 'Babillard'}
              </h3>
              <div className="notice-board bg-white rounded shadow-sm p-2">
                {babillardItems.length === 0 ? (
                  <div className="text-center py-5">
                    <p className="text-muted">Aucun affichage au babillard.</p>
                  </div>
                ) : (
                  babillardItems.map((item) => {
                    const date = item.date_publication ? new Date(parseFloat(item.date_publication)) : null;
                    const day = date && !isNaN(date.getTime()) ? String(date.getDate()).padStart(2, '0') : '--';
                    const month = date && !isNaN(date.getTime()) ? date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '') : '...';

                    return (
                      <div className="notice-item d-flex p-3 gap-3 border-bottom border-light last-border-0" key={item.id}>
                        <div className="notice-date-box flex-shrink-0 bg-light text-primary rounded d-flex flex-column align-items-center justify-content-center" style={{ width: 60, height: 60 }}>
                          <span className="notice-day fw-bold fs-4" style={{ lineHeight: 1 }}>{day}</span>
                          <span className="notice-month text-uppercase small fw-bold">{month}</span>
                        </div>
                        <div className="notice-content">
                          <h6 className="fw-bold mb-1 text-dark line-clamp-1">{item.titre}</h6>
                          <p className="small text-muted mb-2 line-clamp-2">{(item.contenu || '').substring(0, 60)}...</p>
                          <Link to="/babillard" className="text-primary small fw-bold text-decoration-none hover-underline">
                            Détails <i className="bx bx-right-arrow-alt align-middle"></i>
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="mt-4 text-center">
                <Link to="/babillard" className="btn btn-link link-primary text-decoration-none fw-bold">
                  {getValue('babillard', 'all_link') || 'Voir le babillard complet'}{' '}
                  <i className="bx bx-right-arrow-alt"></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MILESTONE */}
      <section id="milestone" className="bg-cover py-5" style={{ background: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url('${normalizeImagePath(departement?.couverture)}') center/cover` }}>
        <div className="container py-4">
          <div className="row gy-5 justify-content-center text-white">
            <div className="col-lg-3 col-6 text-center">
              <div className="display-4 fw-bold mb-2">{departement?.proffesseurs || '33'}</div>
              <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">
                {getValue('milestone', 'label_prof') || 'Enseignants Permanents'}
              </p>
            </div>
            <div className="col-lg-3 col-6 text-center">
              <div className="display-4 fw-bold mb-2">{departement?.etudiants || '1255'}</div>
              <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">
                {getValue('milestone', 'label_etud') || 'Étudiants'}
              </p>
            </div>
            <div className="col-lg-3 col-6 text-center">
              <div className="display-4 fw-bold mb-2">{departement?.theses || '356'}</div>
              <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">
                {getValue('milestone', 'label_thes') || 'Thèses Soutenues'}
              </p>
            </div>
            <div className="col-lg-3 col-6 text-center">
              <div className="display-4 fw-bold mb-2">{departement?.projets || '95'}</div>
              <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">
                {getValue('milestone', 'label_proj') || 'Projets de Recherche'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-5 bg-white">
        <div className="container">
          <div className="section-header text-center mb-5">
            <h2 className="fw-bold display-6">{getValue('contact', 'header') || 'Contactez-nous'}</h2>
            <div className="divider mx-auto bg-primary" style={{ width: 80, height: 4 }}></div>
          </div>

          <div className="row gx-lg-5 gy-4">
            <div className="col-lg-5">
              <div className="info-container d-flex flex-column gap-4">
                <div className="info-item d-flex gap-3 p-4 bg-light rounded shadow-sm hover-card transition-all">
                  <div className="icon-circle bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 50, height: 50, borderRadius: "50%" }}>
                    <i className="bx bxs-map fs-4"></i>
                  </div>
                  <div>
                    <h4 className="fw-bold h6 mb-2">{getValue('contact', 'label_address') || 'Adresse'}</h4>
                    <p className="text-muted mb-0 small">
                      {departement?.addresse ? <span dangerouslySetInnerHTML={{ __html: departement.addresse.replace(/\n/g, '<br>') }} /> : "337 Yaoundé I, Cameroun, Faculté des Sciences"}
                    </p>
                  </div>
                </div>

                <div className="info-item d-flex gap-3 p-4 bg-light rounded shadow-sm hover-card transition-all">
                  <div className="icon-circle bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 50, height: 50, borderRadius: "50%" }}>
                    <i className="bx bxs-envelope fs-4"></i>
                  </div>
                  <div>
                    <h4 className="fw-bold h6 mb-2">{getValue('contact', 'label_email') || 'Email'}</h4>
                    <p className="text-muted mb-0 small">{departement?.email || 'dept-math@univ-yaounde1.cm'}</p>
                  </div>
                </div>

                <div className="info-item d-flex gap-3 p-4 bg-light rounded shadow-sm hover-card transition-all">
                  <div className="icon-circle bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 50, height: 50, borderRadius: "50%" }}>
                    <i className="bx bxs-phone-call fs-4"></i>
                  </div>
                  <div>
                    <h4 className="fw-bold h6 mb-2">{getValue('contact', 'label_phone') || 'Téléphone'}</h4>
                    <p className="text-muted mb-0 small">
                      {departement?.phone1 ? (departement.phone2 ? `${departement.phone1} / ${departement.phone2}` : departement.phone1) : "(+237) 655 89 55 88"}
                    </p>
                  </div>
                </div>

                <div className="info-item d-flex gap-3 p-4 bg-light rounded shadow-sm hover-card transition-all">
                  <div className="icon-circle bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 50, height: 50, borderRadius: "50%" }}>
                    <i className="bx bxs-time-five fs-4"></i>
                  </div>
                  <div>
                    <h4 className="fw-bold h6 mb-2">{getValue('contact', 'label_hours') || "Heures d'ouverture"}</h4>
                    <p className="text-muted mb-0 small">{departement?.horraires || 'Lun - Ven: 7h30 - 17h30'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card border-0 shadow-lg p-4 p-md-5">
                <form onSubmit={handleSubmit} className="php-email-form contact-form">
                  <div className="row g-4">
                    {formStatus.success && (
                      <div className="col-12">
                        <div className="alert alert-success d-flex align-items-center" role="alert">
                          <i className="bx bx-check-circle me-2 fs-4"></i>
                          <div>Votre message a été envoyé avec succès !</div>
                        </div>
                      </div>
                    )}
                    {formStatus.error && (
                      <div className="col-12">
                        <div className="alert alert-danger d-flex align-items-center" role="alert">
                          <i className="bx bx-error-circle me-2 fs-4"></i>
                          <div>{formStatus.error}</div>
                        </div>
                      </div>
                    )}

                    <div className="col-md-6">
                      <div className="form-floating mb-1">
                        <input
                          type="text"
                          className="form-control"
                          id="name"
                          placeholder="Votre Nom"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          disabled={formStatus.loading}
                        />
                        <label htmlFor="name">Votre Nom</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-floating mb-1">
                        <input
                          type="email"
                          className="form-control"
                          id="email"
                          placeholder="Votre Email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          disabled={formStatus.loading}
                        />
                        <label htmlFor="email">Votre Email</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="form-floating mb-1">
                        <input
                          type="text"
                          className="form-control"
                          id="subject"
                          placeholder="Sujet"
                          value={formData.subject}
                          onChange={handleInputChange}
                          required
                          disabled={formStatus.loading}
                        />
                        <label htmlFor="subject">Sujet</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="form-floating mb-1">
                        <textarea
                          className="form-control"
                          placeholder="Message"
                          id="message"
                          style={{ height: '150px' }}
                          value={formData.message}
                          onChange={handleInputChange}
                          required
                          disabled={formStatus.loading}
                        ></textarea>
                        <label htmlFor="message">Message</label>
                      </div>
                    </div>
                    <div className="col-12 text-center mt-4">
                      <button
                        type="submit"
                        className="btn btn-brand btn-lg rounded-pill px-5 py-3 shadow"
                        disabled={formStatus.loading}
                      >
                        {formStatus.loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Envoi en cours...
                          </>
                        ) : (
                          'Envoyer le message'
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
