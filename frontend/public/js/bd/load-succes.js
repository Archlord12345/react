document.addEventListener('DOMContentLoaded', async () => {
    const debouchesList = document.querySelector('.debouches-list');
    const succesContainer = document.getElementById('succes-container');

    // 1. Charger les débouchés
    try {
        const response = await fetch('/api/debouches');
        if (response.ok) {
            const debouches = await response.json();
            if (debouchesList && debouches.length > 0) {
                let html = '<div class="row g-4">';
                debouches.forEach(d => {
                    html += `
                        <div class="col-md-6 col-lg-4">
                            <div class="card h-100 border-0 shadow-sm hover-card bg-light">
                                <div class="card-body">
                                    <div class="d-flex align-items-center mb-3">
                                        <div class="icon-circle bg-primary text-white me-3">
                                            <i class='bx bx-briefcase'></i>
                                        </div>
                                        <span class="badge bg-white text-primary border border-primary">${d.diplome_requis}</span>
                                    </div>
                                    <p class="mb-0 fw-bold" style="color: #70255a;">${d.intitule}</p>
                                </div>
                            </div>
                        </div>
                    `;
                });
                html += '</div>';
                debouchesList.innerHTML = html;
            }
        }
    } catch (e) { console.error('Erreur débouchés:', e); }

    // 2. Charger les succès stories (existantes)
    try {
        const response = await fetch('/api/succes');
        if (response.ok) {
            const data = await response.json();
            if (succesContainer) {
                if (data.length === 0) {
                    succesContainer.innerHTML = '<div class="col-12 text-center text-muted"><p>Aucune success story disponible pour le moment.</p></div>';
                } else {
                    let html = '';
                    data.forEach(s => {
                        const photoUrl = s.photo ? `../${s.photo}` : 'https://via.placeholder.com/150';
                        html += `
                            <div class="col-lg-12 mx-auto"> 
                                <div class="card border-0 shadow-lg overflow-hidden" style="min-height: 500px;"> <!-- Ajout d'une hauteur minimale -->
                                    <div class="row g-0 h-100">
                                        <!-- Ajustement de la proportion image/texte (4 colonnes pour l'image) -->
                                        <div class="col-md-4"> 
                                            <img src="${photoUrl}" class="img-fluid h-100 w-100" style="object-fit: cover; min-height: 400px;" alt="Portrait Alumni">
                                        </div>
            
                                        <div class="col-md-8">
                                            <!-- Augmentation du padding (p-5 au lieu de p-4) -->
                                            <div class="card-body p-5 d-flex flex-column h-100"> 
                                                <!-- Augmentation de la taille des titres (fs-2, fs-4) -->
                                                <h2 class="card-title text-primary fw-bold display-6">${s.nom}</h2>
                                                <p class="text-muted fw-bold mb-1 fs-4">${s.profession || ''}</p>
                                                <p class="text-muted fs-5">${s.specialite || ''}</p>
                                                
                                                <hr class="my-4">
                                                
                                                <!-- Augmentation de la taille du texte (fs-5) -->
                                                <p class="card-text fst-italic fs-5" style="line-height: 1.6;">
                                                    "${s.bibliographie || ''}"
                                                </p>
                                                
                                                <div class="mt-auto pt-4"> 
                                                    <span class="badge bg-secondary p-2 px-3 fs-6">Promo ${s.promotion || 'N/A'}</span> 
                                                    <span class="badge bg-info text-dark p-2 px-3 fs-6">${s.niveau || 'N/A'}</span> 
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;
                    });
                    succesContainer.innerHTML = html;
                }
            }
        }
    } catch (e) {
        console.error('Erreur succès:', e);
        if (succesContainer) succesContainer.innerHTML = '<p class="text-danger">Erreur de chargement.</p>';
    }
});

