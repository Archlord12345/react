import { useParams, Link, useNavigate } from 'react-router-dom';
import { useArticleDetails } from '../hooks/useArticleDetails';
import { formatDate } from '../hooks/utils';

export function ArticleDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { article, loading, error } = useArticleDetails(id);

    const getImageUrl = (imageData) => {
        if (!imageData) return '/img/uy1_campus.jpg';

        let img = imageData;
        if (imageData.startsWith('[')) {
            try {
                const parsed = JSON.parse(imageData);
                img = Array.isArray(parsed) ? parsed[0] : imageData;
            } catch (e) {
                console.error('Error parsing image JSON:', e);
            }
        }
        return img.startsWith('http') ? img : `/${img}`;
    };

    const getAllImages = (imageData) => {
        if (!imageData) return [];

        if (imageData.startsWith('[')) {
            try {
                const parsed = JSON.parse(imageData);
                return Array.isArray(parsed) ? parsed : [imageData];
            } catch (e) {
                return [imageData];
            }
        }
        return [imageData];
    };


    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Chargement...</span>
                </div>
            </div>
        );
    }

    if (error || !article) {
        return (
            <div className="container py-5 text-center">
                <div className="alert alert-danger" role="alert">
                    <i className="bx bx-error-circle fs-1 mb-3"></i>
                    <h3>Article non trouvé</h3>
                    <p>{error || 'Cet article n\'existe pas ou a été supprimé.'}</p>
                    <Link to="/evenements-et-nouvelles" className="btn btn-primary mt-3">
                        <i className="bx bx-arrow-back me-2"></i>Retour aux actualités
                    </Link>
                </div>
            </div>
        );
    }

    const coverImage = getImageUrl(article.couverture || article.images);
    const allImages = getAllImages(article.images);
    const hasGallery = allImages.length > 1;

    return (
        <div id="main">
            {/* Page Header */}
            <div className="page-header small-header">
                <div className="container">
                    <h1 className="display-5 fw-bold">Détails de l'article</h1>
                </div>
            </div>

            {/* Breadcrumb */}
            <section className="bg-light py-3">
                <div className="container">
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb mb-0">
                            <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
                            <li className="breadcrumb-item">
                                <Link to="/evenements-et-nouvelles">Événements et Nouvelles</Link>
                            </li>
                            <li className="breadcrumb-item active" aria-current="page">
                                {article.titre_fr?.substring(0, 30)}...
                            </li>
                        </ol>
                    </nav>
                </div>
            </section>

            {/* Main Content */}
            <section className="py-5">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-10">
                            {/* Bouton retour */}
                            <button
                                onClick={() => navigate('/evenements-et-nouvelles')}
                                className="btn btn-outline-primary mb-4"
                            >
                                <i className="bx bx-arrow-back me-2"></i>
                                Retour aux actualités
                            </button>

                            {/* ========== SECTION IMAGE ========== */}
                            <div className="card border-0 shadow-lg mb-5 article-image-section">
                                <div className="card-body p-0">
                                    {/* Image principale de couverture */}
                                    <div className="position-relative">
                                        <img
                                            src={coverImage}
                                            className="img-fluid w-100 rounded-top"
                                            alt={article.titre_fr}
                                            style={{ height: '400px', objectFit: 'cover' }}
                                            onError={(e) => { e.target.src = '/img/uy1_campus.jpg'; }}
                                        />
                                        <div className="position-absolute top-0 end-0 m-3">
                                            <span className="badge bg-primary px-4 py-2 fs-6 rounded-pill shadow">
                                                {article.rubrique}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Galerie d'images si plusieurs */}
                                    {hasGallery && (
                                        <div className="p-4 bg-light">
                                            <h5 className="fw-bold mb-3">
                                                <i className="bx bx-images me-2 text-primary"></i>
                                                Galerie d'images ({allImages.length})
                                            </h5>
                                            <div className="row g-3">
                                                {allImages.map((img, index) => (
                                                    <div key={index} className="col-md-4 col-6">
                                                        <img
                                                            src={img.startsWith('http') ? img : `/${img}`}
                                                            className="img-fluid rounded shadow-sm"
                                                            alt={`${article.titre_fr} - Image ${index + 1}`}
                                                            style={{ width: '100%', height: '150px', objectFit: 'cover', cursor: 'pointer' }}
                                                            onError={(e) => { e.target.src = '/img/uy1_campus.jpg'; }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ========== SECTION INFO ========== */}
                            <div className="card border-0 shadow-lg article-info-section">
                                <div className="card-body p-5">
                                    {/* Titre principal */}
                                    <div className="mb-4">
                                        <h1 className="display-5 fw-bold text-primary mb-3">
                                            {article.titre_fr}
                                        </h1>
                                        {article.titre_en && article.titre_en !== article.titre_fr && (
                                            <h2 className="h4 text-muted fst-italic">
                                                <i className="bx bx-globe me-2"></i>
                                                {article.titre_en}
                                            </h2>
                                        )}
                                    </div>

                                    {/* Métadonnées en badges */}
                                    <div className="d-flex flex-wrap gap-3 mb-4 pb-4 border-bottom">
                                        <div>
                                            <small className="text-muted d-block mb-1">Type</small>
                                            <span className="badge bg-primary px-3 py-2">
                                                <i className="bx bx-news me-1"></i>
                                                {article.rubrique}
                                            </span>
                                        </div>
                                        <div>
                                            <small className="text-muted d-block mb-1">Catégorie</small>
                                            <span className="badge bg-secondary px-3 py-2">
                                                <i className="bx bx-tag me-1"></i>
                                                {article.categorie || 'Divers'}
                                            </span>
                                        </div>
                                        <div>
                                            <small className="text-muted d-block mb-1">Publié le</small>
                                            <span className="fw-bold text-dark">
                                                <i className="bx bx-calendar text-primary me-1"></i>
                                                {formatDate(article.date_publication)}
                                            </span>
                                        </div>
                                        {article.date_modif && article.date_modif !== article.date_publication && (
                                            <div>
                                                <small className="text-muted d-block mb-1">Modifié le</small>
                                                <span className="fw-bold text-dark">
                                                    <i className="bx bx-edit-alt text-warning me-1"></i>
                                                    {formatDate(article.date_modif)}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Résumé en français */}
                                    {article.resume_fr && (
                                        <div className="mb-4">
                                            <h3 className="h5 fw-bold mb-3 text-secondary">
                                                <i className="bx bx-file-blank me-2"></i>
                                                Résumé
                                            </h3>
                                            <div className="article-content text-muted" style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
                                                {article.resume_fr}
                                            </div>
                                        </div>
                                    )}

                                    {/* Résumé en anglais */}
                                    {article.resume_en && article.resume_en !== article.resume_fr && (
                                        <div className="mb-4 p-4 bg-light rounded">
                                            <h3 className="h5 fw-bold mb-3 text-secondary">
                                                <i className="bx bx-globe me-2"></i>
                                                Summary (English)
                                            </h3>
                                            <div className="article-content text-muted" style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
                                                {article.resume_en}
                                            </div>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="d-flex gap-3 justify-content-center mt-5 pt-4 border-top">
                                        <button
                                            onClick={() => navigate('/evenements-et-nouvelles')}
                                            className="btn btn-primary px-5 py-3 shadow-sm"
                                        >
                                            <i className="bx bx-arrow-back me-2"></i>
                                            Retour aux actualités
                                        </button>
                                        <button
                                            onClick={() => window.print()}
                                            className="btn btn-outline-secondary px-5 py-3"
                                        >
                                            <i className="bx bx-printer me-2"></i>
                                            Imprimer
                                        </button>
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
