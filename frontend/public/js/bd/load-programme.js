/**
 * Script de chargement dynamique pour les pages Programme
 * Charge les données depuis CMS2.cours et CMS2.enseignement
 * et les affiche selon la logique de l'ancienne BD CMS
 */
document.addEventListener('DOMContentLoaded', async () => {
    const path = window.location.pathname;

    // --- PROGRAMME 1ER CYCLE ---
    if (path.includes('Programmes-de-1er-cycle') || path.includes('1er-cycle')) {
        const container = document.getElementById('programme-content');
        if (container) {
            try {
                // Récupérer les cours et enseignants depuis CMS2
                const [coursRes, ensRes] = await Promise.all([
                    fetch('/api/cours'),
                    fetch('/api/personnels')
                ]);

                if (coursRes.ok && ensRes.ok) {
                    const cours = await coursRes.json();
                    const enseignants = await ensRes.json();

                    // Filtrer pour 1er cycle (Licence 1-3)
                    const coursLicence = cours.filter(c => c.niveau && c.niveau.toLowerCase().includes('licence'));
                    const ensPermanents = enseignants.filter(e => e.grade === 'assistant' || e.grade === 'chargé de cours' || e.grade === 'maitre de conference' || e.grade === 'professeur');

                    let html = `
                        <blockquote class="blockquote fst-italic text-muted mb-4">
                            « L'essence même de la réflexion c'est de comprendre ce qu'on n'avait pas compris »
                            <footer class="blockquote-footer">Gaston Bachelard</footer>
                        </blockquote>
                        
                        <h2>Programme de 1er Cycle (Licence)</h2>
                        <p class="section-subtitle">Diplôme délivré : <strong>Licence en Mathématiques</strong></p>
                        
                        <h5 class="program-title">Cours par niveau</h5>
                        <div class="accordion" id="coursAccordion">
                            ${['Licence 1', 'Licence 2', 'Licence 3'].map((niveau, idx) => {
                        const coursNiveau = coursLicence.filter(c => c.niveau === niveau);
                        return `
                                    <div class="accordion-item">
                                        <h2 class="accordion-header" id="heading${idx}">
                                            <button class="accordion-button ${idx === 0 ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#collapse${idx}" aria-expanded="${idx === 0}" aria-controls="collapse${idx}">
                                                ${niveau}
                                            </button>
                                        </h2>
                                        <div id="collapse${idx}" class="accordion-collapse collapse ${idx === 0 ? 'show' : ''}" aria-labelledby="heading${idx}" data-bs-parent="#coursAccordion">
                                            <div class="accordion-body">
                                                ${coursNiveau.length > 0 ? coursNiveau.map(c => `
                                                    <div class="mb-3 p-3 bg-light rounded">
                                                        <h6><i class='bx bxs-book'></i> ${c.code} - ${c.intitule}</h6>
                                                        ${c.enseignant_nom ? `<p class="small text-muted mb-1"><i class='bx bx-user'></i> ${c.enseignant_nom}</p>` : ''}
                                                        ${c.horaires ? `<p class="small text-muted mb-1"><i class='bx bx-time'></i> ${c.horaires}</p>` : ''}
                                                        ${c.salle ? `<p class="small text-muted mb-1"><i class='bx bx-building'></i> ${c.salle}</p>` : ''}
                                                    </div>
                                                `).join('') : '<p class="text-muted">Aucun cours trouvé pour ce niveau.</p>'}
                                            </div>
                                        </div>
                                    </div>
                                `;
                    }).join('')}
                        </div>
                        
                        <h5 class="program-title mt-4">Équipe enseignante</h5>
                        <div class="row">
                            ${ensPermanents.slice(0, 6).map(ens => `
                                <div class="col-md-6 mb-3">
                                    <div class="card border-0 shadow-sm">
                                        <div class="card-body">
                                            <h6 class="card-title">${ens.nom}</h6>
                                            <p class="small text-muted">${ens.grade}</p>
                                            ${ens.email ? `<p class="small"><i class='bx bx-envelope'></i> ${ens.email}</p>` : ''}
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                    container.innerHTML = html;
                }
            } catch (e) {
                console.error('Erreur chargement 1er cycle:', e);
                container.innerHTML = '<div class="alert alert-danger">Erreur de chargement des programmes.</div>';
            }
        }
    }

    // --- PROGRAMME CYCLE SUPÉRIEUR ---
    if (path.includes('Programmes-de-cycle-superieur') || path.includes('cycle-superieur')) {
        const container = document.getElementById('programme-content');
        if (container) {
            try {
                const [coursRes, ensRes, debRes] = await Promise.all([
                    fetch('/api/cours'),
                    fetch('/api/personnels')
                ]);

                if (coursRes.ok && ensRes.ok) {
                    const cours = await coursRes.json();
                    const enseignants = await ensRes.json();

                    // Filtrer pour cycle supérieur (Master 1-2)
                    const coursMaster = cours.filter(c => c.niveau && c.niveau.toLowerCase().includes('master'));
                    const ensProfs = enseignants.filter(e => e.grade === 'professeur' || e.grade === 'maitre de conference');

                    let html = `
                        <blockquote class="blockquote fst-italic text-muted mb-4">
                            « L'essence même de la réflexion c'est de comprendre ce qu'on n'avait pas compris »
                            <footer class="blockquote-footer">Gaston Bachelard</footer>
                        </blockquote>
                        
                        <h2>Programme de Cycles Supérieurs</h2>
                        <p class="section-subtitle">Diplômes délivrés : <strong>Master en Mathématiques</strong> et <strong>Doctorat/Ph.D. en Mathématiques</strong></p>
                        
                        <h5 class="program-title">Cours Master</h5>
                        <div class="accordion" id="masterAccordion">
                            ${['Master 1', 'Master 2'].map((niveau, idx) => {
                        const coursNiveau = coursMaster.filter(c => c.niveau === niveau);
                        return `
                                    <div class="accordion-item">
                                        <h2 class="accordion-header" id="masterHeading${idx}">
                                            <button class="accordion-button ${idx === 0 ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#masterCollapse${idx}" aria-expanded="${idx === 0}" aria-controls="masterCollapse${idx}">
                                                ${niveau}
                                            </button>
                                        </h2>
                                        <div id="masterCollapse${idx}" class="accordion-collapse collapse ${idx === 0 ? 'show' : ''}" aria-labelledby="masterHeading${idx}" data-bs-parent="#masterAccordion">
                                            <div class="accordion-body">
                                                ${coursNiveau.length > 0 ? coursNiveau.map(c => `
                                                    <div class="mb-3 p-3 bg-light rounded">
                                                        <h6><i class='bx bxs-book'></i> ${c.code} - ${c.intitule}</h6>
                                                        ${c.enseignant_nom ? `<p class="small text-muted mb-1"><i class='bx bx-user'></i> ${c.enseignant_nom}</p>` : ''}
                                                        ${c.horaires ? `<p class="small text-muted mb-1"><i class='bx bx-time'></i> ${c.horaires}</p>` : ''}
                                                        ${c.salle ? `<p class="small text-muted mb-1"><i class='bx bx-building'></i> ${c.salle}</p>` : ''}
                                                    </div>
                                                `).join('') : '<p class="text-muted">Aucun cours trouvé pour ce niveau.</p>'}
                                            </div>
                                        </div>
                                    </div>
                                `;
                    }).join('')}
                        </div>
                        
                        <h5 class="program-title mt-4">Équipe de recherche</h5>
                        <div class="row">
                            ${ensProfs.slice(0, 6).map(ens => `
                                <div class="col-md-6 mb-3">
                                    <div class="card border-0 shadow-sm">
                                        <div class="card-body">
                                            <h6 class="card-title">${ens.nom}</h6>
                                            <p class="small text-muted">${ens.grade}</p>
                                            ${ens.email ? `<p class="small"><i class='bx bx-envelope'></i> ${ens.email}</p>` : ''}
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    `;
                    container.innerHTML = html;
                }
            } catch (e) {
                console.error('Erreur chargement cycle supérieur:', e);
                container.innerHTML = '<div class="alert alert-danger">Erreur de chargement des programmes.</div>';
            }
        }
    }
});
