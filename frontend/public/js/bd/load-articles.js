/**
 * Script de chargement dynamique des articles (Actualités et Événements)
 * Ce script récupère les articles depuis l'API et les affiche dans la page.
 */
document.addEventListener('DOMContentLoaded', async () => {
    // Sélection du conteneur des articles
    const articlesContainer = document.querySelector('.row.g-4');

    // Si le conteneur n'existe pas sur la page courante, on arrête l'exécution
    if (!articlesContainer) return;

    try {
        // Appel à l'API pour récupérer les articles
        const response = await fetch('/api/articles');
        if (!response.ok) {
            throw new Error(`Erreur HTTP! statut: ${response.status}`);
        }
        const articles = await response.json();

        // Si aucun article n'est retourné
        if (articles.length === 0) {
            articlesContainer.innerHTML = '<div class="col-12 text-center"><p>Aucun article trouvé.</p></div>';
            return;
        }

        // Nettoyage du contenu statique existant (loader ou placeholders)
        articlesContainer.innerHTML = '';

        // Boucle sur chaque article pour générer le HTML
        articles.forEach(article => {
            // Formatage de la date en format local français
            const date = new Date(article.date_publication).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });

            // Gestion de l'image : URL externe, chemin relatif ou image par défaut
            let imageUrl = '../img/uy1_campus.jpg';
            const rawImg = article.couverture || article.images;

            if (rawImg) {
                let path = rawImg;
                // Si c'est un tableau JSON
                if (path.startsWith('[')) {
                    try {
                        const parsed = JSON.parse(path);
                        path = Array.isArray(parsed) ? parsed[0] : path;
                    } catch (e) { }
                }

                if (path.startsWith('http')) {
                    imageUrl = path;
                } else {
                    imageUrl = `../${path}`;
                }
            }

            // Construction de la carte HTML pour l'article
            const cardHtml = `
                <div class="col-lg-4 col-md-6">
                    <article class="news-card">
                        <img src="${imageUrl}" alt="${article.titre}" class="news-img img-fluid" onerror="this.onerror=null; this.src='https://via.placeholder.com/600x400?text=Image+Non+Disponible';">
                        <div class="news-body">
                            <span class="news-date"><i class='bx bx-calendar'></i> ${date}</span>
                            <span class="badge bg-primary mb-2">${article.rubrique || 'Général'}</span>
                            <h3 class="news-title">${article.titre}</h3>
                            <p class="card-text">${article.contenu.substring(0, 150)}${article.contenu.length > 150 ? '...' : ''}</p>
                            <a href="#" class="news-link">Lire la suite <i class='bx bx-right-arrow-alt'></i></a>
                        </div>
                    </article>
                </div>
            `;
            // Insertion de la carte dans le conteneur
            articlesContainer.insertAdjacentHTML('beforeend', cardHtml);
        });

    } catch (error) {
        console.error('Erreur lors du chargement des articles:', error);
        articlesContainer.innerHTML = '<div class="col-12 text-center text-danger"><p>Erreur de chargement des actualités. Veuillez vérifier la connexion au serveur.</p></div>';
    }
});
