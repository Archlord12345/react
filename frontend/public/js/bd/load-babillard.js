/**
 * Script de chargement dynamique pour le Babillard
 * Gère le chargement des articles et le filtrage par catégorie.
 */
document.addEventListener('DOMContentLoaded', async () => {
    const noticeBoard = document.querySelector('.notice-board');
    const filterLinks = document.querySelectorAll('.list-group-item');
    const searchInput = document.querySelector('input[type=\"search\"]');

    // Fonction de normalisation pour éviter les problèmes d'espaces/caractères spéciaux
    const normalize = str => str ? str.replace(/\s+/g, ' ').trim() : '';

    const sidebarBadges = {};
    filterLinks.forEach(link => {
        const tempNode = link.cloneNode(true);
        const b = tempNode.querySelector('.badge');
        if (b) {
            b.remove(); // Supprimer le badge pour ne garder que le texte de la catégorie
            const catName = normalize(tempNode.textContent);
            sidebarBadges[catName] = link.querySelector('.badge');
        }
    });

    if (!noticeBoard) return;

    let allArticles = [];

    async function loadArticles() {
        try {
            const response = await fetch('/api/articles');
            if (!response.ok) throw new Error('Erreur de chargement');
            const data = await response.json();

            // Filtrer uniquement les articles de type Babillard
            allArticles = data.filter(a => a.rubrique === 'Babillard');

            updateBadges();
            renderArticles(allArticles);
        } catch (error) {
            console.error(error);
            noticeBoard.innerHTML = '<p class=\"text-center text-danger\">Erreur de chargement du babillard.</p>';
        }
    }

    function renderArticles(articles) {
        if (articles.length === 0) {
            noticeBoard.innerHTML = '<p class=\"text-center text-muted\">Aucun affichage pour cette catégorie.</p>';
            return;
        }

        noticeBoard.innerHTML = '';
        articles.forEach(article => {
            const date = new Date(article.date_publication);
            const day = date.getDate().toString().padStart(2, '0');
            const month = date.toLocaleString('fr-FR', { month: 'short' }).replace('.', '');

            const html = `
                <div class=\"notice-item\">
                    <div class=\"notice-date-box\">
                        <span class=\"notice-day\">${day}</span>
                        <span class=\"notice-month\">${month}</span>
                    </div>
                    <div class=\"notice-content\">
                        <h5 class=\"${article.categorie_babillard === 'Examens' ? 'text-primary' : ''}\">${article.titre}</h5>
                        <p>${article.contenu}</p>
                        <div class=\"d-flex justify-content-between align-items-center mt-2\">
                            <span class=\"badge bg-light text-dark border\">${article.categorie_babillard || 'Divers'}</span>
                            ${article.categorie_babillard === 'Examens' ? '<span class=\"text-muted small\"><i class=\"bx bx-info-circle\"></i> Officiel</span>' : ''}
                        </div>
                    </div>
                </div>
            `;
            noticeBoard.insertAdjacentHTML('beforeend', html);
        });
    }

    function updateBadges() {
        // 1. Bouton "Tout Voir"
        if (sidebarBadges['Tout Voir']) {
            sidebarBadges['Tout Voir'].textContent = allArticles.length;
        }

        // 2. Initialisation des compteurs
        const counts = {
            'Cours & Horaires': 0,
            'Examens': 0,
            'Stages & Emplois': 0,
            'Divers': 0
        };

        // 3. Comptage
        allArticles.forEach(a => {
            const cat = normalize(a.categorie_babillard);
            if (counts[cat] !== undefined) {
                counts[cat]++;
            } else {
                // Fallback sur 'Divers' si la catégorie ne match pas ou est vide
                counts['Divers']++;
            }
        });

        // 4. Mise à jour visuelle des badges
        Object.keys(counts).forEach(cat => {
            if (sidebarBadges[cat]) {
                sidebarBadges[cat].textContent = counts[cat];
            }
        });
    }

    // Gestion du clic sur les filtres
    filterLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            filterLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const tempNode = link.cloneNode(true);
            const b = tempNode.querySelector('.badge');
            if (b) b.remove();
            const categoryName = normalize(tempNode.textContent);

            if (categoryName === 'Tout Voir') {
                renderArticles(allArticles);
            } else {
                const filtered = allArticles.filter(a => {
                    const articleCat = normalize(a.categorie_babillard) || 'Divers';
                    return articleCat === categoryName;
                });
                renderArticles(filtered);
            }
        });
    });

    // Recherche textuelle
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = allArticles.filter(a =>
                a.titre.toLowerCase().includes(term) ||
                a.contenu.toLowerCase().includes(term)
            );
            renderArticles(filtered);
        });
    }

    loadArticles();
});
