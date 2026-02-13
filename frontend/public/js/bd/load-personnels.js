/**
 * Script de chargement dynamique pour les pages du Personnel
 * Ce script :
 * 1. Identifie le conteneur cible.
 * 2. Détecte le filtre à appliquer via l'attribut `data-filter-grade` sur le conteneur.
 * 3. Récupère les données depuis l'API.
 * 4. Filtre et affiche les membres du personnel avec le template HTML approprié.
 */
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Identification du conteneur et du filtre
    // On priorise l'élément avec l'ID 'personnels-container'.
    let container = document.getElementById('personnels-container');

    // Détection de secours si l'ID n'est pas présent (pour compatibilité)
    if (!container) {
        if (document.querySelector('.admin-card')) {
            container = document.querySelector('main .row');
        } else if (document.querySelector('.prof-card')) {
            container = document.querySelector('.row.g-4');
        } else {
            container = document.querySelector('main .row');
        }
    }

    // Si aucun conteneur n'est trouvé, on arrête
    if (!container) return;

    // Récupération de l'attribut de filtrage (ex: "Personnel Administratif", "Enseignant Vacataire", etc.)
    const filterGrade = container.getAttribute('data-filter-grade');

    try {
        // Appel API
        const response = await fetch('/api/personnels');
        if (!response.ok) throw new Error('Erreur réseau');
        const personnels = await response.json();

        // 2. Filtrage des données
        let displayList = personnels;
        if (filterGrade) {
            displayList = personnels.filter(p => p.grade === filterGrade);
        }

        // 3. Rendu
        if (displayList.length === 0) {
            container.innerHTML = '<div class="col-12 text-center"><p class="text-muted">Aucun personnel trouvé pour cette section.</p></div>';
            return;
        }

        // Sélection du template et génération du HTML
        container.innerHTML = displayList.map(p => {
            // Formatage du numéro de téléphone
            let phoneStr = '';
            if (p.telephone) {
                const s = p.telephone.toString();
                if (s.length >= 8) {
                    phoneStr = `(+237) ${s.substring(0, (s.length - 6))} ${s.substring((s.length - 6), (s.length - 4))} ${s.substring((s.length - 4), (s.length - 2))} ${s.substring((s.length - 2))}`;
                } else {
                    phoneStr = `(+237) ${s}`;
                }
            }

            // URL de la photo
            const photo = p.photo ? (p.photo.startsWith('http') ? p.photo : `../${p.photo}`) : 'https://via.placeholder.com/150x150/70255a/ffffff?text=' + encodeURIComponent(p.nom || '?');

            // Choix du template selon le grade filtré
            if (filterGrade === 'Personnel Administratif') {
                // Template pour l'Administration (Carte horizontale)
                return `
                    <div class="col-md-6 mb-4">
                        <div class="admin-card text-start p-3 border rounded shadow-sm d-flex align-items-center gap-3">
                            <img src="${photo}" alt="${p.nom}" class="rounded-circle" style="width: 100px; height: 100px; object-fit: cover;" onerror="this.src='../img/logo.png'">
                            <div class="admin-content">
                                <h5 class="fw-bold mb-1"><a href="profil-personnel.html?id=${p.id}" class="text-dark text-decoration-none">M./Mme ${p.prenom} ${p.nom}</a></h5>
                                <p class="text-primary mb-2 text-uppercase small fw-bold">${p.role}</p>
                                <div class="small text-muted"><i class='bx bx-envelope'></i> ${p.email}</div>
                                <div class="small text-muted"><i class='bx bx-phone'></i> ${phoneStr}</div>
                                ${p.adresse ? `<div class="small text-muted"><i class='bx bx-map'></i> ${p.adresse}</div>` : ''}
                            </div>
                        </div>
                    </div>
                 `;
            } else if (filterGrade === 'Enseignant Vacataire') {
                // Template pour les Vacataires (Carte centrée simple)
                return `
                    <div class="col-lg-4 col-md-6 mb-4">
                        <div class="prof-card border rounded p-3 text-center h-100 shadow-sm">
                            <div class="mb-3">
                                <img src="${photo}" alt="${p.nom}" class="rounded-circle img-fluid" style="width: 150px; height: 150px; object-fit: cover;" onerror="this.src='../img/logo.png'">
                            </div>
                            <h5 class="fw-bold"><a href="profil-personnel.html?id=${p.id}" class="text-dark text-decoration-none">${p.prenom} ${p.nom}</a></h5>
                            <p class="text-primary fw-bold small text-uppercase">${p.role}</p>
                            <div class="text-start bg-light p-2 rounded small">
                                <p class="mb-1"><strong>Affiliation :</strong> ${p.grade}</p>
                                ${p.adresse ? `<p class="mb-1"><strong>Adresse :</strong> ${p.adresse}</p>` : ''}
                            </div>
                            <a href="mailto:${p.email}" class="btn btn-sm btn-outline-primary mt-3"><i class='bx bx-envelope'></i> Contacter</a>
                        </div>
                    </div>
                 `;
            } else {
                // Template par défaut (Enseignant Permanent)
                return `
                 <div class="col-lg-3 col-md-6 mb-4 wow fadeInUp">
                    <div class="team-item bg-light rounded overflow-hidden h-100 shadow-sm text-center">
                        <div class="position-relative overflow-hidden">
                            <img class="img-fluid w-100" src="${photo}" alt="${p.nom}" style="height: 300px; object-fit: cover;" onerror="this.src='../img/logo.png'">
                        </div>
                        <div class="p-4">
                            <h5 class="mb-0"><a href="profil-personnel.html?id=${p.id}" class="text-dark text-decoration-none">Pr. ${p.nom}</a></h5>
                            <small class="text-primary">${p.prenom}</small>
                            <br>
                            <small class="text-muted d-block mt-2 fst-italic">${p.role}</small>
                            <small class="text-muted"><i class='bx bx-phone'></i> ${phoneStr}</small>
                            ${p.adresse ? `<br><small class="text-muted"><i class='bx bx-map'></i> ${p.adresse}</small>` : ''}
                        </div>
                    </div>
                </div>
                 `;
            }
        }).join('');

    } catch (e) {
        console.error('Erreur chargement personnels:', e);
    }
});
