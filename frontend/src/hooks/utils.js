// Fonction utilitaire pour normaliser les URLs de la BD en routes React
export const normalizeUrl = (url) => {
    if (!url) return '/';
    if (url.startsWith('http')) return url;

    // Nettoyer le chemin (enlever le dossier parent et l'extension .html)
    let path = url;

    // Cas spéciaux pour les dossiers
    path = path.replace('pages_departement/', '');
    path = path.replace('programme/', '');
    path = path.replace('recherches/', '');
    path = path.replace('corps enseigant/', '');
    path = path.replace('corps%20enseigant/', '');

    // Enlever l'extension
    path = path.replace('.html', '');

    // S'assurer que ça commence par /
    if (!path.startsWith('/')) path = '/' + path;

    // Mise en minuscule pour correspondre aux routes React
    path = path.toLowerCase();

    // Cas particuliers de nommage et normalisation des tirets
    if (path.includes('nos-diplom')) path = '/nos-diplomes';
    if (path.includes('evenement-et-nouvelle')) path = '/evenements-et-nouvelles';
    if (path.includes('programmes-de-1er-cycle')) path = '/programmes-de-1er-cycle';
    if (path.includes('programmes-de-cycle-superieur')) path = '/programmes-de-cycle-superieur';
    if (path.includes('cours-et-horaire')) path = '/cours-et-horaire';
    if (path.includes('a-propos')) path = '/a-propos';

    return path;
};
// Fonction utilitaire pour normaliser les chemins d'images de la BD
export const normalizeImagePath = (path, fallback = '/img/uy1_campus.jpg') => {
    if (!path || path === 'NULL' || path === 'null') return fallback;
    if (path.startsWith('http')) return path;

    // Si c'est un tableau JSON d'images
    if (path.startsWith('[')) {
        try {
            const parsed = JSON.parse(path);
            if (Array.isArray(parsed) && parsed.length > 0) path = parsed[0];
        } catch (e) { }
    }

    // Nettoyer les préfixes éventuels et s'assurer que ça commence par /
    let cleanPath = path.replace(/^(\.\.\/|\.\/)+/, '');
    if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;

    return cleanPath;
};

// Fonction utilitaire pour formater les dates (DD/MM/YYYY)
export const formatDate = (dateValue) => {
    if (!dateValue || dateValue === 'NULL' || dateValue === 'null') return '';

    try {
        // Gérer le format string "1733785200000.0"
        let timestamp = typeof dateValue === 'string' ? parseFloat(dateValue) : dateValue;

        const date = new Date(timestamp);
        if (isNaN(date.getTime())) return dateValue; // Retourner brut si invalide

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    } catch (e) {
        return dateValue;
    }
};

