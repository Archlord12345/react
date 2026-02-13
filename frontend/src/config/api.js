// Configuration de l'URL de l'API
// - En production : utilise window.APP_CONFIG (fichier config.js modifiable après build)
// - En développement : utilise le proxy Vite (URL relative /api)

const getConfig = () => {
    // Mode développement (npm run dev) - utiliser le proxy Vite
    if (import.meta.env.DEV) {
        return '';  // URL relative pour que /api soit capturé par le proxy
    }

    // Mode production avec config.js
    if (typeof window !== 'undefined' && window.APP_CONFIG) {
        return window.APP_CONFIG.API_BASE_URL;
    }

    // Fallback : URL relative pour la production (car servi par le même backend)
    return '';
};

export const API_BASE_URL = getConfig();

// Helper pour construire les URLs (évite les doubles slashes)
const buildUrl = (path) => {
    const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${cleanPath}`;
};

export const API_ENDPOINTS = {
    articles: buildUrl('/api/articles'),
    articleById: (id) => buildUrl(`/api/articles/${id}`),
    personnels: buildUrl('/api/personnels'),
    personnelById: (id) => buildUrl(`/api/personnels/${id}`),
    departement: buildUrl('/api/departement'),
    navbar: buildUrl('/api/navbar'),
    footer: buildUrl('/api/footer'),
    pages: buildUrl('/api/pages'),
    cours: buildUrl('/api/cours'),
    programmes: buildUrl('/api/programmes'),
    cursus: buildUrl('/api/cursus'),
    theses: buildUrl('/api/theses'),
    memoires: buildUrl('/api/memoires'),
    recherche: {
        axes: buildUrl('/api/recherche/axes'),
        centres: buildUrl('/api/recherche/centres'),
        seminaires: buildUrl('/api/recherche/seminaires'),
        publications: buildUrl('/api/recherche/publications'),
    },
    brochures: buildUrl('/api/brochures'),
    succes: buildUrl('/api/succes'),
    jury: buildUrl('/api/jury'),
    laboratoire: buildUrl('/api/laboratoire'),
    debouches: buildUrl('/api/debouches'),
    uiContent: buildUrl('/api/ui-content'),
    contact: buildUrl('/api/contact'),
};
