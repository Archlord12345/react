import { useMemo, useState } from "react";
import { Link } from 'react-router-dom';
import { useArticles } from "../hooks/useArticles";
import { useUIContent } from "../hooks/useUIContent";
import { PageHero } from '../components/PageHero';

export function Babillard() {
  const { articles, loading } = useArticles();
  const { getValue } = useUIContent();
  const [selectedCategory, setSelectedCategory] = useState("Tout Voir");
  const [search, setSearch] = useState("");

  const babillardItems = useMemo(
    () => articles.filter((a) => a.rubrique === "Babillard"),
    [articles]
  );

  const categories = ["Tout Voir", "Cours & Horaires", "Examens", "Stages & Emplois", "Divers"];

  const normalize = (str) => (str ? String(str).replace(/\s+/g, " ").trim() : "");

  const computedCategory = (a) => {
    const cat = normalize(a.categorie_babillard);
    if (cat === "Cours & Horaires") return "Cours & Horaires";
    if (cat === "Examens") return "Examens";
    if (cat === "Stages & Emplois") return "Stages & Emplois";
    return "Divers";
  };

  const filteredItems = useMemo(() => {
    const term = search.toLowerCase();
    return babillardItems.filter((a) => {
      const matchesCategory =
        selectedCategory === "Tout Voir" ? true : computedCategory(a) === selectedCategory;
      const matchesSearch =
        !term ||
        (a.titre || "").toLowerCase().includes(term) ||
        (a.contenu || "").toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [babillardItems, selectedCategory, search]);

  const badgeCount = (cat) =>
    cat === "Tout Voir"
      ? babillardItems.length
      : babillardItems.filter((a) => computedCategory(a) === cat).length;

  const heroChips = [
    `${babillardItems.length} annonces`,
    `${filteredItems.length} visibles`,
    `${categories.length - 1} catégories`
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
        title={getValue('babillard', 'title') || 'Babillard'}
        subtitle={getValue('babillard', 'subtitle') || 'Informations, annonces et messages du département.'}
        chips={heroChips}
      />
      <section className="bg-light py-3">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
              <li className="breadcrumb-item">Département</li>
              <li className="breadcrumb-item active" aria-current="page">Babillard</li>
            </ol>
          </nav>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row">
            {/* Sidebar Filters */}
            <div className="col-lg-3 mb-4">
              <div className="card shadow-sm border-0 sticky-top" style={{ top: "100px", zIndex: 10 }}>
                <div className="card-header bg-white fw-bold py-3 border-bottom-0">
                  Filtres d'affichage
                </div>
                <div className="list-group list-group-flush">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center border-0 ${selectedCategory === cat ? "active" : ""
                        }`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                      <span className={`badge rounded-pill ${selectedCategory === cat ? "bg-light text-primary" : "bg-light text-dark"}`}>
                        {badgeCount(cat)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Notice Board Content */}
            <div className="col-lg-9">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                <h2 className="fw-bold m-0">{getValue("babillard", "header") || "Affichages Récents"}</h2>
                <div className="position-relative" style={{ minWidth: "250px" }}>
                  <i className="bx bx-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                  <input
                    type="search"
                    className="form-control ps-5 rounded-pill shadow-sm border-0"
                    placeholder="Rechercher..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="notice-board">
                {filteredItems.length === 0 ? (
                  <div className="text-center py-5 bg-white rounded shadow-sm">
                    <i className="bx bx-info-circle fs-1 text-muted mb-3"></i>
                    <p className="text-muted">Aucun affichage pour cette catégorie.</p>
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {filteredItems.map((item) => {
                      const date = item.date_publication ? new Date(parseFloat(item.date_publication)) : null;
                      const day = date && !isNaN(date.getTime()) ? String(date.getDate()).padStart(2, "0") : "--";
                      const month = date && !isNaN(date.getTime()) ? date.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "") : "...";

                      return (
                        <div className="notice-item bg-white p-4 rounded shadow-sm border-start border-4 border-primary" key={item.id} style={{ borderLeftColor: computedCategory(item) === 'Examens' ? '#a46497' : '#092032' }}>
                          <div className="d-flex gap-4">
                            <div className="notice-date-box flex-shrink-0 d-flex flex-column align-items-center justify-content-center bg-light rounded text-primary" style={{ width: "70px", height: "70px" }}>
                              <span className="notice-day fw-bold fs-3" style={{ lineHeight: 1 }}>{day}</span>
                              <span className="notice-month text-uppercase small fw-bold">{month}</span>
                            </div>
                            <div className="flex-grow-1">
                              <h5 className={`fw-bold mb-2 ${computedCategory(item) === "Examens" ? "text-primary" : ""}`}>
                                {item.titre}
                              </h5>
                              <p className="text-muted mb-3" style={{ lineHeight: "1.6" }}>
                                {item.contenu}
                              </p>
                              <div className="d-flex justify-content-between align-items-center mt-auto">
                                <span className="badge bg-light text-dark border px-3 py-2 rounded-pill small">
                                  {computedCategory(item)}
                                </span>
                                {computedCategory(item) === "Examens" && (
                                  <span className="text-muted small">
                                    <i className="bx bx-info-circle me-1"></i> Officiel
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
