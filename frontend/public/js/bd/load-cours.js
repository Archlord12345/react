/**
 * Script de chargement dynamique pour la page Cours et horaire
 * Charge les UE depuis /api/enseignement et affiche par niveau avec enseignants
 */
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/api/cours');
        if (!response.ok) throw new Error('Erreur réseau');
        const cours = await response.json();

        // Regrouper par niveau
        const niveaux = {};
        cours.forEach(c => {
            const niveau = c.niveau || 'Tous niveaux';
            if (!niveaux[niveau]) niveaux[niveau] = [];
            niveaux[niveau].push(c);
        });

        // Mettre à jour les onglets
        const tabList = document.getElementById('v-pills-tab');
        const tabContent = document.getElementById('v-pills-tabContent');

        if (tabList && tabContent) {
            let tabsHtml = '';
            let contentHtml = '';

            Object.keys(niveaux).forEach((niveau, index) => {
                const isActive = index === 0;
                const tabId = `v-pills-${niveau.replace(/\s+/g, '-')}`;
                const activeClass = isActive ? 'active' : '';
                const showClass = isActive ? 'show active' : '';

                tabsHtml += `
                    <a class="nav-link ${activeClass}" id="${tabId}-tab" data-bs-toggle="pill" data-bs-target="#${tabId}" type="button" role="tab" aria-controls="${tabId}" aria-selected="${isActive}">${niveau}</a>
                `;

                contentHtml += `
                    <div class="tab-pane fade ${showClass}" id="${tabId}" role="tabpanel" aria-labelledby="${tabId}-tab">
                        <h2 class="fw-bold mb-4" style="color: #70255a;">Cours de ${niveau}</h2>
                        <div class="row">
                            <div class="col-md-8">
                                ${niveaux[niveau].map(c => `
                                    <div class="course-card">
                                        <h4><i class='bx bxs-book'></i> ${c.code} - ${c.intitule}</h4>
                                        ${c.enseignant_nom ? `<div class="info-row"><i class='bx bx-user'></i> ${c.enseignant_nom}</div>` : ''}
                                        ${c.horaires ? `<div class="info-row"><i class='bx bx-time'></i> ${c.horaires}</div>` : ''}
                                        ${c.salle ? `<div class="info-row"><i class='bx bx-building'></i> ${c.salle}</div>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                            <div class="col-md-4">
                                <div class="schedule-block">
                                    <h3><i class='bx bx-calendar'></i> Horaire du jour</h3>
                                    ${(() => {
                        const now = new Date();
                        const daysFr = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
                        const today = daysFr[now.getDay()];

                        const coursDuJour = niveaux[niveau].filter(c => c.horaires && c.jours && c.jours.includes(today));

                        if (coursDuJour.length === 0) {
                            return `<p class="text-muted italic small">Aucun cours programmé ce ${today}.</p>`;
                        }

                        return coursDuJour.map(c => `
                                            <div class="schedule-item border-start border-primary border-4 ps-3 bg-light mb-3">
                                                <span class="day-badge text-uppercase small fw-bold text-primary d-block mb-1">${today}</span>
                                                <span class="time fw-bold d-block">${c.horaires}</span>
                                                <span class="course-title d-block">${c.intitule}</span>
                                                <span class="location small text-muted"><i class='bx bx-map-pin'></i> ${c.salle || 'À préciser'}</span>
                                            </div>
                                        `).join('');
                    })()}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            tabList.innerHTML = tabsHtml;
            tabContent.innerHTML = contentHtml;
        }

    } catch (e) {
        console.error('Erreur chargement cours:', e);
        const tabContent = document.getElementById('v-pills-tabContent');
        if (tabContent) {
            tabContent.innerHTML = '<div class="col-12 text-center py-5"><p class="text-danger">Erreur de chargement des cours.</p></div>';
        }
    }
});
