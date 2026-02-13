/**
 * Script de chargement dynamique pour la page d'accueil (index.html)
 * Charge :
 * 1. Les informations du Chef de Département
 * 2. Les dernières Actualités
 * 3. Les affichages du Babillard
 */
document.addEventListener('DOMContentLoaded', async () => {
    // --- 0. UI Content Loading (Titles, Labels, Icons) ---
    try {
        const uiResp = await fetch('/api/ui-content');
        if (uiResp.ok) {
            const uiData = await uiResp.json();

            // Map UI data by section and key
            uiData.forEach(item => {
                let targetEl = null;

                if (item.section === 'about' && item.key_name === 'header') {
                    targetEl = document.querySelector('#about .section-header h2');
                } else if (item.section === 'missions' && item.key_name === 'header') {
                    targetEl = document.querySelector('#missions h2');
                } else if (item.section === 'news' && item.key_name === 'header') {
                    targetEl = document.querySelector('#news .section-header h2');
                } else if (item.section === 'news' && item.key_name === 'subtitle') {
                    targetEl = document.querySelector('#news .section-header p');
                } else if (item.section === 'news' && item.key_name === 'recent_title') {
                    targetEl = document.querySelector('#news h3.text-primary');
                } else if (item.section === 'news' && item.key_name === 'all_btn') {
                    targetEl = document.querySelector('#news a.btn-outline-dark');
                } else if (item.section === 'babillard' && item.key_name === 'title') {
                    targetEl = document.querySelectorAll('#news h3.text-primary')[1] || document.querySelector('#news .col-lg-4 h3');
                } else if (item.section === 'babillard' && item.key_name === 'all_link') {
                    targetEl = document.querySelector('#news .col-lg-4 a.btn-link');
                } else if (item.section === 'contact' && item.key_name === 'header') {
                    targetEl = document.querySelector('#contact .section-header h2');
                }

                if (targetEl && item.value_fr) {
                    targetEl.textContent = item.value_fr;
                }

                // Handle Milestones separately
                if (item.section === 'milestone') {
                    let labelIdx = -1;
                    if (item.key_name === 'label_prof') labelIdx = 0;
                    else if (item.key_name === 'label_etud') labelIdx = 1;
                    else if (item.key_name === 'label_thes') labelIdx = 2;
                    else if (item.key_name === 'label_proj') labelIdx = 3;

                    const labels = document.querySelectorAll('#milestone p');
                    if (labelIdx !== -1 && labels[labelIdx]) labels[labelIdx].textContent = item.value_fr;
                }

                // Handle Contact Labels
                if (item.section === 'contact') {
                    const contactInfos = document.querySelectorAll('#contact .info-item h4');
                    let cIdx = -1;
                    if (item.key_name === 'label_address') cIdx = 0;
                    else if (item.key_name === 'label_email') cIdx = 1;
                    else if (item.key_name === 'label_phone') cIdx = 2;
                    else if (item.key_name === 'label_hours') cIdx = 3;

                    if (cIdx !== -1 && contactInfos[cIdx]) contactInfos[cIdx].textContent = item.value_fr;
                }
            });

            // Handle Missions (Complete overwrite to be fully dynamic)
            const missionList = uiData.filter(i => i.section === 'mission_item');
            const missionContainer = document.querySelector('#missions > .container > .row:last-child');
            if (missionContainer && missionList.length > 0) {
                // Fetch department missions descriptions
                const deptResp = await fetch('/api/departement');
                const dept = deptResp.ok ? await deptResp.json() : {};

                missionContainer.innerHTML = missionList.map(m => {
                    let desc = "";
                    if (m.key_name === 'teaching') desc = dept.missions_enseignement;
                    else if (m.key_name === 'research') desc = dept.missions_recherche;
                    else if (m.key_name === 'support') desc = dept.missions_appui_au_developpement;

                    return `
                    <div class="col-md-4">
                        <div class="card h-100 border-0 shadow-sm p-4 text-center">
                            <div class="icon-box mb-3 mx-auto bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style="width: 70px; height: 70px;">
                                <i class='bx ${m.icon} fs-2'></i>
                            </div>
                            <h4>${m.value_fr}</h4>
                            <p class="text-muted">${desc || ''}</p>
                        </div>
                    </div>
                    `;
                }).join('');
            }
        }
    } catch (e) { console.error('UI content load error:', e); }

    // --- 0. Chargement du Hero Slider (Carrousel) ---
    const carouselInner = document.querySelector('#heroCarousel .carousel-inner');
    let articles = [];
    let homePage = null;

    try {
        // 1. Récupérer les articles (News)
        const artResp = await fetch('/api/articles');
        articles = artResp.ok ? await artResp.json() : [];
        console.log(`[Carousel] Total articles fetched: ${articles.length}`);

        // 2. Récupérer la page ACCUEIL (Spécificité demandée)
        const pageResp = await fetch('/api/pages?nom=ACCUEIL&lang=fr');
        homePage = pageResp.ok ? await pageResp.json() : null;
        console.log(`[Carousel] Home page found: ${!!homePage}`);

        if (carouselInner) {
            let heroItemsHtml = '';

            // --- Slide Spécial (Page ACCUEIL) ---
            if (homePage) {
                const imageUrl = homePage.photo ? homePage.photo : 'img/uy1_campus.jpg';
                const bgStyle = `background: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('${imageUrl}') center/cover no-repeat;`;
                heroItemsHtml += `
                    <div class="carousel-item active" data-bs-interval="5000" style="height: 60vh; min-height: 350px;">
                        <div class="d-flex align-items-center justify-content-center h-100 text-center text-white" style="${bgStyle}">
                            <div class="container">
                                <div class="row justify-content-center">
                                    <div class="col-lg-8">
                                        <h1 class="display-3 display-md-4 fw-bold mb-4">${homePage.titre}</h1>
                                        <p class="lead mb-5">${homePage.contenu}</p>
                                        <div class="d-flex justify-content-center gap-3">
                                            <a href="#about" class="btn btn-brand btn-lg">Découvrir</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }

            // --- Slides Articles (Actualités/Événements) ---
            const heroArticles = articles
                .filter(a => a.rubrique === 'Actualité' || a.rubrique === 'Événement')
                .slice(0, 4); // Max 4 news slides since one is reserved for Home Page

            console.log(`[Carousel] News slides to add: ${heroArticles.length}`);

            heroArticles.forEach((article, index) => {
                // If homePage was added, these are not 'active' by default
                const activeClass = (!homePage && index === 0) ? 'active' : '';

                let imageUrl = 'img/uy1_campus.jpg';
                if (article.couverture) {
                    imageUrl = article.couverture;
                } else if (article.images) {
                    try {
                        const imgs = JSON.parse(article.images);
                        if (Array.isArray(imgs) && imgs.length > 0) imageUrl = imgs[0];
                    } catch (_) { }
                }
                const bgStyle = `background: linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('${imageUrl}') center/cover no-repeat;`;

                heroItemsHtml += `
                    <div class="carousel-item ${activeClass}" data-bs-interval="5000" style="height: 60vh; min-height: 350px;">
                        <div class="d-flex align-items-center justify-content-center h-100 text-center text-white" style="${bgStyle}">
                            <div class="container">
                                <div class="row justify-content-center">
                                    <div class="col-lg-8">
                                        <span class="badge bg-primary mb-3">${article.rubrique}</span>
                                        <h1 class="display-3 display-md-4 fw-bold mb-4">${article.titre}</h1>
                                        <p class="lead mb-5">${(article.resume_fr || article.contenu || '').substring(0, 150)}...</p>
                                        <div class="d-flex justify-content-center gap-3">
                                            <a href="pages_departement/Evenement-et-nouvelles.html" class="btn btn-brand btn-lg">Lire la suite</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            if (heroItemsHtml) {
                carouselInner.innerHTML = heroItemsHtml;

                // --- Réinitialisation explicite du Carousel Bootstrap ---
                const carouselEl = document.querySelector('#heroCarousel');
                if (carouselEl && typeof bootstrap !== 'undefined') {
                    // Détruire l'instance précédente si elle existe (propre à BS5)
                    const existingInstance = bootstrap.Carousel.getInstance(carouselEl);
                    if (existingInstance) existingInstance.dispose();

                    // Créer une nouvelle instance et forcer le démarrage
                    const newInstance = new bootstrap.Carousel(carouselEl, {
                        interval: 5000,
                        ride: 'carousel',
                        pause: 'hover'
                    });
                    newInstance.cycle();
                }
            } else {
                // Fallback ultime
                carouselInner.innerHTML = `
                    <div class="carousel-item active" style="height: 60vh; background: #333;">
                        <div class="d-flex align-items-center justify-content-center h-100 text-white">
                            <h1>Bienvenue au Département de Mathématiques</h1>
                        </div>
                    </div>
                `;
            }
        }
    } catch (e) {
        console.error('Erreur chargement Hero:', e);
    }


    // --- 1. Chargement des Informations du Département ---
    const aboutSection = document.querySelector('#about');
    const missionsSection = document.querySelector('#missions');
    const milestoneSection = document.querySelector('#milestone');
    const topNav = document.querySelector('header .top-nav');
    const navbarBrand = document.querySelector('.navbar .navbar-brand');
    const contactSection = document.querySelector('#contact');

    try {
        const response = await fetch('/api/departement');
        if (response.ok) {
            const dept = await response.json();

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

            // Motto / Bienvenue
            if (aboutSection && dept.bienvenue) {
                const welcomeText = aboutSection.querySelector('.col-lg-7');
                if (welcomeText) {
                    // On remplace le texte statique par le texte de la BD (en gérant les retours à la ligne)
                    welcomeText.innerHTML = `
                        <div class="section-header text-start mb-4">
                            <h2>MOT DU CHEF DE DEPARTEMENT</h2>
                        </div>
                        <div class="text-muted" style="white-space: pre-wrap;">${dept.bienvenue}</div>
                    `;
                }

                // Chef Info
                const chefName = aboutSection.querySelector('.chef-info h3');
                const chefImg = aboutSection.querySelector('.chef-card img');
                const slogan = aboutSection.querySelector('.chef-info small');

                if (chefName) chefName.textContent = dept.nom_chef;
                if (chefImg) chefImg.src = dept.photo ? (dept.photo.startsWith('http') ? dept.photo : '../' + dept.photo) : 'img/chef_departement.png';
                if (slogan) slogan.textContent = dept.slogan;
            }

            // Missions
            if (missionsSection) {
                const missionCards = missionsSection.querySelectorAll('.card p');
                if (missionCards.length >= 3) {
                    missionCards[0].textContent = dept.missions_enseignement;
                    missionCards[1].textContent = dept.missions_recherche;
                    missionCards[2].textContent = dept.missions_appui_au_developpement;
                }
            }

            // Milestone (Stats)
            if (milestoneSection) {
                const stats = milestoneSection.querySelectorAll('.display-4');
                if (stats.length >= 4) {
                    stats[0].textContent = dept.proffesseurs || '33';
                    stats[1].textContent = dept.etudiants || '1255';
                    stats[2].textContent = dept.theses || '356';
                    stats[3].textContent = dept.projets || '95';
                }
            }

            // Contact
            if (contactSection) {
                const infoItems = contactSection.querySelectorAll('.info-container .info-item');
                if (infoItems.length >= 4) {
                    const addressP = infoItems[0].querySelector('p');
                    const emailP = infoItems[1].querySelector('p');
                    const phoneP = infoItems[2].querySelector('p');
                    const hoursP = infoItems[3].querySelector('p');

                    if (addressP && dept.addresse) addressP.innerHTML = String(dept.addresse).replace(/\n/g, '<br>');
                    if (emailP && dept.email) emailP.textContent = dept.email;
                    if (phoneP && (dept.phone1 || dept.phone2)) phoneP.textContent = dept.phone2 ? `${dept.phone1} / ${dept.phone2}` : dept.phone1;
                    if (hoursP && dept.horraires) hoursP.textContent = dept.horraires;
                }
            }
        }
    } catch (e) {
        console.error('Erreur chargement infos département:', e);
    }

    // --- 2. Chargement des Actualités et Babillard ---
    // (Note: La logique reste similaire mais utilise les champs adaptés par l'API server.js)
    if (articles.length > 0) {
        // Filtrage : Prendre les 2 dernières Actualités
        const newsItems = articles.filter(a => a.rubrique === 'Actualité').slice(0, 2);
        // Filtrage : Prendre les 3 derniers Babillards
        const babillardItems = articles.filter(a => a.rubrique === 'Babillard').slice(0, 3);

        const newsContainer = document.querySelector('#news .row.gy-4');
        if (newsContainer && newsItems.length > 0) {
            newsContainer.innerHTML = newsItems.map(item => {
                // Image : couverture > images (JSON) > fallback
                let imageUrl = 'img/uy1_campus.jpg';
                if (item.couverture) {
                    imageUrl = item.couverture.startsWith('http') ? item.couverture : item.couverture;
                } else if (item.images) {
                    try {
                        const imgs = JSON.parse(item.images);
                        if (Array.isArray(imgs) && imgs.length > 0) {
                            const first = imgs[0];
                            imageUrl = first.startsWith('http') ? first : first;
                        }
                    } catch (_) { }
                }
                return `
                <div class="col-lg-6 col-md-6 col-12">
                    <div class="news-card h-100">
                        <img src="${imageUrl}" class="news-img img-fluid" alt="News Image" style="height: 200px; object-fit: cover;">
                        <div class="news-body">
                            <span class="news-date"><i class='bx bx-calendar'></i> ${new Date(item.date_publication).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                            <a href="pages_departement/Evenement-et-nouvelles.html" class="news-title">${item.titre}</a>
                            <p class="small text-muted mb-4 text-truncate-2">${item.resume_fr || item.contenu || ''}</p>
                            <a href="pages_departement/Evenement-et-nouvelles.html" class="news-link">Lire la suite <i class='bx bx-right-arrow-alt'></i></a>
                        </div>
                    </div>
                </div>
            `;
            }).join('');
        }

        const babContainer = document.querySelector('.notice-board');
        if (babContainer && babillardItems.length > 0) {
            babContainer.innerHTML = babillardItems.map(item => {
                const date = new Date(item.date_publication);
                const day = date.getDate().toString().padStart(2, '0');
                const month = date.toLocaleDateString('fr-FR', { month: 'short' });

                return `
                    <div class="notice-item">
                        <div class="notice-date-box">
                            <span class="notice-day">${day}</span>
                            <span class="notice-month">${month}</span>
                        </div>
                        <div class="notice-content">
                            <h5>${item.titre}</h5>
                            <p>${item.contenu.substring(0, 60)}...</p>
                            <a href="pages_departement/Babillard.html" class="notice-link">Voir les détails</a>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }
});

