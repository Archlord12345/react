import { Link } from 'react-router-dom';
import { usePage } from '../hooks/usePage';
import { useDepartement } from '../hooks/useDepartement';
import { PageHero } from '../components/PageHero';

export function APropos() {
  const { page, loading: pageLoading } = usePage('a-propos', 'fr');
  const { departement, loading: deptLoading } = useDepartement();

  const aboutTitle = page?.titre || 'À PROPOS';
  const aboutContent = page?.contenu && page.contenu !== 'Page à propos du département'
    ? page.contenu
    : `Le Département de mathématiques de l'Université de Yaoundé 1 regroupe 45 enseignants. Situé à Yaoundé, près du chateau de Ngoa-Ekele et au sein de la cité U de l'Université de Yaoundé 1 (UY1), le département accueille plus de 1000 étudiants dans ses multiples programmes de premier cycle et de cycles supérieurs.

Les activités du département, qu'elles soient en recherche ou en enseignement, couvrent un large spectre, incluant la didactique des mathématiques à tous les niveaux scolaires, les mathématiques fondamentales, la statistique, l'actuariat et les mathématiques financières.

Le Département de mathématiques de l'Université de Yaoundé 1 héberge l'Institut des sciences mathématiques (ISM), dont l'objectif est de promouvoir la recherche et la formation universitaires en sciences mathématiques. Le département est aussi membre du Centre de recherches mathématiques (CRM), une plaque tournante mondiale de la recherche en mathématiques.

Le département reçoit sur rendez-vous à distance ou en présentiel. Pour prendre rendez-vous, allez à https://uy1.uninet.cm*`;

  if (pageLoading || deptLoading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  const normalizedPhoto = page?.photo
    ? (page.photo.startsWith('http') ? page.photo : `/${page.photo.replace(/^\.\.\//, '')}`)
    : '/img/portail.jpg';

  const coverImage = `url('${departement?.couverture ? (departement.couverture.startsWith('http') ? departement.couverture : `/${departement.couverture.replace(/^\.\.\//, '')}`) : '/img/uy1_campus.jpg'}')`;

  return (
    <div id="main">
      <PageHero
        title="À propos du département"
        subtitle="Découvrir notre histoire, nos missions et notre engagement académique."
        chips={[
          `${departement?.proffesseurs || '33'} enseignants`,
          `${departement?.etudiants || '1255'} étudiants`,
          `${departement?.theses || '356'} thèses`
        ]}
      />
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item"><Link to="/a-propos">Département</Link></li>
              <li className="breadcrumb-item active" aria-current="page">À Propos</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row align-items-center mb-5">
            <div className="col-lg-6">
              <h2 className="fw-bold mb-4">{aboutTitle}</h2>
              <p className="lead text-muted" style={{ whiteSpace: 'pre-wrap' }}>
                {aboutContent}
              </p>
            </div>
            <div className="col-lg-6 mb-4 mb-lg-0">
              <img
                src={normalizedPhoto}
                alt="Présentation UY1"
                className="img-fluid rounded shadow-lg w-100"
                style={{ maxHeight: '500px', objectFit: 'cover' }}
                onError={(e) => { e.target.src = '/img/uy1_campus.jpg'; }}
              />
            </div>
          </div>

          {/* Missions */}
          <div className="row mb-5 bg-light py-5 rounded g-4">
            <div className="col-12 text-center mb-4">
              <h2 className="fw-bold">Notre Mission</h2>
              <div className="divider mx-auto bg-primary" style={{ width: 60, height: 4 }}></div>
            </div>
            <div className="col-md-4 text-center px-4">
              <div className="icon-box bg-white p-4 rounded shadow-sm mb-3">
                <i className='bx bxs-school fs-1 text-primary'></i>
              </div>
              <h4>Enseignement</h4>
              <p className="text-muted">{departement?.missions_enseignement || ''}</p>
            </div>
            <div className="col-md-4 text-center px-4">
              <div className="icon-box bg-white p-4 rounded shadow-sm mb-3">
                <i className='bx bx-atom fs-1 text-primary'></i>
              </div>
              <h4>Recherche</h4>
              <p className="text-muted">{departement?.missions_recherche || ''}</p>
            </div>
            <div className="col-md-4 text-center px-4">
              <div className="icon-box bg-white p-4 rounded shadow-sm mb-3">
                <i className='bx bx-world fs-1 text-primary'></i>
              </div>
              <h4>Appui au développement</h4>
              <p className="text-muted">{departement?.missions_appui_au_developpement || ''}</p>
            </div>
          </div>

          {/* Chiffres clés */}
          <section
            id="milestone"
            className="bg-cover py-5 mb-5 rounded overflow-hidden"
            style={{
              background:
                `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), ${coverImage} center/cover`,
              position: 'relative'
            }}
          >
            <div className="container py-4">
              <div className="row gy-5 justify-content-center text-white">
                <div className="col-lg-3 col-6 text-center">
                  <div className="display-4 fw-bold mb-2">{departement?.proffesseurs || '33'}</div>
                  <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">
                    Enseignants Permanents
                  </p>
                </div>
                <div className="col-lg-3 col-6 text-center">
                  <div className="display-4 fw-bold mb-2">{departement?.etudiants || '1255'}</div>
                  <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">Étudiants</p>
                </div>
                <div className="col-lg-3 col-6 text-center">
                  <div className="display-4 fw-bold mb-2">{departement?.theses || '356'}</div>
                  <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">Thèses</p>
                </div>
                <div className="col-lg-3 col-6 text-center">
                  <div className="display-4 fw-bold mb-2">{departement?.projets || '95'}</div>
                  <p className="mb-0 text-uppercase small tracking-widest fw-bold opacity-75">Projets</p>
                </div>
              </div>
            </div>
          </section>


        </div>
      </section>
    </div>
  );
}
