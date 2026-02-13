const express = require('express');
const https = require('https');
const { execSync } = require('child_process');
const sqlite3 = require('sqlite3');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// ==================== INITIALISATION AUTO AU DÉMARRAGE ====================

const rootDir = __dirname;
const certsDir = path.join(rootDir, 'certs');
const envPath = path.join(rootDir, '.env');

// 1. Créer le fichier .env par défaut s'il n'existe pas
if (!fs.existsSync(envPath)) {
    console.log('📝 Création du fichier .env avec les valeurs par défaut...');
    const defaultEnv = `# Configuration du serveur - Généré automatiquement

# URL du frontend (pour CORS) - Modifier avec votre domaine en production
FRONTEND_URL=https://mathematique.univ-yaounde1.com

# HTTPS - Mettre à true pour activer SSL auto-signé
USE_HTTPS=false

# Certificats SSL (auto-générés si inexistant)
SSL_KEY_PATH=./certs/key.pem
SSL_CERT_PATH=./certs/cert.pem


# Port du serveur
PORT=3000
`;
    fs.writeFileSync(envPath, defaultEnv);
    console.log('✅ Fichier .env créé');
}

// 2. Charger les variables d'environnement
require('dotenv').config({ path: path.join(__dirname, '.env') });

// 3. Créer le dossier certs s'il n'existe pas
if (!fs.existsSync(certsDir)) {
    fs.mkdirSync(certsDir, { recursive: true });
    console.log('✅ Dossier certs créé');
}

// 4. Générer les certificats SSL si HTTPS est activé et qu'ils n'existent pas
const USE_HTTPS = process.env.USE_HTTPS === 'true';
const SSL_KEY_PATH = process.env.SSL_KEY_PATH || path.join(certsDir, 'key.pem');
const SSL_CERT_PATH = process.env.SSL_CERT_PATH || path.join(certsDir, 'cert.pem');

// Génération automatique des certificats désactivée
/*
if (USE_HTTPS && (!fs.existsSync(SSL_KEY_PATH) || !fs.existsSync(SSL_CERT_PATH))) {
    console.log('🔐 Certificats SSL manquants, génération auto...');
    try {
        execSync(
            `openssl req -x509 -newkey rsa:4096 -keyout "${SSL_KEY_PATH}" -out "${SSL_CERT_PATH}" -days 365 -nodes -subj "/C=CM/ST=Centre/L=Yaounde/O=Departement/CN=localhost"`,
            { stdio: 'ignore' }
        );
        console.log('✅ Certificats SSL générés');
    } catch (err) {
        console.error('❌ Impossible de générer les certificats SSL:', err.message);
        console.log('💡 Le serveur démarrera en HTTP (non sécurisé)');
        process.env.USE_HTTPS = 'false';
    }
}
*/

// ==================== FIN INITIALISATION ====================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Use environment variable or default to a local 'uploads' directory for standalone mode
        // If frontend path exists, use it (for dev compatibility), else use local 'uploads'
        let uploadDir = process.env.UPLOAD_DIR;
        if (!uploadDir) {
            const frontendDir = path.join(__dirname, '../frontend/public/img');
            if (fs.existsSync(path.join(__dirname, '../frontend'))) {
                uploadDir = frontendDir;
            } else {
                uploadDir = path.join(__dirname, 'uploads');
            }
        }

        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'upload-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

const app = express();
const PORT = process.env.PORT || 3000;

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';



// Middleware
const allowedOrigins = (process.env.FRONTEND_URL || '*').split(',').map(url => url.trim());
const corsOptions = {
    origin: (origin, callback) => {
        // Allow all origins (including mobile apps, curl, etc.)
        callback(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
    });
    next();
});

// Admin authentication middleware
const authenticateAdmin = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token manquant.' });
    }

    const token = authHeader.substring(7);
    if (!token) {
        return res.status(401).json({ error: 'Token invalide.' });
    }

    req.adminToken = token;
    next();
};

// Admin authentication
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: 'Identifiants requis.' });
        }

        // Chercher l'admin dans la base de données
        const admin = await queryGet('SELECT * FROM admins WHERE username = ?', [username]);

        if (!admin || admin.password !== password) {
            // Fallback pour l'admin par défaut
            if (username === ADMIN_USER && password === ADMIN_PASSWORD) {
                const token = Buffer.from(`${username}:${Date.now()}`).toString('base64');
                return res.json({ token, message: 'Connexion réussie.' });
            }
            return res.status(401).json({ error: 'Identifiants invalides.' });
        }

        const token = Buffer.from(`${username}:${Date.now()}`).toString('base64');
        return res.json({ token, message: 'Connexion réussie.' });
    } catch (err) {
        console.error('Erreur login admin:', err);
        return res.status(500).json({ error: 'Erreur serveur.' });
    }
});

// Admin accounts management endpoints
// GET /api/admin/comptes - Liste tous les comptes admin
app.get('/api/admin/comptes', authenticateAdmin, async (req, res) => {
    try {
        const rows = await queryAll('SELECT id, username, created_at FROM admins ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        console.error('Erreur récupération comptes:', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/admin/comptes - Créer un nouveau compte admin
app.post('/api/admin/comptes', authenticateAdmin, async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Nom d\'utilisateur et mot de passe requis.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
        }

        // Vérifier si l'utilisateur existe déjà
        const existing = await queryGet('SELECT id FROM admins WHERE username = ?', [username]);
        if (existing) {
            return res.status(400).json({ error: 'Ce nom d\'utilisateur existe déjà.' });
        }

        const result = await queryRun(
            'INSERT INTO admins (username, password, created_at) VALUES (?, ?, ?)',
            [username, password, new Date().toISOString()]
        );

        res.status(201).json({ id: result.id, message: 'Compte créé avec succès.' });
    } catch (err) {
        console.error('Erreur création compte:', err);
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/admin/comptes/:id - Modifier le mot de passe d'un compte admin
app.put('/api/admin/comptes/:id', authenticateAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ error: 'Nouveau mot de passe requis.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
        }

        const result = await queryRun(
            'UPDATE admins SET password = ? WHERE id = ?',
            [password, id]
        );

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Compte non trouvé.' });
        }

        res.json({ message: 'Mot de passe mis à jour avec succès.' });
    } catch (err) {
        console.error('Erreur mise à jour compte:', err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/admin/comptes/:id - Supprimer un compte admin
app.delete('/api/admin/comptes/:id', authenticateAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Empêcher la suppression du dernier compte
        const count = await queryGet('SELECT COUNT(*) as total FROM admins');
        if (count.total <= 1) {
            return res.status(400).json({ error: 'Impossible de supprimer le dernier compte admin.' });
        }

        const result = await queryRun('DELETE FROM admins WHERE id = ?', [id]);

        if (result.changes === 0) {
            return res.status(404).json({ error: 'Compte non trouvé.' });
        }

        res.json({ message: 'Compte supprimé avec succès.' });
    } catch (err) {
        console.error('Erreur suppression compte:', err);
        res.status(500).json({ error: err.message });
    }
});

// Initialize admins table if not exists
const initAdminsTable = async () => {
    try {
        await queryRun(`
            CREATE TABLE IF NOT EXISTS admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                created_at TEXT
            )
        `);

        // Vérifier s'il y a déjà des admins
        const count = await queryGet('SELECT COUNT(*) as total FROM admins');
        if (count.total === 0) {
            // Créer l'admin par défaut
            await queryRun(
                'INSERT INTO admins (username, password, created_at) VALUES (?, ?, ?)',
                [ADMIN_USER, ADMIN_PASSWORD, new Date().toISOString()]
            );
            console.log('✅ Admin par défaut créé:', ADMIN_USER);
        }
    } catch (err) {
        console.error('Erreur initialisation table admins:', err);
    }
};

// Initialize table on startup
// Note: initAdminsTable() sera appelé après la définition des fonctions query

// Endpoint pour le formulaire de contact
app.post('/api/contact', (req, res) => {

    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
        }

        console.log(`[CONTACT] Nouveau message de ${name} (${email}): ${subject} - ${message}`);
        res.json({ success: true, message: 'Votre message a été envoyé avec succès !' });
    } catch (err) {
        console.error('Erreur contact:', err);
        res.status(500).json({ error: 'Une erreur est survenue lors de l\'envoi du message.' });
    }
});

// Dossier racine du projet React (pour servir l'index.html et les assets)
const FRONTEND_DIR = path.join(__dirname, '../frontend');
const DIST_DIR = path.join(FRONTEND_DIR, 'dist');
const LEGACY_DIR = path.join(FRONTEND_DIR, 'public');

// 1. Définir le chemin du dossier dist (le build de React)
// const distPath = path.join(__dirname, '../frontend/dist'); // Already defined as DIST_DIR

// 2. Servir les fichiers statiques (images, css, js)
// Serve static files from React build (dist) if exists
// 2. Servir les fichiers statiques (images, css, js)
// Déplacement du middleware static APRÈS les routes API pour éviter les conflits
// (Voir en bas du fichier avant le catch-all)

if (fs.existsSync(LEGACY_DIR)) {
    app.use('/img', express.static(path.join(LEGACY_DIR, 'img')));
}

// Serve configured upload directory if it's local (for standalone mode)
const localUploads = path.join(__dirname, 'uploads');
if (fs.existsSync(localUploads)) {
    app.use('/img', express.static(localUploads));
}

// 4. Important : Pour toutes les autres routes, renvoyer index.html (pour React Router)
// This should be placed AFTER API routes, so I will move it to the end of the file or ensure it doesn't conflict.
// However, the user instruction said "You must say to Express to serve the dist folder... Add these lines... (after your middlewares but before your API routes)".
// BUT, the catch-all route `app.get('*', ...)` MUST be after API routes, otherwise it will intercept API calls if not careful.
// The user's code snippet has a check `if (!req.path.startsWith('/api'))`, so it can be placed before API routes IF it uses `app.get('*')`.
// Let's stick to the user's plan but place the catch-all CAREFULLY.
// Actually, usually the catch-all is at the very end. The user said:
// "(après tes middlewares mais avant tes routes d'API)"
// And then gave code that includes:
// // 3. Tes routes d'API existantes doivent rester ici
// // app.use('/api', ...);
// // 4. Important : Pour toutes les autres routes...
// So the user implies putting the static serving BEFORE API, and the catch-all AFTER API.

// I will insert the static serving here (where I am replacing), and I will add the catch-all route at the END of the file.


// Database Configuration (SQLite)
const sqlitePath = path.join(__dirname, 'cms.sqlite');
const db = new sqlite3.Database(sqlitePath);

const queryAll = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });

const queryGet = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) return reject(err);
            resolve(row);
        });
    });

const queryRun = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) return reject(err);
            resolve({ id: this.lastID, changes: this.changes });
        });
    });

// Initialize admins table on startup (après la définition des fonctions query)
initAdminsTable();

// API Routes
app.get('/api/articles', async (req, res) => {
    try {
        const rows = await queryAll(`
            SELECT id, titre_fr as titre, resume_fr as contenu, couverture, images, date_creation as date_publication, 
            COALESCE(NULLIF(mot_clé, ''), 'Divers') as categorie, CASE WHEN babillard = 1 THEN 'Babillard' WHEN evenement = 1 THEN 'Événement' ELSE 'Actualité' END as rubrique
            FROM articles ORDER BY date_creation DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});



// Endpoint pour récupérer les détails d'un article spécifique
app.get('/api/articles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const row = await queryGet(`
            SELECT id, titre_fr, titre_en, resume_fr, resume_en, 
                   couverture, images, date_creation as date_publication, 
                   date_modif, mot_clé as categorie,
                   CASE WHEN babillard = 1 THEN 'Babillard'
                        WHEN evenement = 1 THEN 'Événement'
                        ELSE 'Actualité' END as rubrique
            FROM articles WHERE id = ?
        `, [id]);

        if (!row) return res.status(404).json({ error: 'Article non trouvé' });
        res.json(row);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/personnels', async (req, res) => {
    try {
        const rows = await queryAll(`SELECT id, nom, grade, email, telephone, photo, adresse FROM enseignants`);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/departement', async (req, res) => {
    try {
        const row = await queryGet("SELECT * FROM departement LIMIT 1");
        res.json(row || {});
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/departement', upload.single('photo'), async (req, res) => {
    try {
        const {
            nom_chef, email, slogan, bienvenue,
            missions_enseignement, missions_recherche, missions_appui_au_developpement,
            proffesseurs, etudiants, theses, projets,
            phone1, phone2, addresse, horraires, couverture
        } = req.body;

        const photo = req.file ? `/img/${req.file.filename}` : req.body.photo;

        // Vérifier si un enregistrement existe
        const existing = await queryGet("SELECT id FROM departement LIMIT 1");

        if (existing) {
            await queryRun(
                `UPDATE departement SET 
                    nom_chef = ?, photo = ?, email = ?, slogan = ?, bienvenue = ?,
                    missions_enseignement = ?, missions_recherche = ?, missions_appui_au_developpement = ?,
                    proffesseurs = ?, etudiants = ?, theses = ?, projets = ?,
                    phone1 = ?, phone2 = ?, addresse = ?, horraires = ?, couverture = ?
                WHERE id = ?`,
                [nom_chef, photo, email, slogan, bienvenue,
                    missions_enseignement, missions_recherche, missions_appui_au_developpement,
                    proffesseurs, etudiants, theses, projets,
                    phone1, phone2, addresse, horraires, couverture, existing.id]
            );
            res.json({ message: 'Département mis à jour' });
        } else {
            await queryRun(
                `INSERT INTO departement (nom_chef, photo, email, slogan, bienvenue,
                    missions_enseignement, missions_recherche, missions_appui_au_developpement,
                    proffesseurs, etudiants, theses, projets,
                    phone1, phone2, addresse, horraires, couverture)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [nom_chef, photo, email, slogan, bienvenue,
                    missions_enseignement, missions_recherche, missions_appui_au_developpement,
                    proffesseurs, etudiants, theses, projets,
                    phone1, phone2, addresse, horraires, couverture]
            );
            res.status(201).json({ message: 'Département créé' });
        }
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/footer', async (req, res) => {
    try {
        const footer = await queryGet('SELECT * FROM footer ORDER BY id DESC LIMIT 1');
        if (!footer) return res.json({});
        const links = await queryAll('SELECT * FROM footer_links WHERE id_footer = ?', [footer.id]);
        res.json({ ...footer, links });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/navbar', async (req, res) => {
    try {
        const categories = await queryAll('SELECT * FROM navbar ORDER BY id');
        const links = await queryAll('SELECT * FROM navbar_links ORDER BY id_navbar, ordre');
        const excludedRoutes = ['enseignants-vacataires', 'sujets-par-mots-cles'];
        const shouldExcludeLink = (link) => {
            const url = (link.url || link.path || '').toLowerCase();
            const label = (
                link.label_fr ||
                link.label_en ||
                link.nom ||
                link.titre_fr ||
                ''
            ).toLowerCase();
            const matchesExcludedUrl = excludedRoutes.some(route => url.includes(route));
            const matchesVacataire = label.includes('vacataire');
            const matchesSujetMots = label.includes('sujet') && (label.includes('mot') || label.includes('clé'));
            return matchesExcludedUrl || matchesVacataire || matchesSujetMots;
        };

        const filteredLinks = links.filter(link => !shouldExcludeLink(link));

        res.json(
            categories.map(cat => ({
                ...cat,
                links: filteredLinks.filter(l => l.id_navbar === cat.id)
            }))
        );
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/pages', async (req, res) => {
    try {
        const { nom, lang } = req.query;
        console.log(`[DEBUG] Requesting page: ${nom}`);
        const rows = await queryAll(`
            SELECT 
                nom_page as nom,
                CASE WHEN LOWER(nom_page) = 'accueil' THEN 'Département de Mathématiques' ELSE nom_page END as titre,
                description_page as contenu,
                NULL as photo
            FROM pages WHERE LOWER(nom_page) = LOWER(?)`, [nom]);
        res.json(rows[0] || {});
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/recherche/axes', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM axes_recherche');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/recherche/centres', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM centres_instituts');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/recherche/seminaires', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM seminaires_colloques ORDER BY date_evenement DESC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/recherche/publications', async (req, res) => {
    try {
        const rows = await queryAll(`
            SELECT id, titre, auteur as auteurs, annee, journal as revue, lien, id_departement
            FROM publications ORDER BY annee DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/theses', async (req, res) => {
    try {
        const rows = await queryAll(`
            SELECT t.*, e.nom as directeur_nom 
            FROM theses t 
            LEFT JOIN enseignants e ON t.id_enseignant = e.id 
            ORDER BY annee_soutenance DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/memoires', async (req, res) => {
    try {
        const rows = await queryAll(`
            SELECT m.*, e.nom as directeur_nom 
            FROM memoires m 
            LEFT JOIN enseignants e ON m.id_enseignant = e.id 
            ORDER BY annee_soutenance DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/laboratoire', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM laboratoire');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/laboratoire', async (req, res) => {
    try {
        const { libelle, SIGLE, coordinateur, email_coordinateur } = req.body;
        const result = await queryRun(
            'INSERT INTO laboratoire (libelle, SIGLE, coordinateur, email_coordinateur) VALUES (?, ?, ?, ?)',
            [libelle, SIGLE, coordinateur, email_coordinateur]
        );
        res.status(201).json({ id: result.id, message: 'Laboratoire créé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/laboratoire/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { libelle, SIGLE, coordinateur, email_coordinateur } = req.body;
        const result = await queryRun(
            'UPDATE laboratoire SET libelle = ?, SIGLE = ?, coordinateur = ?, email_coordinateur = ? WHERE id = ?',
            [libelle, SIGLE, coordinateur, email_coordinateur, id]
        );
        if (result.changes === 0) return res.status(404).json({ error: 'Laboratoire non trouvé' });
        res.json({ message: 'Laboratoire mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/laboratoire/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await queryRun('DELETE FROM laboratoire WHERE id = ?', [id]);
        if (result.changes === 0) return res.status(404).json({ error: 'Laboratoire non trouvé' });
        res.json({ message: 'Laboratoire supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/cours', async (req, res) => {
    try {
        const rows = await queryAll(`SELECT c.*, e.nom as enseignant_nom FROM cours c LEFT JOIN enseignants e ON c.id_ens = e.id`);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/debouches', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM debouches');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Debouches Management (Admin)
app.post('/api/debouches', async (req, res) => {
    try {
        const { diplome_requis, intitule } = req.body;
        const result = await queryRun(
            'INSERT INTO debouches (diplome_requis, intitule) VALUES (?, ?)',
            [diplome_requis, intitule]
        );
        res.status(201).json({ id: result.id, message: 'Débouché créé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/debouches/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { diplome_requis, intitule } = req.body;
        const result = await queryRun(
            'UPDATE debouches SET diplome_requis = ?, intitule = ? WHERE id = ?',
            [diplome_requis, intitule, id]
        );
        if (result.changes === 0) return res.status(404).json({ error: 'Débouché non trouvé' });
        res.json({ message: 'Débouché mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/debouches/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await queryRun('DELETE FROM debouches WHERE id = ?', [id]);
        if (result.changes === 0) return res.status(404).json({ error: 'Débouché non trouvé' });
        res.json({ message: 'Débouché supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/programmes', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM programmes ORDER BY id');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/cursus', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM cursus_overview ORDER BY id');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/ui-content', async (req, res) => {
    try {
        const { section } = req.query;
        let query = 'SELECT * FROM ui_content';
        let params = [];
        if (section) { query += ' WHERE section = ?'; params.push(section); }
        const rows = await queryAll(query, params);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Endpoint pour les succès (page NosDiplomes)
app.get('/api/succes', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM succes');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Endpoint pour les brochures (page Brochure)
app.get('/api/brochures', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM brochures');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Endpoint pour les jurys (page Direction)
app.get('/api/jury', async (req, res) => {
    try {
        const rows = await queryAll('SELECT * FROM jury');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/jury', async (req, res) => {
    try {
        const { libelle, president, vice_president, rapporteur } = req.body;
        const result = await queryRun(
            'INSERT INTO jury (libelle, president, vice_president, rapporteur) VALUES (?, ?, ?, ?)',
            [libelle, president, vice_president, rapporteur]
        );
        res.status(201).json({ id: result.id, message: 'Jury créé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/jury/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { libelle, president, vice_president, rapporteur } = req.body;
        const result = await queryRun(
            'UPDATE jury SET libelle = ?, president = ?, vice_president = ?, rapporteur = ? WHERE id = ?',
            [libelle, president, vice_president, rapporteur, id]
        );
        if (result.changes === 0) return res.status(404).json({ error: 'Jury non trouvé' });
        res.json({ message: 'Jury mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/jury/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await queryRun('DELETE FROM jury WHERE id = ?', [id]);
        if (result.changes === 0) return res.status(404).json({ error: 'Jury non trouvé' });
        res.json({ message: 'Jury supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Détail d’un personnel (page ProfilPersonnel)
app.get('/api/personnels/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const row = await queryGet('SELECT * FROM enseignants WHERE id = ?', [id]);
        if (!row) return res.status(404).json({ error: 'Personnel not found' });

        const cours = await queryAll(
            'SELECT code, intitule, niveau, horaires, salle, jours FROM cours WHERE id_ens = ?',
            [id]
        );
        const enseignements = await queryAll(
            'SELECT libelle FROM enseignement WHERE id_enseignant = ?',
            [id]
        );
        const theses = await queryAll(
            'SELECT titre, nom_etudiant, annee_soutenance FROM theses WHERE id_enseignant = ?',
            [id]
        );
        const memoires = await queryAll(
            'SELECT titre, nom_etudiant, annee_soutenance FROM memoires WHERE id_enseignant = ?',
            [id]
        );

        const ues = cours.length > 0
            ? cours.map((c) => ({
                code: c.code,
                intitule: c.intitule,
                niveau: c.niveau,
                horaires: c.horaires,
                salle: c.salle,
                jours: c.jours
            }))
            : enseignements.map((e) => ({ intitule: e.libelle }));

        const thesesList = theses.map((t) => ({
            type: 'Thèse',
            titre: t.titre,
            auteur: t.nom_etudiant,
            annee: t.annee_soutenance
        }));
        const memoiresList = memoires.map((m) => ({
            type: 'Mémoire',
            titre: m.titre,
            auteur: m.nom_etudiant,
            annee: m.annee_soutenance
        }));

        res.json({
            ...row,
            ues,
            theses: [...thesesList, ...memoiresList]
        });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Article Management (Admin)
app.post('/api/articles', upload.single('couverture'), async (req, res) => {
    try {
        const { titre_fr, titre_en, resume_fr, resume_en, rubriques, categorie } = req.body;
        const couverture = req.file ? `img/${req.file.filename}` : 'img/uy1_campus.jpg';

        const isBabillard = rubriques === 'Babillard' ? 1 : 0;
        const isEvenement = rubriques === 'Événement' ? 1 : 0;
        const isActualite = rubriques === 'Actualité' ? 1 : 0;

        const result = await queryRun(`
            INSERT INTO articles (
                titre_fr, titre_en, resume_fr, resume_en, couverture, images, 
                date_creation, date_modif, id_uti, id_depart, id_categories, 
                slide, evenement, actualité, babillard, mot_clé, id_departement
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            titre_fr, titre_en, resume_fr, resume_en, couverture, JSON.stringify([couverture]),
            Date.now(), Date.now(), 1, 2, 1,
            0, isEvenement, isActualite, isBabillard, categorie, 2
        ]);

        res.status(201).json({ id: result.id, message: 'Article créé avec succès' });
    } catch (err) {
        console.error('Error creating article:', err);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/articles/:id', upload.single('couverture'), async (req, res) => {
    try {
        const { id } = req.params;
        const { titre_fr, titre_en, resume_fr, resume_en, rubriques, categorie } = req.body;

        let updateSql = `
            UPDATE articles SET 
            titre_fr = ?, titre_en = ?, resume_fr = ?, resume_en = ?, 
            evenement = ?, actualité = ?, babillard = ?, mot_clé = ?, date_modif = ?
        `;
        let params = [
            titre_fr, titre_en, resume_fr, resume_en,
            rubriques === 'Événement' ? 1 : 0,
            rubriques === 'Actualité' ? 1 : 0,
            rubriques === 'Babillard' ? 1 : 0,
            categorie, Date.now()
        ];

        if (req.file) {
            const couverture = `img/${req.file.filename}`;
            updateSql += `, couverture = ?, images = ?`;
            params.push(couverture, JSON.stringify([couverture]));
        }

        updateSql += ` WHERE id = ?`;
        params.push(id);

        const result = await queryRun(updateSql, params);
        if (result.changes === 0) return res.status(404).json({ error: 'Article non trouvé' });

        res.json({ message: 'Article mis à jour avec succès' });
    } catch (err) {
        console.error('Error updating article:', err);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/articles/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await queryRun('DELETE FROM articles WHERE id = ?', [id]);
        if (result.changes === 0) return res.status(404).json({ error: 'Article non trouvé' });
        res.json({ message: 'Article supprimé avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Personnel Management (Admin)
app.post('/api/personnels', upload.single('photo'), async (req, res) => {
    try {
        const { nom, grade, email, telephone, adresse } = req.body;
        const photo = req.file ? `img/${req.file.filename}` : 'img/photos/default.png';

        const result = await queryRun(`
            INSERT INTO enseignants (nom, grade, email, telephone, adresse, photo)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [nom, grade, email, telephone, adresse, photo]);

        res.status(201).json({ id: result.id, message: 'Personnel ajouté avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/personnels/:id', upload.single('photo'), async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, grade, email, telephone, adresse } = req.body;

        let updateSql = `UPDATE enseignants SET nom = ?, grade = ?, email = ?, telephone = ?, adresse = ?`;
        let params = [nom, grade, email, telephone, adresse];

        if (req.file) {
            const photo = `img/${req.file.filename}`;
            updateSql += `, photo = ?`;
            params.push(photo);
        }

        updateSql += ` WHERE id = ?`;
        params.push(id);

        const result = await queryRun(updateSql, params);
        if (result.changes === 0) return res.status(404).json({ error: 'Personnel non trouvé' });

        res.json({ message: 'Personnel mis à jour avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/personnels/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await queryRun('DELETE FROM enseignants WHERE id = ?', [id]);
        if (result.changes === 0) return res.status(404).json({ error: 'Personnel non trouvé' });
        res.json({ message: 'Personnel supprimé avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Research Management (Admin)
// Axes de recherche
app.post('/api/recherche/axes', upload.single('photo'), async (req, res) => {
    try {
        const { titre_fr, titre_en, description_fr, description_en } = req.body;
        const photo = req.file ? `img/${req.file.filename}` : 'img/axes_recherche/default.png';
        const result = await queryRun(`
            INSERT INTO axes_recherche (titre_fr, titre_en, description_fr, description_en, photo, id_departement)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [titre_fr, titre_en, description_fr, description_en, photo, 2]);
        res.status(201).json({ id: result.id, message: 'Axe créé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/recherche/axes/:id', upload.single('photo'), async (req, res) => {
    try {
        const { id } = req.params;
        const { titre_fr, titre_en, description_fr, description_en } = req.body;
        let sql = `UPDATE axes_recherche SET titre_fr = ?, titre_en = ?, description_fr = ?, description_en = ?`;
        let params = [titre_fr, titre_en, description_fr, description_en];
        if (req.file) { sql += `, photo = ?`; params.push(`img/${req.file.filename}`); }
        sql += ` WHERE id = ?`; params.push(id);
        await queryRun(sql, params);
        res.json({ message: 'Axe mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/recherche/axes/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await queryRun('DELETE FROM axes_recherche WHERE id = ?', [id]);
        res.json({ message: 'Axe supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Centres et Instituts
app.post('/api/recherche/centres', upload.single('logo'), async (req, res) => {
    try {
        const { nom, description, lien } = req.body;
        const logo = req.file ? `img/${req.file.filename}` : 'img/default_centre.png';
        await queryRun(`INSERT INTO centres_instituts (nom, description, lien, logo, id_departement) VALUES (?, ?, ?, ?, ?)`,
            [nom, description, lien, logo, 2]);
        res.status(201).json({ message: 'Centre créé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/recherche/centres/:id', upload.single('logo'), async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, description, lien } = req.body;
        let sql = `UPDATE centres_instituts SET nom = ?, description = ?, lien = ?`;
        let params = [nom, description, lien];
        if (req.file) { sql += `, logo = ?`; params.push(`img/${req.file.filename}`); }
        sql += ` WHERE id = ?`; params.push(id);
        await queryRun(sql, params);
        res.json({ message: 'Centre mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/recherche/centres/:id', async (req, res) => {
    try {
        await queryRun('DELETE FROM centres_instituts WHERE id = ?', [req.params.id]);
        res.json({ message: 'Centre supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Séminaires
app.post('/api/recherche/seminaires', upload.single('image'), async (req, res) => {
    try {
        const { titre, date_evenement, lieu, description } = req.body;
        const image = req.file ? `img/${req.file.filename}` : null;
        await queryRun(`INSERT INTO seminaires_colloques (titre, date_evenement, lieu, description, image, id_departement) VALUES (?, ?, ?, ?, ?, ?)`,
            [titre, date_evenement, lieu, description, image, 2]);
        res.status(201).json({ message: 'Séminaire créé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/recherche/seminaires/:id', upload.single('image'), async (req, res) => {
    try {
        const { id } = req.params;
        const { titre, date_evenement, lieu, description } = req.body;
        let sql = `UPDATE seminaires_colloques SET titre = ?, date_evenement = ?, lieu = ?, description = ?`;
        let params = [titre, date_evenement, lieu, description];
        if (req.file) { sql += `, image = ?`; params.push(`img/${req.file.filename}`); }
        sql += ` WHERE id = ?`; params.push(id);
        await queryRun(sql, params);
        res.json({ message: 'Séminaire mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/recherche/seminaires/:id', async (req, res) => {
    try {
        await queryRun('DELETE FROM seminaires_colloques WHERE id = ?', [req.params.id]);
        res.json({ message: 'Séminaire supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Publications
app.post('/api/recherche/publications', async (req, res) => {
    try {
        const { titre, auteur, annee, journal, lien } = req.body;
        await queryRun(`INSERT INTO publications (titre, auteur, annee, journal, lien, id_departement) VALUES (?, ?, ?, ?, ?, ?)`,
            [titre, auteur, annee, journal, lien, 2]);
        res.status(201).json({ message: 'Publication ajoutée' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/recherche/publications/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { titre, auteur, annee, journal, lien } = req.body;
        await queryRun(`UPDATE publications SET titre = ?, auteur = ?, annee = ?, journal = ?, lien = ? WHERE id = ?`,
            [titre, auteur, annee, journal, lien, id]);
        res.json({ message: 'Publication mise à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/recherche/publications/:id', async (req, res) => {
    try {
        await queryRun('DELETE FROM publications WHERE id = ?', [req.params.id]);
        res.json({ message: 'Publication supprimée' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Studies Management (Admin)
// Cours
app.post('/api/cours', async (req, res) => {
    try {
        const { code, intitule, id_ens, horaires, salle, niveau, jours } = req.body;
        await queryRun(`INSERT INTO cours (code, intitule, id_ens, horaires, salle, niveau, jours, id_departement) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [code, intitule, id_ens, horaires, salle, niveau, jours, 2]);
        res.status(201).json({ message: 'Cours ajouté' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/cours/:code', async (req, res) => {
    try {
        const { code } = req.params;
        const { intitule, id_ens, horaires, salle, niveau, jours } = req.body;
        await queryRun(`UPDATE cours SET intitule = ?, id_ens = ?, horaires = ?, salle = ?, niveau = ?, jours = ? WHERE code = ?`,
            [intitule, id_ens, horaires, salle, niveau, jours, code]);
        res.json({ message: 'Cours mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/cours/:code', async (req, res) => {
    try {
        await queryRun('DELETE FROM cours WHERE code = ?', [req.params.code]);
        res.json({ message: 'Cours supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Programmes
app.post('/api/programmes', async (req, res) => {
    try {
        const { cycle, diplome, description } = req.body;
        await queryRun(`INSERT INTO programmes (cycle, diplome, description, id_departement) VALUES (?, ?, ?, ?)`,
            [cycle, diplome, description, 2]);
        res.status(201).json({ message: 'Programme ajouté' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/programmes/:id', async (req, res) => {
    try {
        const { cycle, diplome, description } = req.body;
        await queryRun(`UPDATE programmes SET cycle = ?, diplome = ?, description = ? WHERE id = ?`,
            [cycle, diplome, description, req.params.id]);
        res.json({ message: 'Programme mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/programmes/:id', async (req, res) => {
    try {
        await queryRun('DELETE FROM programmes WHERE id = ?', [req.params.id]);
        res.json({ message: 'Programme supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Thèses
app.post('/api/theses', async (req, res) => {
    try {
        const { titre, nom_etudiant, annee_soutenance, id_enseignant } = req.body;
        await queryRun(`INSERT INTO theses (titre, nom_etudiant, annee_soutenance, id_enseignant) VALUES (?, ?, ?, ?)`,
            [titre, nom_etudiant, annee_soutenance, id_enseignant]);
        res.status(201).json({ message: 'Thèse ajoutée' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/theses/:id', async (req, res) => {
    try {
        const { titre, nom_etudiant, annee_soutenance, id_enseignant } = req.body;
        await queryRun(`UPDATE theses SET titre = ?, nom_etudiant = ?, annee_soutenance = ?, id_enseignant = ? WHERE id = ?`,
            [titre, nom_etudiant, annee_soutenance, id_enseignant, req.params.id]);
        res.json({ message: 'Thèse mise à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/theses/:id', async (req, res) => {
    try {
        await queryRun('DELETE FROM theses WHERE id = ?', [req.params.id]);
        res.json({ message: 'Thèse supprimée' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Mémoires
app.post('/api/memoires', async (req, res) => {
    try {
        const { titre, nom_etudiant, annee_soutenance, id_enseignant } = req.body;
        await queryRun(`INSERT INTO memoires (titre, nom_etudiant, annee_soutenance, id_enseignant) VALUES (?, ?, ?, ?)`,
            [titre, nom_etudiant, annee_soutenance, id_enseignant]);
        res.status(201).json({ message: 'Mémoire ajouté' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/memoires/:id', async (req, res) => {
    try {
        const { titre, nom_etudiant, annee_soutenance, id_enseignant } = req.body;
        await queryRun(`UPDATE memoires SET titre = ?, nom_etudiant = ?, annee_soutenance = ?, id_enseignant = ? WHERE id = ?`,
            [titre, nom_etudiant, annee_soutenance, id_enseignant, req.params.id]);
        res.json({ message: 'Mémoire mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/memoires/:id', async (req, res) => {
    try {
        await queryRun('DELETE FROM memoires WHERE id = ?', [req.params.id]);
        res.json({ message: 'Mémoire supprimé' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// UI Content Management (Admin)
app.put('/api/ui-content/:id', async (req, res) => {
    try {
        const { value_fr, value_en } = req.body;
        await queryRun(`UPDATE ui_content SET value_fr = ?, value_en = ? WHERE id = ?`,
            [value_fr, value_en, req.params.id]);
        res.json({ message: 'Contenu mis à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Brochures Management (Admin)
app.post('/api/brochures', upload.single('document'), async (req, res) => {
    try {
        const { libelle, description } = req.body;
        const document = req.file ? `img/${req.file.filename}` : null;
        await queryRun(`INSERT INTO brochures (libelle, description, document, date_publication, id_departement) VALUES (?, ?, ?, ?, ?)`,
            [libelle, description, document, Date.now(), 2]);
        res.status(201).json({ message: 'Brochure ajoutée' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/brochures/:id', upload.single('document'), async (req, res) => {
    try {
        const { id } = req.params;
        const { libelle, description } = req.body;
        let sql = `UPDATE brochures SET libelle = ?, description = ?`;
        let params = [libelle, description];
        if (req.file) { sql += `, document = ?`; params.push(`img/${req.file.filename}`); }
        sql += ` WHERE id = ?`; params.push(id);
        await queryRun(sql, params);
        res.json({ message: 'Brochure mise à jour' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/brochures/:id', async (req, res) => {
    try {
        await queryRun('DELETE FROM brochures WHERE id = ?', [req.params.id]);
        res.json({ message: 'Brochure supprimée' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Debug endpoint: lister toutes les tables de la base
app.get('/debug/tables', async (req, res) => {
    try {
        const rows = await queryAll('SELECT name FROM sqlite_master WHERE type = "table" AND name NOT LIKE "sqlite_%"');
        const tables = rows.map(r => r.name);
        res.json({ tables });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Démarrer le serveur
const startServer = () => {
    const HOST = '0.0.0.0'; // Écouter sur toutes les interfaces

    // Re-check NODE_ENV-like variables just in case
    console.log(`[INIT] Starting server on port ${PORT}, HTTPS: ${USE_HTTPS}`);

    if (USE_HTTPS) {
        try {
            // Check if certificates exist before trying to read them
            if (fs.existsSync(SSL_KEY_PATH) && fs.existsSync(SSL_CERT_PATH)) {
                console.log(`[INIT] Loading SSL certificates from:\n Key: ${SSL_KEY_PATH}\n Cert: ${SSL_CERT_PATH}`);
                const httpsOptions = {
                    key: fs.readFileSync(SSL_KEY_PATH),
                    cert: fs.readFileSync(SSL_CERT_PATH)
                };
                https.createServer(httpsOptions, app).listen(PORT, HOST, () => {
                    console.log(`🚀 Serveur HTTPS démarré sur https://${HOST}:${PORT}`);
                    console.log(`🌍 Accessible via https://mathematique.univ-yaounde1.com`);
                });
            } else {
                throw new Error(`Certificates not found at ${SSL_KEY_PATH} or ${SSL_CERT_PATH}`);
            }
        } catch (err) {
            console.error('❌ Erreur critique démarrage HTTPS:', err.message);
            console.log('⚠️ Passage forcé en HTTP (non sécurisé)...');
            app.listen(PORT, HOST, () => {
                console.log(`🚀 Serveur HTTP démarré sur http://${HOST}:${PORT}`);
            });
        }
    } else {
        app.listen(PORT, HOST, () => {
            console.log(`🚀 Serveur HTTP démarré sur http://${HOST}:${PORT}`);
        });
    }
};

// 2. Servir les fichiers statiques (images, css, js)
// Placé après les API pour garantir que les routes API sont prioritaires
if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.use('/img', express.static(path.join(DIST_DIR, 'img')));
    app.use('/css', express.static(path.join(DIST_DIR, 'css')));
    app.use('/js', express.static(path.join(DIST_DIR, 'js')));
    app.use('/assets', express.static(path.join(DIST_DIR, 'assets'))); // Important for Vite assets
}

// 4. Important : Pour toutes les autres routes, renvoyer index.html (pour React Router)
// Utilisation d'un objet RegExp direct pour contourner le parsing strict de path-to-regexp v8+
app.get(/.*/, (req, res) => {
    // On ne renvoie l'index que si ce n'est pas une requête API
    if (!req.path.startsWith('/api')) {
        const distIndex = path.join(DIST_DIR, 'index.html');
        if (fs.existsSync(distIndex)) {
            res.sendFile(distIndex);
        } else {
            res.status(404).send('Frontend not built or index.html missing.');
        }
    } else {
        res.status(404).json({ error: 'Endpoint API non trouvé.' });
    }
});

startServer();
