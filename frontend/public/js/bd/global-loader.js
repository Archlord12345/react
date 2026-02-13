/**
 * Global Loader for common site components (Navbar, Footer, General info)
 */
async function loadGlobalInfo() {
    try {
        const response = await fetch('/api/departement');
        if (!response.ok) return;

        const dept = await response.json();
        if (!dept) return;

        const currentPath = decodeURIComponent(window.location.pathname);
        const isSubDir = currentPath.includes('/pages_departement/') ||
            currentPath.includes('/programme/') ||
            currentPath.includes('/recherches/') ||
            currentPath.includes('/corps enseigant/');

        const pathPrefix = isSubDir ? '../' : './';
        const language = (document.documentElement.lang || 'fr').toLowerCase() === 'en' ? 'en' : 'fr';

        const deptName = dept.nom || "Mathématiques";

        // 1. Fully Dynamic Navbar Rendering
        try {
            const navResponse = await fetch('/api/navbar');
            if (navResponse.ok) {
                const navItems = await navResponse.json();
                const navContainer = document.querySelector('.navbar-nav');
                if (navContainer && navItems.length > 0) {
                    navContainer.innerHTML = navItems.map(item => {
                        const hasLinks = item.links && item.links.length > 0;
                        if (!hasLinks) {
                            return `<li class="nav-item"><a class="nav-link" href="${item.url || '#'}">${item.nom}</a></li>`;
                        }

                        const linksHtml = item.links.map(l => {
                            if (l.is_divider) return '<li><hr class="dropdown-divider"></li>';

                            let url = l.url || '#';
                            // 1. External links (http://...) -> keep as is
                            if (url.startsWith('http')) return `<li><a class="dropdown-item" href="${url}">${l.label_fr}</a></li>`;

                            // 2. Absolute internal links (/path/to/...) -> keep as is (browser handles root)
                            if (url.startsWith('/')) return `<li><a class="dropdown-item" href="${url}">${l.label_fr}</a></li>`;

                            // 3. Relative internal links (path/to/...) -> prepend pathPrefix
                            const linkUrl = pathPrefix + url;
                            return `<li><a class="dropdown-item" href="${linkUrl}">${l.label_fr}</a></li>`;
                        }).join('');

                        const categoryUrl = item.url ? (item.url.startsWith('/') || item.url.startsWith('http') ? item.url : pathPrefix + item.url) : '#';

                        return `
                            <li class="nav-item dropdown">
                                <a class="nav-link dropdown-toggle" href="${categoryUrl}" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                    ${item.nom}
                                </a>
                                <ul class="dropdown-menu dropdown-menu-dark">
                                    ${linksHtml}
                                </ul>
                            </li>
                        `;
                    }).join('') + `
                        <li class="nav-item ms-lg-2">
                             <a href="#" class="btn btn-sm btn-outline-dark rounded-pill px-3">EN | FR</a>
                        </li>
                    `;
                }
            }
        } catch (e) { console.error('Navbar load error:', e); }

        // 2. Update Document Title & Navbar Brand
        if (document.title.includes('Département de Mathématique')) {
            document.title = document.title.replace('Département de Mathématique', `Département de ${deptName}`);
        }

        const navbarBrand = document.querySelector('.navbar-brand span');
        if (navbarBrand) {
            navbarBrand.textContent = `Département de ${deptName}`;
        }

        // 3. Update Institution & Contact info in Top Nav
        const topNav = document.getElementById('presentation');
        if (topNav) {
            const instParas = topNav.querySelectorAll('.col-auto p span');
            if (instParas.length >= 2) {
                if (dept.universite) instParas[0].textContent = dept.universite;
                if (dept.faculte) instParas[1].textContent = dept.faculte;
            }

            const emailIcon = topNav.querySelector('i.bxs-envelope');
            const emailSpan = emailIcon ? emailIcon.parentElement.querySelector('span') : null;
            if (emailSpan && dept.email) emailSpan.textContent = dept.email;

            const socialLinks = topNav.querySelectorAll('.social-links a');
            if (socialLinks.length >= 3) {
                if (dept.facebook) socialLinks[0].href = dept.facebook;
                if (dept.twitter) socialLinks[1].href = dept.twitter;
                if (dept.linkedin) socialLinks[2].href = dept.linkedin;
            }
        }

        // 3.5 Update Contact Form Labels (Placeholders & Button)
        try {
            const uiContactResp = await fetch('/api/ui-content?section=contact_form');
            if (uiContactResp.ok) {
                const uiContact = await uiContactResp.json();
                uiContact.forEach(item => {
                    const input = document.getElementById(item.key_name.replace('_placeholder', ''));
                    if (input && item.value_fr) {
                        input.placeholder = item.value_fr;
                    }
                    if (item.key_name === 'submit_btn') {
                        const btn = document.querySelector('.contact-form button[type="submit"]');
                        if (btn) btn.textContent = item.value_fr;
                    }
                    // Handle textarea
                    if (item.key_name === 'message_placeholder') {
                        const msg = document.querySelector('.contact-form textarea');
                        if (msg) msg.placeholder = item.value_fr;
                    }
                });
            }
        } catch (e) { console.error('Contact UI load error:', e); }

        // 4. Update Footer
        const updateFooter = async () => {
            try {
                const footerResp = await fetch('/api/footer');
                if (footerResp.ok) {
                    const fData = await footerResp.json();

                    const footerAbout = document.getElementById('footer-description');
                    if (footerAbout && fData.description_fr) {
                        footerAbout.textContent = fData.description_fr;
                    }

                    const footerContact = document.getElementById('footer-contact-info');
                    if (footerContact && fData.address) {
                        const contactP = footerContact.querySelector('p');
                        if (contactP) {
                            contactP.innerHTML = `
                                ${fData.address.replace(', ', '<br>')}<br><br>
                                <strong>Téléphone:</strong> ${fData.phone || ''}<br>
                                <strong>Email:</strong> ${fData.email || ''}<br>
                            `;
                        }
                    }

                    const footerSocial = document.getElementById('footer-social-links');
                    if (footerSocial) {
                        const links = footerSocial.querySelectorAll('a');
                        if (links.length >= 3) {
                            if (fData.twitter_url) links[0].href = fData.twitter_url;
                            if (fData.facebook_url) links[1].href = fData.facebook_url;
                            if (fData.linkedin_url) links[2].href = fData.linkedin_url;
                        }
                    }

                    // --- Dynamic Footer Links ---
                    const utileList = document.getElementById('footer-category-1-links');
                    const deptList = document.getElementById('footer-category-2-links');

                    if (fData.links && Array.isArray(fData.links)) {
                        const utiles = fData.links.filter(l => l.category === 'liens_utiles');
                        const depts = fData.links.filter(l => l.category === 'departement');

                        if (utileList && utiles.length > 0) {
                            utileList.innerHTML = utiles.map(l => {
                                const url = l.url.startsWith('/') || l.url.startsWith('http') ? l.url : pathPrefix + l.url;
                                return `<li><i class="bx bx-chevron-right"></i> <a href="${url}">${l.label_fr}</a></li>`;
                            }).join('');
                        }

                        if (deptList && depts.length > 0) {
                            deptList.innerHTML = depts.map(l => {
                                const url = l.url.startsWith('/') || l.url.startsWith('http') ? l.url : pathPrefix + l.url;
                                return `<li><i class="bx bx-chevron-right"></i> <a href="${url}">${l.label_fr}</a></li>`;
                            }).join('');
                        }
                    }
                }
            } catch (e) { console.error('Footer load error:', e); }

            const footerCopyright = document.querySelector('.copyright strong span');
            if (footerCopyright) {
                footerCopyright.textContent = fData && fData.copyright ? fData.copyright : `Département de ${deptName}`;
            }
        };

        updateFooter();
        setTimeout(updateFooter, 500);

        // 5. Page-Specific Content (Title, Description, Photo)
        // Detect current page by title (simplified)
        let pageSearchName = "";
        if (document.title.includes('À Propos')) pageSearchName = "NOTRE HISTOIRE";
        else if (document.title.includes('Direction')) pageSearchName = "DIRECTION";
        else if (document.title.includes('Nos Diplômés') || document.title.includes('Nos diplômés')) pageSearchName = "NOS DIPLOMES";
        else if (document.title.includes('Babillard')) pageSearchName = "BABILLARD";
        else if (document.title.includes('Brochure')) pageSearchName = "BROCHURES";
        else if (document.title.includes('Cours et Horaires') || document.title.includes('Axes de Recherche') || document.title.includes('Cours et horaire')) {
            if (window.location.pathname.includes('Cours-et-horaire.html')) pageSearchName = "COURS ET HORAIRES";
            else pageSearchName = "AXES DE RECHERCHE";
        }
        else if (document.title.includes('Programmes de 1er cycle')) pageSearchName = "PROGRAMMES 1ER CYCLE";
        else if (document.title.includes('Programmes de cycle supérieur')) pageSearchName = "PROGRAMMES CYCLE SUPERIEUR";

        if (pageSearchName) {
            try {
                const pageResp = await fetch(`/api/pages?nom=${encodeURIComponent(pageSearchName)}&lang=${language}`);
                if (pageResp.ok) {
                    const pageData = await pageResp.json();

                    // Update main H1 if exists
                    const mainH1 = document.querySelector('h1.display-4');
                    if (mainH1) mainH1.textContent = pageData.titre;

                    // Update main lead paragraph
                    const mainLead = document.querySelector('header p.lead, section p.lead, p#about-content');
                    if (mainLead) {
                        mainLead.style.whiteSpace = 'pre-wrap';
                        mainLead.textContent = pageData.contenu;
                    }

                    // Update main header image if applicable
                    const headerSection = document.querySelector('.page-header, header[style*="background"]');
                    if (headerSection && pageData.photo) {
                        const photoUrl = pageData.photo.startsWith('http') ? pageData.photo : pathPrefix + pageData.photo;
                        headerSection.style.backgroundImage = `linear-gradient(rgba(112, 37, 90, 0.8), rgba(112, 37, 90, 0.8)), url('${photoUrl}')`;
                    }
                }
            } catch (e) { console.error('Page content load error:', e); }
        }

        // 6. GLOBAL TEXT REPLACEMENT (Crucial)
        // Replaces hardcoded "Département de Mathématique" strings in the entire page
        const replaceTextInNode = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                if (node.textContent.includes('Département de Mathématique') || node.textContent.includes('Département de Mathématiques')) {
                    const regex = /Département de Mathématiques?/g;
                    node.textContent = node.textContent.replace(regex, `Département de ${deptName}`);
                }
            } else {
                for (let i = 0; i < node.childNodes.length; i++) {
                    const child = node.childNodes[i];
                    // Skip scripts and styles
                    if (child.nodeName !== 'SCRIPT' && child.nodeName !== 'STYLE') {
                        replaceTextInNode(child);
                    }
                }
            }
        };
        replaceTextInNode(document.body);

        // Final Title Check
        if (document.title.includes('Mathématique')) {
            document.title = document.title.replace(/Département de Mathématiques?/g, `Département de ${deptName}`);
        }


    } catch (error) {
        console.error('Global loader error:', error);
    }
}

document.addEventListener('DOMContentLoaded', loadGlobalInfo);

