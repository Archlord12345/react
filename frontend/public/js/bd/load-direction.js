/**
 * Script de chargement dynamique pour la page Direction
 * Ce script récupère les informations du "Chef de Département" et des "Jurys" depuis la base de données.
 */
document.addEventListener('DOMContentLoaded', async () => {
    // Ciblage des conteneurs
    const chefContainer = document.getElementById('chef-container');

    try {
        // 1. Récupération des informations du Département (pour le Chef)
        const deptRes = await fetch('/api/departement');
        if (deptRes.ok) {
            const depts = await deptRes.json();
            // L'API peut renvoyer un objet unique ou un tableau
            const dept = Array.isArray(depts) ? depts[0] : depts;

            if (dept && dept.nom_chef) {
                const photoUrl = dept.photo ? `../${dept.photo}` : 'https://via.placeholder.com/150';

                if (chefContainer) {
                    chefContainer.innerHTML = `
                        <div class="col-lg-5 col-md-8 col-12 mx-auto">
                            <div class="card border-0 shadow-lg text-center hover-card">
                                <div class="card-body p-5">
                                    <div class="mb-4 position-relative d-inline-block">
                                        <img src="${photoUrl}" alt="Chef de Département" class="rounded-circle border border-4 border-primary img-fluid" style="width: 180px; height: 180px; object-fit: cover;" onerror="this.src='../img/logo.png'">
                                        <div class="position-absolute bottom-0 end-0 bg-primary text-white rounded-circle p-2 shadow" style="transform: translate(25%, 25%);">
                                            <i class='bx bxs-badge-check' style="font-size: 1.5rem;"></i>
                                        </div>
                                    </div>
                                    <h3 class="fw-bold mb-1">${dept.nom_chef}</h3>
                                    <p class="text-primary text-uppercase fw-bold mb-4 ls-1" style="letter-spacing: 1px;">Chef de Département</p>
                                    
                                    <div class="d-flex flex-column gap-3 align-items-center">
                                        ${dept.email ? `
                                        <a href="mailto:${dept.email}" class="text-decoration-none text-muted d-flex align-items-center gap-2">
                                            <i class='bx bx-envelope text-primary fs-5'></i> ${dept.email}
                                        </a>` : ''}
                                        ${dept.phone1 ? `
                                        <div class="text-muted d-flex align-items-center gap-2">
                                            <i class='bx bx-phone text-primary fs-5'></i> ${dept.phone1}
                                        </div>` : ''}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }
            }
        }

        // 2. Récupération des Jurys
        const juryRes = await fetch('/api/jury');
        if (juryRes.ok) {
            const jurys = await juryRes.json();

            // Cibler le conteneur des jurys par son titre ou structure
            const sections = document.querySelectorAll('section');
            let juryContainer = null;
            sections.forEach(s => {
                if (s.textContent.includes('Compositions des Jurys')) {
                    juryContainer = s.querySelector('.row.g-4.justify-content-center');
                }
            });

            if (juryContainer && jurys.length > 0) {
                let jurysHtml = '';
                jurys.forEach(j => {
                    jurysHtml += `
                        <div class="col-lg col-md-4 mb-4">
                            <div class="jury-card shadow-sm hover-card">
                                <div class="card-header">${j.libelle}</div>
                                <div class="card-body">
                                    <div class="jury-member">
                                        <span class="jury-label">Président</span>
                                        <span class="jury-name text-primary">${j.president}</span>
                                    </div>
                                    <div class="jury-member">
                                        <span class="jury-label">Vice-président</span>
                                        <span class="jury-name text-muted italic">${j.vice_president}</span>
                                    </div>
                                    <div class="jury-member">
                                        <span class="jury-label">Rapporteur</span>
                                        <span class="jury-name text-muted italic">${j.rapporteur}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                });
                juryContainer.innerHTML = jurysHtml;
            }
        }

    } catch (error) {
        console.error('Erreur lors du chargement de la direction:', error);
        if (chefContainer) {
            chefContainer.innerHTML = '<div class="col-12 text-center text-danger"><p>Erreur de chargement.</p></div>';
        }
    }
});
