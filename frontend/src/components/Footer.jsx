import { useFooter } from '../hooks/useFooter';
import { useDepartement } from '../hooks/useDepartement';

export function Footer() {
  const { footer, loading } = useFooter();
  const { departement } = useDepartement();

  if (loading) {
    return (
      <footer id="footer" className="footer">
        <div className="container">
          <div className="text-center py-4">
            <div className="spinner-border text-light" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  const links1 = footer?.links?.filter((l) => l.category === 'liens_utiles') || [];
  const links2 = footer?.links?.filter((l) => l.category === 'departement') || [];

  return (
    <footer id="footer" className="footer">
      <div className="container">
        <div className="row gy-4">
          <div className="col-lg-5 col-md-12 footer-info">
            <h3 className="text-white">
              <p
                id="footer-description"
                style={{
                  fontSize: '1rem',
                  lineHeight: '1.6',
                  fontWeight: 'normal',
                }}
              >
                {footer?.description_fr ||
                  departement?.bienvenue?.substring(0, 200) ||
                  'Département de Mathématiques'}
              </p>
            </h3>

            <div className="social-links d-flex mt-4" id="footer-social-links">
              <a
                href={footer?.twitter_url || departement?.twitter || '#'}
                className="twitter"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bx bxl-twitter"></i>
              </a>
              <a
                href={footer?.facebook_url || departement?.facebook || '#'}
                className="facebook"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bx bxl-facebook"></i>
              </a>
              <a
                href={footer?.linkedin_url || departement?.linkedin || '#'}
                className="linkedin"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="bx bxl-linkedin"></i>
              </a>
            </div>
          </div>

          {links1.length > 0 && (
            <div className="col-lg-2 col-6 footer-links">
              <h4 id="footer-category-1-title">
                {footer?.categorie1_titre || 'Liens Utiles'}
              </h4>
              <ul id="footer-category-1-links">
                {links1.map((link) => (
                  <li key={link.id}>
                    <i className="bx bx-chevron-right"></i>{' '}
                    <a href={link.url || '#'}>{link.label_fr || link.nom}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {links2.length > 0 && (
            <div className="col-lg-2 col-6 footer-links">
              <h4 id="footer-category-2-title">
                {footer?.categorie2_titre || 'Le Département'}
              </h4>
              <ul id="footer-category-2-links">
                {links2.map((link) => (
                  <li key={link.id}>
                    <i className="bx bx-chevron-right"></i>{' '}
                    <a href={link.url || '#'}>{link.label_fr || link.nom}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="col-lg-3 col-md-12 footer-contact text-center text-md-start">
            <h4>Contact</h4>
            <p className="text-white">
              {(footer?.address || departement?.addresse) && (
                <>
                  <i className="bx bx-map"></i> {footer?.address || departement.addresse}
                  <br />
                </>
              )}
              {(footer?.email || departement?.email) && (
                <>
                  <i className="bx bx-envelope"></i> {footer?.email || departement.email}
                  <br />
                </>
              )}
              {(footer?.phone || departement?.phone1) && (
                <>
                  <i className="bx bx-phone"></i>{' '}
                  {footer?.phone || (departement.phone2
                    ? `${departement.phone1} / ${departement.phone2}`
                    : departement.phone1)}
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="copyright">
        <div className="container text-center">
          {footer?.copyright || (
            <>
              &copy; Copyright{' '}
              <strong>
                <span>Département de Mathématiques</span>
              </strong>
              . All Rights Reserved
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
