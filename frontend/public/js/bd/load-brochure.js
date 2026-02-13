document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('brochures-container');
    if (!container) return;

    try {
        const response = await fetch('/api/brochures');
        if (response.ok) {
            const brochures = await response.json();
            if (brochures.length === 0) {
                container.innerHTML = '<div class="col-12 text-center text-muted"><p>Aucune brochure disponible pour le moment.</p></div>';
            } else {
                let html = '';
                brochures.forEach(b => {
                    html += `
                        <div class="col-md-6 col-lg-4">
                            <div class="card h-100 border-0 shadow-sm p-4 hover-card">
                                <div class="d-flex align-items-center mb-4">
                                    <div class="icon-box bg-light text-primary rounded p-3 me-3">
                                        <i class='bx bxs-file-pdf fs-1'></i>
                                    </div>
                                    <div>
                                        <h5 class="fw-bold mb-0">${b.libelle}</h5>
                                        <small class="text-muted">${new Date(b.date_publication).toLocaleDateString('fr-FR')}</small>
                                    </div>
                                </div>
                                <p class="text-muted small mb-4">${b.description || ''}</p>
                                <a href="../${b.document}" class="btn btn-outline-primary btn-sm mt-auto w-100" target="_blank">
                                    <i class='bx bx-download me-1'></i> Télécharger
                                </a>
                            </div>
                        </div>
                    `;
                });
                container.innerHTML = html;
            }
        }
    } catch (e) {
        console.error('Erreur brochures:', e);
        container.innerHTML = '<div class="col-12 text-center text-danger"><p>Erreur de chargement.</p></div>';
    }
});
