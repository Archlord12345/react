import { useDepartement } from '../hooks/useDepartement';

export function Header() {
  const { departement } = useDepartement();

  return (
    <header>
      <nav className="top-nav" id="presentation">
        <div className="container">
          <div className="row justify-content-between align-items-center">
            <div className="col-auto">
              <p>
                <i className="bx bxs-building"></i>
                <span>
                  {departement?.nom
                    ? `Département de ${departement.nom}`
                    : 'Chargement...'}
                </span>
              </p>
              <p>
                <i className="bx bxs-graduation"></i>
                <span>{departement?.universite || 'Université de Yaoundé 1'}</span>
              </p>
              <p>
                <i className="bx bxs-school"></i>
                <span>{departement?.faculte || 'Faculté des Sciences'}</span>
              </p>
            </div>
            <div className="col-auto">
              <div className="d-flex align-items-center gap-3">
                <p>
                  <i className="bx bxs-envelope"></i>
                  <span>{departement?.email || 'E-mail'}</span>
                </p>
                <div className="social-links">
                  <a href={departement?.facebook || '#'}>
                    <i className="bx bxl-facebook"></i>
                  </a>
                  <a href={departement?.twitter || '#'}>
                    <i className="bx bxl-twitter"></i>
                  </a>
                  <a href={departement?.linkedin || '#'}>
                    <i className="bx bxl-linkedin"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
