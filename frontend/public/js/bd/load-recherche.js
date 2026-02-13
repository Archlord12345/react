/**
 * Script de chargement dynamique pour les pages Recherche
 * Ce script charge les données depuis les API /api/recherche/*
 * et les affiche dans les pages correspondantes.
 */
document.addEventListener('DOMContentLoaded', async () => {
    const path = window.location.pathname;

    // --- AXES DE RECHERCHE ---
    if (path.includes('axes-de-recherche')) {
        const container = document.getElementById('axes-container');
        if (container) {
            try {
                const response = await fetch('/api/laboratoire');
                if (response.ok) {
                    const data = await response.json();
                    if (data.length === 0) {
                        container.innerHTML = '<p class="text-muted text-center">Aucun laboratoire trouvé.</p>';
                        return;
                    }
                    const icons = ['bx-line-chart', 'bx-code-block', 'bx-shape-triangle', 'bx-trending-up'];
                    container.innerHTML = data.map((item, index) => {
                        const description = item.coordinateur ? `Coordinateur : ${item.coordinateur}` : '';
                        // Si future image ajoutée à laboratoire, utiliser ici
                        const imageUrl = item.image ? (item.image.startsWith('http') ? item.image : '../' + item.image) : null;
                        return `
                        <div class="col-lg-12 mb-4">
                            <div class="card border-0 shadow-sm overflow-hidden">
                                <div class="row g-0 align-items-center ${index % 2 === 1 ? 'flex-md-row-reverse' : ''}">
                                    <div class="col-md-4">
                                        ${imageUrl ? `
                                            <img src="${imageUrl}" class="img-fluid w-100" alt="${item.libelle}" style="height: 250px; object-fit: cover;">
                                        ` : `
                                            <div class="p-4 bg-light text-center">
                                                <i class='bx ${icons[index % 4]} fs-1 text-primary'></i>
                                                <h5 class="mt-2">${item.SIGLE || ''}</h5>
                                            </div>
                                        `}
                                    </div>
                                    <div class="col-md-8">
                                        <div class="card-body p-4">
                                            <h3 class="card-title text-primary mb-3">${item.libelle}</h3>
                                            <p class="card-text">${description}</p>
                                            ${item.email_coordinateur ? `<p class="small text-muted"><i class='bx bx-envelope'></i> ${item.email_coordinateur}</p>` : ''}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `}).join('');
                }
            } catch (e) {
                console.error('Erreur chargement laboratoires:', e);
            }
        }
    }

    // --- CENTRES ET INSTITUTS ---
    if (path.includes('centres-et-instituts')) {
        const container = document.getElementById('centres-container');
        if (container) {
            try {
                const response = await fetch('/api/recherche/centres');
                if (response.ok) {
                    const data = await response.json();
                    if (data.length === 0) {
                        container.innerHTML = '<p class="text-muted text-center">Aucun centre trouvé.</p>';
                        return;
                    }
                    const colors = ['primary', 'success', 'info', 'warning'];
                    const icons = ['bx-globe', 'bx-network-chart', 'bx-chip', 'bxs-school'];
                    container.innerHTML = data.map((item, index) => `
                        <div class="col-lg-6">
                            <div class="card h-100 border-0 shadow-sm hover-card overflow-hidden">
                                <img src="../${item.logo || 'img/logo.png'}" class="card-img-top" alt="${item.nom}" style="height: 200px; object-fit: cover;">
                                <div class="card-body p-4">
                                    <div class="d-flex align-items-center mb-4">
                                        <div class="icon-box bg-${colors[index % 4]} text-white rounded-circle p-3 me-3">
                                            <i class='bx ${icons[index % 4]} fs-3'></i>
                                        </div>
                                        <h3 class="card-title mb-0">${item.nom}</h3>
                                    </div>
                                    <p class="card-text">${item.description || ''}</p>
                                    ${item.lien && item.lien !== '#' ? `<a href="${item.lien}" target="_blank" class="btn btn-outline-${colors[index % 4]} mt-3">Visiter le site web</a>` : ''}
                                </div>
                            </div>
                        </div>
                    `).join('');
                }
            } catch (e) {
                console.error('Erreur chargement centres:', e);
            }
        }
    }

    // --- PUBLICATIONS ---
    if (path.includes('publications')) {
        const container = document.getElementById('publications-container');
        if (container) {
            try {
                const response = await fetch('/api/recherche/publications');
                if (response.ok) {
                    const data = await response.json();
                    if (data.length === 0) {
                        container.innerHTML = '<p class="text-muted text-center">Aucune publication trouvée.</p>';
                        return;
                    }
                    container.innerHTML = `
                        <div class="card border-0 shadow-sm">
                            <div class="card-header bg-white border-bottom-0 pt-4 px-4">
                                <h3 class="text-primary"><i class='bx bx-book-open'></i> Publications Récentes</h3>
                            </div>
                            <div class="card-body px-4 pb-4">
                                ${data.map(item => `
                                    <div class="mb-4 pb-3 border-bottom">
                                        <h5 class="fw-bold">${item.titre}</h5>
                                        <p class="text-muted small mb-2"><i class='bx bx-user'></i> ${item.auteurs || 'Auteurs non spécifiés'} | <i class='bx bx-calendar'></i> ${item.annee || ''}</p>
                                        ${item.lien && item.lien !== '#' ? `<a href="${item.lien}" class="btn btn-sm btn-outline-primary rounded-pill">Lire l'article</a>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }
            } catch (e) {
                console.error('Erreur chargement publications:', e);
            }
        }
    }

    // --- SÉMINAIRES ET COLLOQUES ---
    if (path.includes('seminaires-et-colloques')) {
        const container = document.getElementById('seminaires-container');
        if (container) {
            try {
                const response = await fetch('/api/recherche/seminaires');
                if (response.ok) {
                    const data = await response.json();
                    if (data.length === 0) {
                        container.innerHTML = '<p class="text-muted text-center">Aucun événement trouvé.</p>';
                        return;
                    }
                    container.innerHTML = data.map(item => {
                        const dateStr = item.date_evenement ? new Date(item.date_evenement).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
                        return `
                        <div class="col-lg-6 mb-4">
                            <div class="card h-100 border-0 shadow-sm overflow-hidden">
                                <img src="../${item.image || 'img/logo.png'}" class="card-img-top" alt="${item.titre}" style="height: 200px; object-fit: cover;">
                                <div class="card-body">
                                    <h5 class="card-title">${item.titre}</h5>
                                    <p class="card-text small text-muted"><i class="bx bx-calendar"></i> ${dateStr} - <i class="bx bx-map"></i> ${item.lieu || ''}</p>
                                    <p class="card-text">${item.description || ''}</p>
                                </div>
                            </div>
                        </div>
                    `}).join('');
                }
            } catch (e) {
                console.error('Erreur chargement séminaires:', e);
            }
        }
    }

    // --- THÈSES ET MÉMOIRES ---
    if (path.includes('theses-et-memoires')) {
        const container = document.getElementById('theses-container');
        if (container) {
            try {
                const [resTheses, resMemoires] = await Promise.all([
                    fetch('/api/theses'),
                    fetch('/api/memoires')
                ]);
                const theses = resTheses.ok ? await resTheses.json() : [];
                const memoires = resMemoires.ok ? await resMemoires.json() : [];
                const all = [...theses.map(t => ({ ...t, type: 'Thèse' })), ...memoires.map(m => ({ ...m, type: 'Mémoire' }))];
                if (all.length === 0) {
                    container.innerHTML = '<p class="text-muted text-center">Aucune thèse ou mémoire trouvé.</p>';
                    return;
                }
                container.innerHTML = `
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead class="table-primary">
                                <tr><th>Type</th><th>Titre</th><th>Auteur</th><th>Directeur</th><th>Année</th></tr>
                            </thead>
                            <tbody>
                                ${all.map(item => `
                                    <tr>
                                        <td><span class="badge ${item.type === 'Thèse' ? 'bg-primary' : 'bg-secondary'}">${item.type}</span></td>
                                        <td>${item.titre}</td>
                                        <td>${item.nom_etudiant || ''}</td>
                                        <td>${item.directeur_nom || ''}</td>
                                        <td>${item.annee_soutenance ? new Date(item.annee_soutenance).getFullYear() : ''}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
            } catch (e) {
                console.error('Erreur chargement thèses/mémoires:', e);
            }
        }
    }
});
