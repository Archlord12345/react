/**
 * Script de chargement dynamique des profils personnels
 */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Récupérer l'ID depuis l'URL (ex: ?id=14)
    const urlParams = new URLSearchParams(window.location.search);
    const profId = urlParams.get('id');

    if (!profId) {
        document.getElementById('profile-container').innerHTML = `
            <div class="alert alert-warning">
                Identifiant du membre introuvable. Veuillez retourner à <a href="enseignants-permanents.html">la liste</a>.
            </div>
        `;
        return;
    }

    // 2. Charger les données depuis l'API
    fetch(`/api/personnels/${profId}`)
        .then(response => {
            if (!response.ok) throw new Error('Membre non trouvé');
            return response.json();
        })
        .then(data => {
            renderProfile(data);
        })
        .catch(err => {
            console.error('Erreur:', err);
            document.getElementById('profile-container').innerHTML = `
                <div class="alert alert-danger">
                    Erreur lors du chargement du profil : ${err.message}
                </div>
            `;
        });
});

/**
 * Affiche les données du profil dans le HTML
 */
function renderProfile(data) {
    // Titres et noms
    const fullName = `${data.prenom} ${data.nom}`;
    document.getElementById('prof-name').textContent = fullName;
    document.title = `${fullName} - Profil Personnel`;

    // Infos de base
    document.getElementById('prof-grade').textContent = data.role || data.grade;
    document.getElementById('prof-email').textContent = data.email || 'Non renseigné';
    document.getElementById('prof-phone').textContent = data.telephone ? `+237 ${data.telephone}` : 'Non renseigné';
    document.getElementById('prof-bureau').textContent = data.bureau || 'Non renseigné';

    // Grade détaillé
    document.getElementById('prof-grade-detail').textContent = data.role || data.grade;
    document.getElementById('prof-bureau-detail').textContent = data.bureau || 'Non renseigné';

    // Photo
    if (data.photo) {
        document.getElementById('prof-photo').src = `../${data.photo}`;
    }

    // Expertises
    const expertiseContainer = document.getElementById('prof-expertise');
    if (data.expertise) {
        const expertises = data.expertise.split(',').map(e => e.trim());
        expertiseContainer.innerHTML = expertises.map(e => `<li>${e}</li>`).join('');
    } else {
        expertiseContainer.innerHTML = '<li>Non renseigné</li>';
    }

    // Unités de recherche
    const uniteContainer = document.getElementById('prof-unite-recherche');
    if (data.unite_recherche) {
        const unites = data.unite_recherche.split(',').map(u => u.trim());
        uniteContainer.innerHTML = unites.map(u => `<li>${u}</li>`).join('');
    } else {
        uniteContainer.innerHTML = '<li>Département de Mathématiques</li>';
    }

    // Enseignements (UEs)
    const ueContainer = document.getElementById('prof-ues');
    if (data.ues && data.ues.length > 0) {
        ueContainer.innerHTML = data.ues.map(ue => `
            <li><strong>${ue.intitule}</strong> (${ue.niveau})</li>
        `).join('');
    } else {
        ueContainer.innerHTML = '<li>Aucun enseignement enregistré pour le moment.</li>';
    }

    // Thèses et Mémoires
    const thesesContainer = document.getElementById('prof-theses');
    const memoiresContainer = document.getElementById('prof-memoires');

    if (data.theses && data.theses.length > 0) {
        const theses = data.theses.filter(t => t.type === 'Thèse');
        const memoires = data.theses.filter(t => t.type === 'Mémoire');

        thesesContainer.innerHTML = theses.length > 0
            ? theses.map(t => `<li><i class='bx bx-check-circle text-success'></i> ${t.titre} (${t.auteur}, ${t.annee})</li>`).join('')
            : '<li>Aucune thèse enregistrée.</li>';

        memoiresContainer.innerHTML = memoires.length > 0
            ? memoires.map(m => `<li><i class='bx bx-check-circle text-success'></i> ${m.titre} (${m.auteur}, ${m.annee})</li>`).join('')
            : '<li>Aucun mémoire enregistré.</li>';
    } else {
        thesesContainer.innerHTML = '<li>Aucune thèse enregistrée.</li>';
        memoiresContainer.innerHTML = '<li>Aucun mémoire enregistré.</li>';
    }
}
