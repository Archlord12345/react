document.addEventListener('DOMContentLoaded', async () => {
    const topNav = document.querySelector('header .top-nav');
    const navbarBrand = document.querySelector('.navbar .navbar-brand');

    const histoireTitle = document.getElementById('about-title');
    const histoireContent = document.getElementById('about-content');
    const histoirePhoto = document.getElementById('about-photo');

    const missionCards = document.querySelectorAll('#a-propos-missions .col-md-4');
    const milestoneSection = document.querySelector('#milestone');

    const language = (document.documentElement.lang || 'fr').toLowerCase() === 'en' ? 'en' : 'fr';

    // 1) Département (header + missions + stats)
    try {
        const response = await fetch('/api/departement');
        if (response.ok) {
            const dept = await response.json();

            if (dept && dept.nom) {
                document.title = `À Propos - Département de ${dept.nom}`;
            }

            // En-tête (nom département, email, réseaux sociaux)
            if (navbarBrand) {
                const brandText = navbarBrand.querySelector('span');
                if (brandText && dept.nom) {
                    brandText.textContent = `Département de ${dept.nom}`;
                }
            }

            if (topNav) {
                const emailIcon = topNav.querySelector('i.bxs-envelope');
                const emailText = emailIcon ? emailIcon.parentElement?.querySelector('span') : null;
                if (emailText && dept.email) {
                    emailText.textContent = dept.email;
                }

                const socialLinks = topNav.querySelectorAll('.social-links a');
                if (socialLinks.length >= 3) {
                    if (dept.facebook) socialLinks[0].setAttribute('href', dept.facebook);
                    if (dept.twitter) socialLinks[1].setAttribute('href', dept.twitter);
                    if (dept.linkedin) socialLinks[2].setAttribute('href', dept.linkedin);
                }
            }

            // Missions
            if (missionCards.length >= 3) {
                const titles = ['Enseignement', 'Recherche', 'Appui au développement'];
                const texts = [dept.missions_enseignement, dept.missions_recherche, dept.missions_appui_au_developpement];

                missionCards.forEach((card, i) => {
                    const h4 = card.querySelector('h4');
                    const p = card.querySelector('p');
                    if (h4) h4.textContent = titles[i] || h4.textContent;
                    if (p && texts[i]) p.textContent = texts[i];
                });
            }

            // Stats
            if (milestoneSection) {
                const stats = milestoneSection.querySelectorAll('.display-4');
                if (stats.length >= 4) {
                    stats[0].textContent = dept.proffesseurs ?? '—';
                    stats[1].textContent = dept.etudiants ?? '—';
                    stats[2].textContent = dept.laboratoires_count ?? '—';
                    stats[3].textContent = dept.enseignements_count ?? '—';
                }
            }
        }
    } catch (e) {
        console.error('Erreur chargement infos département (a-propos):', e);
    }

    // 2) Contenu page : NOTRE HISTOIRE
    try {
        const response = await fetch(`/api/pages?nom=${encodeURIComponent('NOTRE HISTOIRE')}&lang=${language}`);
        if (response.ok) {
            const page = await response.json();

            if (histoireTitle && page.titre) {
                histoireTitle.textContent = page.titre;
            }

            if (histoireContent) {
                const contenu = page.contenu || '';
                histoireContent.style.whiteSpace = 'pre-wrap';
                histoireContent.textContent = contenu;
            }

            if (histoirePhoto && page.photo) {
                const normalized = String(page.photo).startsWith('../') ? String(page.photo).replace(/^\.\.\//, '') : String(page.photo);
                histoirePhoto.setAttribute('src', normalized.startsWith('img/') ? `../${normalized}` : normalized.startsWith('/') ? normalized : `../${normalized}`);
            }
        }
    } catch (e) {
        console.error('Erreur chargement page NOTRE HISTOIRE:', e);
    }
});
