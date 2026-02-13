const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// --- Legacy HTML URL redirects (ancien site) ---
// IMPORTANT: doit être déclaré AVANT express.static pour surcharger les fichiers .html existants
// Pages Département
app.get('/pages_departement/a-propos.html', (req, res) => res.redirect(301, '/a-propos'));
app.get('/pages_departement/direction.html', (req, res) => res.redirect(301, '/direction'));
app.get('/pages_departement/Nos-diplomés.html', (req, res) => res.redirect(301, '/nos-diplomes'));
app.get('/pages_departement/Evenement-et-nouvelles.html', (req, res) => res.redirect(301, '/evenements-et-nouvelles'));
app.get('/pages_departement/Brochure.html', (req, res) => res.redirect(301, '/brochure'));
app.get('/pages_departement/Babillard.html', (req, res) => res.redirect(301, '/babillard'));

// Programme
app.get('/programme/Programmes-de-1er-cycle.html', (req, res) => res.redirect(301, '/programmes-de-1er-cycle'));
app.get('/programme/Programmes-de-cycle-superieur.html', (req, res) => res.redirect(301, '/programmes-de-cycle-superieur'));
app.get('/programme/Cours-et-horaire.html', (req, res) => res.redirect(301, '/cours-et-horaire'));

// Recherche
app.get('/recherches/axes-de-recherche.html', (req, res) => res.redirect(301, '/axes-de-recherche'));
app.get('/recherches/centres-et-instituts.html', (req, res) => res.redirect(301, '/centres-et-instituts'));
app.get('/recherches/publications.html', (req, res) => res.redirect(301, '/publications'));
app.get('/recherches/seminaires-et-colloques.html', (req, res) => res.redirect(301, '/seminaires-et-colloques'));
app.get('/recherches/theses-et-memoires.html', (req, res) => res.redirect(301, '/theses-et-memoires'));

// Corps enseignant (dossier avec espace => URL encodée)
app.get('/corps%20enseigant/enseignants-permanents.html', (req, res) => res.redirect(301, '/enseignants-permanents'));
app.get('/corps%20enseigant/personnel-administratif.html', (req, res) => res.redirect(301, '/personnel-administratif'));

// Profil personnel legacy : /corps%20enseigant/profil-personnel.html?id=XX
app.get('/corps%20enseigant/profil-personnel.html', (req, res) => {
    const id = req.query && req.query.id ? String(req.query.id) : '';
    if (id) return res.redirect(302, `/personnel/${encodeURIComponent(id)}`);
    return res.redirect(302, '/enseignants-permanents');
});

const rootDir = path.join(__dirname, '..');
const reactBuildDir = path.join(__dirname, '..', 'react', 'dist');

// Serve React build in production, static files in development
if (process.env.NODE_ENV === 'production' && require('fs').existsSync(reactBuildDir)) {
    app.use(express.static(reactBuildDir));
} else {
    app.use(express.static(rootDir));    // Serve all static files from root
    app.use(express.static(process.cwd())); // Serve files from where server is launched (e.g. react folder)
}
// app.use('/img', express.static('img')); // Removed as covered by above

// Database Configuration
const dbConfig = {
    host: 'localhost',
    user: 'raveliop',
    password: 'ravel',
    database: 'CMS2',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Test Connection
pool.getConnection()
    .then(async (connection) => {
        console.log('✅ Connected to CMS2 database successfully');

        // Check if we need to seed data (DISABLED as per user request to preserve manual data)
        try {
            // await seedDatabase(connection);
            // await seedRecherche(connection);
            console.log('ℹ️ Automatic seeding is disabled. Manual database management is active.');
        } catch (err) {
            console.error('Error in database startup logic:', err);
        } finally {
            connection.release();
        }
    })
    .catch(err => {
        console.error('❌ Database connection failed:', err);
    });

// --- API ROUTES ---

// Get all articles with their rubrique name (Adapted for CMS2)
app.get('/api/articles', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                id, 
                titre_fr as titre, 
                resume_fr as contenu, 
                couverture, 
                images, 
                date_creation as date_publication, 
                COALESCE(mot_clé, 'Divers') as categorie_babillard,
                mot_clé as categorie,
                'public' as statut,
                CASE 
                    WHEN babillard = 1 THEN 'Babillard'
                    WHEN evenement = 1 THEN 'Événement'
                    ELSE 'Actualité'
                END as rubrique
            FROM articles
            ORDER BY date_creation DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get all personnel (Adapted for CMS2 enseignants)
app.get('/api/personnels', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                id, 
                nom, 
                SUBSTRING_INDEX(nom, ' ', 1) as prenom, 
                SUBSTRING(nom, LOCATE(' ', nom) + 1) as nom_famille,
                CASE
                    WHEN LOWER(grade) LIKE '%vacat%' THEN 'Enseignant Vacataire'
                    WHEN LOWER(grade) LIKE '%administr%' OR LOWER(grade) LIKE '%personnel administratif%' THEN 'Personnel Administratif'
                    ELSE 'Enseignant Permanent'
                END as grade,
                grade as role, 
                email, 
                telephone, 
                photo
            FROM enseignants
        `);
        // Clean up the prenom/nom if they are the same (no space)
        const cleaned = rows.map(r => ({
            ...r,
            prenom: r.nom.includes(' ') ? r.prenom : '',
            nom: r.nom.includes(' ') ? r.nom_famille : r.nom
        }));
        res.json(cleaned);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Département Info
app.get('/api/departement', async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM departement WHERE nom = 'Mathématiques 2' ORDER BY id DESC LIMIT 1");
        if (!rows || rows.length === 0) {
            const [fallbackRows] = await pool.query('SELECT * FROM departement ORDER BY id DESC LIMIT 1');
            const dept = fallbackRows[0] || {};
            if (!dept.id) return res.json(dept);

            let laboratoires_count = null;
            let enseignements_count = null;
            try {
                const [[r]] = await pool.query('SELECT COUNT(*) AS count FROM laboratoire');
                laboratoires_count = r ? r.count : null;
            } catch (_) { }
            try {
                const [[r]] = await pool.query('SELECT COUNT(*) AS count FROM enseignement');
                enseignements_count = r ? r.count : null;
            } catch (_) { }

            return res.json({ ...dept, laboratoires_count, enseignements_count });
        }

        const dept = rows[0] || {};
        if (!dept.id) return res.json(dept);

        let laboratoires_count = null;
        let enseignements_count = null;
        try {
            const [[r]] = await pool.query('SELECT COUNT(*) AS count FROM laboratoire');
            laboratoires_count = r ? r.count : null;
        } catch (_) { }
        try {
            const [[r]] = await pool.query('SELECT COUNT(*) AS count FROM enseignement');
            enseignements_count = r ? r.count : null;
        } catch (_) { }

        res.json({ ...dept, laboratoires_count, enseignements_count });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Footer Info
app.get('/api/footer', async (req, res) => {
    try {
        const [footers] = await pool.query('SELECT * FROM footer ORDER BY id DESC LIMIT 1');
        const footer = footers[0];
        if (!footer) return res.json({});

        const [links] = await pool.query('SELECT * FROM footer_links WHERE id_footer = ?', [footer.id]);
        res.json({ ...footer, links });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get UI Content (Labels/Titles)
app.get('/api/ui-content', async (req, res) => {
    try {
        const { section } = req.query;
        let query = 'SELECT * FROM ui_content';
        let params = [];
        if (section) {
            query += ' WHERE section = ?';
            params.push(section);
        }
        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Navbar Categories with Links
app.get('/api/navbar', async (req, res) => {
    try {
        const [categories] = await pool.query('SELECT * FROM navbar ORDER BY id');
        const [links] = await pool.query('SELECT * FROM navbar_links ORDER BY id_navbar, ordre');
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

        const navbar = categories.map(cat => ({
            ...cat,
            links: filteredLinks.filter(link => link.id_navbar === cat.id)
        }));

        res.json(navbar);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Page Content (CMS2.pages)
app.get('/api/pages', async (req, res) => {
    try {
        const { nom, lang } = req.query;
        if (!nom) {
            return res.status(400).json({ error: 'Missing required query param: nom' });
        }

        const language = String(lang || 'fr').toLowerCase() === 'en' ? 'en' : 'fr';

        const [deptRows] = await pool.query("SELECT * FROM departement WHERE nom = 'Mathématiques 2' ORDER BY id DESC LIMIT 1");
        let dept = deptRows && deptRows[0] ? deptRows[0] : null;
        if (!dept) {
            const [fallbackRows] = await pool.query('SELECT * FROM departement ORDER BY id DESC LIMIT 1');
            dept = fallbackRows && fallbackRows[0] ? fallbackRows[0] : null;
        }
        if (!dept) {
            return res.status(404).json({ error: 'Departement not found' });
        }

        const [rows] = await pool.query(
            `SELECT * FROM pages 
             WHERE id_departement = ?
               AND (nom_fr = ? OR nom_en = ?)
             ORDER BY id DESC
             LIMIT 1`,
            [dept.id, nom, nom]
        );

        if (!rows || rows.length === 0) {
            return res.status(404).json({ error: 'Page not found' });
        }

        const row = rows[0];
        const titre = language === 'en' ? (row.nom_en || row.nom_fr) : (row.nom_fr || row.nom_en);
        const contenu = language === 'en' ? (row.contenu_en || row.contenu_fr) : (row.contenu_fr || row.contenu_en);

        res.json({
            id: row.id,
            titre,
            contenu,
            photo: row.photo,
            id_departement: row.id_departement,
            lang: language
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
// Get Single Personnel Profile with UEs
app.get('/api/personnels/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [enseignants] = await pool.query('SELECT * FROM enseignants WHERE id = ?', [id]);
        if (!enseignants || enseignants.length === 0) {
            return res.status(404).json({ error: 'Personnel not found' });
        }

        const e = enseignants[0];

        // Champs attendus par load-profil.js
        const base = {
            id: e.id,
            nom: e.nom,
            prenom: '',
            grade: e.grade,
            role: e.grade,
            email: e.email,
            telephone: e.telephone,
            photo: null,
            bureau: null,
            expertise: null,
            unite_recherche: null
        };

        // UEs / Enseignements : dépend du schéma exact. On renvoie un tableau vide si indisponible.
        let ues = [];
        try {
            const [rows] = await pool.query('SELECT * FROM enseignement WHERE id_enseignant = ?', [id]);
            ues = Array.isArray(rows)
                ? rows.map(r => ({
                    intitule: r.intitule || r.libelle || r.nom || 'UE',
                    niveau: r.niveau || r.cycle || ''
                }))
                : [];
        } catch (_) {
            ues = [];
        }

        // Thèses et Mémoires (tables CMS2.theses et CMS2.memoires)
        let theses = [];
        try {
            const [tRows] = await pool.query('SELECT * FROM theses WHERE id_enseignant = ? ORDER BY annee_soutenance DESC', [id]);
            if (Array.isArray(tRows)) {
                theses.push(
                    ...tRows.map(t => ({
                        type: 'Thèse',
                        titre: t.titre,
                        auteur: t.nom_etudiant,
                        annee: t.annee_soutenance ? new Date(t.annee_soutenance).getFullYear() : null
                    }))
                );
            }
        } catch (_) { }

        try {
            const [mRows] = await pool.query('SELECT * FROM memoires WHERE id_enseignant = ? ORDER BY annee_soutenance DESC', [id]);
            if (Array.isArray(mRows)) {
                theses.push(
                    ...mRows.map(m => ({
                        type: 'Mémoire',
                        titre: m.titre,
                        auteur: m.nom_etudiant,
                        annee: m.annee_soutenance ? new Date(m.annee_soutenance).getFullYear() : null
                    }))
                );
            }
        } catch (_) { }

        res.json({ ...base, ues, theses });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Laboratoires
app.get('/api/laboratoire', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM laboratoire ORDER BY libelle');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Thèses
app.get('/api/theses', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.*, e.nom as directeur_nom
            FROM theses t
            LEFT JOIN enseignants e ON t.id_enseignant = e.id
            ORDER BY t.annee_soutenance DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Juries
app.get('/api/jury', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT * FROM jury
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Debouches
app.get('/api/debouches', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM debouches');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Mémoires
app.get('/api/memoires', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT m.*, e.nom as directeur_nom
            FROM memoires m
            LEFT JOIN enseignants e ON m.id_enseignant = e.id
            ORDER BY m.annee_soutenance DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Cours
app.get('/api/cours', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                c.*,
                c.intitule as code_intitule,
                c.intitule as nom,
                e.nom as enseignant_nom
            FROM cours c
            LEFT JOIN enseignants e ON c.id_ens = e.id
            ORDER BY 
                FIELD(c.niveau, 'Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2'),
                c.intitule
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Brochures
app.get('/api/brochures', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM brochures ORDER BY date_publication DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Succès (diplômés)
app.get('/api/succes', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM succes ORDER BY id');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// --- API ROUTES RECHERCHE ---

// Get Axes de Recherche
app.get('/api/recherche/axes', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM axes_recherche');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Centres et Instituts
app.get('/api/recherche/centres', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM centres_instituts');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Publications
app.get('/api/recherche/publications', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM publications');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Séminaires et Colloques
app.get('/api/recherche/seminaires', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM seminaires_colloques ORDER BY date_evenement DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Thèses et Mémoires (Combine theses and memoires tables)
app.get('/api/recherche/theses', async (req, res) => {
    try {
        // Récupérer les thèses
        const [thesesRows] = await pool.query(`
            SELECT 
                id,
                titre,
                nom_etudiant as auteur,
                annee_soutenance as annee,
                'Thèse' as type,
                id_enseignant as directeur_id
            FROM theses 
            ORDER BY annee_soutenance DESC
        `);

        // Récupérer les mémoires
        const [memoiresRows] = await pool.query(`
            SELECT 
                id,
                titre,
                nom_etudiant as auteur,
                annee_soutenance as annee,
                'Mémoire' as type,
                id_enseignant as directeur_id
            FROM memoires 
            ORDER BY annee_soutenance DESC
        `);

        // Combiner les résultats
        const combined = [
            ...thesesRows.map(t => ({ ...t, annee: t.annee ? new Date(t.annee).getFullYear() : null })),
            ...memoiresRows.map(m => ({ ...m, annee: m.annee ? new Date(m.annee).getFullYear() : null }))
        ].sort((a, b) => (b.annee || 0) - (a.annee || 0));

        res.json(combined);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// --- API ROUTES PROGRAMME ---

// Get Programmes (Diplômes)
app.get('/api/programme/diplomes', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM programmes');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Enseignements
app.get('/api/programme/enseignements', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM enseignements ORDER BY niveau');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Débouchés
app.get('/api/programme/debouches', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM debouches');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Missions
app.get('/api/programme/missions', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM missions');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Get Laboratoires (Axes de recherche)
app.get('/api/programme/laboratoires', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM laboratoires');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


// Helper function to seed data
async function seedDatabase(connection) {
    try {
        // 1. Ensure Rubriques exist
        // 1. Ensure Rubriques exist
        const [rubriques] = await connection.query('SELECT COUNT(*) as count FROM rubrique');

        if (rubriques[0].count === 0) {
            await connection.query(`
                INSERT INTO rubrique(nom, description, status) VALUES
            ('Actualité', 'Nouvelles du département', 1),
            ('Événement', 'Conférences et séminaires', 1),
            ('Babillard', 'Affichages et notes officielles', 1)
                `);
            console.log('✅ Rubriques seeded');
        } else {
            // Ensure Babillard exists specifically (migration step)
            const [babCheck] = await connection.query("SELECT id FROM rubrique WHERE nom = 'Babillard'");
            if (babCheck.length === 0) {
                await connection.query("INSERT INTO rubrique (nom, description, status) VALUES ('Babillard', 'Affichages et notes officielles', 1)");
                console.log('✅ Rubrique Babillard added');
            }
        }

        // Fetch IDs for Rubriques
        const [rubRows] = await connection.query("SELECT id, nom FROM rubrique WHERE nom IN ('Actualité', 'Événement', 'Babillard')");
        const rubMap = {};
        rubRows.forEach(r => rubMap[r.nom] = r.id);

        const rubActualite = rubMap['Actualité'];
        const rubEvenement = rubMap['Événement'];
        const rubBabillard = rubMap['Babillard'];

        // 2. Ensure Admin exists (Compulsory for Articles author)
        const [admins] = await connection.query('SELECT COUNT(*) as count FROM admin');
        if (admins[0].count === 0) {
            await connection.query(`
                INSERT INTO admin(nom, prenom, email, role, status, date_creation) VALUES
            ('Admin', 'System', 'admin@cms.com', 'super_admin', 1, NOW())
            `);
            console.log('✅ Admin seeded');
        }

        // Fetch Admin ID
        const [adminRows] = await connection.query('SELECT id FROM admin LIMIT 1');
        const adminId = adminRows.length > 0 ? adminRows[0].id : null;

        // 3. Insert Articles
        const [articles] = await connection.query('SELECT COUNT(*) as count FROM articles');

        // We want all 8 specific articles (3 original + 2 home news + 3 babillard)
        const EXPECTED_COUNT = 8;

        if (articles[0].count !== EXPECTED_COUNT && rubActualite && rubEvenement && rubBabillard && adminId) {
            console.log('🔄 Resetting articles to match original HTML content...');
            await connection.query('DELETE FROM articles');

            const articlesData = [
                // --- Original Page Events ---
                [
                    "Conférence Internationale sur l'Analyse Numérique",
                    "Le département a accueilli plus de 50 chercheurs venus du monde entier pour échanger sur les dernières avancées en méthodes numériques.",
                    "img/conference1.webp",
                    rubEvenement,
                    adminId,
                    "public",
                    "2023-10-15 10:00:00"
                ],
                [
                    "Lancement des Olympiades Universitaires",
                    "Les inscriptions pour la 10ème édition des olympiades de mathématiques sont ouvertes. Venez tester vos limites et gagner des prix !",
                    "img/event_olympiad.png",
                    rubEvenement,
                    adminId,
                    "public",
                    "2023-09-22 10:00:00"
                ],
                [
                    "Soutenance de Thèse : M. TCHINDA Rostand",
                    "Thème : \"Optimisation stochastique appliquée à la gestion des réseaux électriques\". Mention Très Honorable.",
                    "img/soutenance.jpeg",
                    rubActualite,
                    adminId,
                    "public",
                    "2023-09-10 10:00:00"
                ],
                // --- Home Page News ---
                [
                    "Le Directeur de Polytech DIJON reçu en audience",
                    "Une rencontre stratégique pour le développement des échanges académiques et scientifiques entre nos institutions. Les discussions ont porté sur les mobilités étudiantes et les projets de recherche conjoints.",
                    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
                    rubActualite,
                    adminId,
                    "public",
                    "2025-01-25 10:00:00"
                ],
                [
                    "Prise de fonction du nouveau Directeur",
                    "Cérémonie solennelle d'installation du nouveau directeur de la Faculté des Sciences en présence des autorités universitaires et administratives.",
                    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
                    rubActualite,
                    adminId,
                    "public",
                    "2025-01-21 09:00:00"
                ],
                // --- Home Page Babillard ---
                [
                    "Rencontre Math & Littérature",
                    "Prix du mérite de l'UQAM. Une discussion passionnante sur les liens entre ces deux disciplines apparemment opposées.",
                    null, // No image for babillard
                    rubBabillard,
                    adminId,
                    "public",
                    "2025-05-22 14:00:00"
                ],
                [
                    "Remise des diplômes",
                    "La cérémonie se tiendra à l'Amphi 300 à partir de 10h00. Présence obligatoire des récipiendaires.",
                    null,
                    rubBabillard,
                    adminId,
                    "public",
                    "2025-06-15 10:00:00"
                ],
                [
                    "Soutenances de Thèses",
                    "Programme de la session d'été disponible au secrétariat. Venez soutenir vos camarades.",
                    null,
                    rubBabillard,
                    adminId,
                    "public",
                    "2025-07-02 08:00:00"
                ]
            ];

            // Bulk insert to handle escaping correctly (especially for '?' in URLs)
            await connection.query(
                `INSERT INTO articles(titre, contenu, images, id_rubrique, id_admin, statut, date_publication) VALUES ? `,
                [articlesData]
            );
            console.log('✅ Articles seeded with original content (Events, News, Babillard)');
        }

        // 3. Insert Personnels if empty
        const [personnels] = await connection.query('SELECT COUNT(*) as count FROM personnels');
        if (personnels[0].count === 0) {
            console.log('🌱 Seeding Personnels...');
            await connection.query(`
                INSERT INTO personnels(nom, prenom, grade, role, email, telephone, photo, date_ajout) VALUES
            ('Tchamda', 'Jean Claude', 'Personnel Administratif', 'Chef de Département', 'jean-claude.tchamda@univ-yaounde1.cm', 75518267, 'img/team/admin1.jpg', NOW()),
            ('Mballa', 'Esther', 'Personnel Administratif', 'Secrétaire Académique', 'esther.mballa@univ-yaounde1.cm', 75518268, 'img/team/admin2.jpg', NOW()),
            ('Etoundi', 'Pierre', 'Personnel Administratif', 'Gestionnaire des Études', 'pierre.etoundi@univ-yaounde1.cm', 75518269, 'img/team/admin3.jpg', NOW()),
            ('Mbehou', 'Mohamed', 'Enseignant Permanent', 'Maître de conférence', 'mohamed.mbehou@univ-yaounde1.cm', 675518286, null, NOW()),
            ('Ayissi', 'Raoul Domingo', 'Enseignant Permanent', 'Professeur', 'raoul.ayissi@univ-yaounde1.cm', 678434834, null, NOW()),
            ('Mbele Bidima', 'Martin', 'Enseignant Permanent', 'Maître de conférence', 'martin.mbele@univ-yaounde1.cm', 670308000, null, NOW()),
            ('Mbang', 'Joseph', 'Enseignant Permanent', 'Maître de conférence', 'joseph.mbang@univ-yaounde1.cm', 677330396, null, NOW()),
            ('Mbatakou', 'Salomon Joseph', 'Enseignant Permanent', 'Chargé de cours', 'salomon.mbatakou@univ-yaounde1.cm', 676070259, null, NOW()),
            ('Fokam', 'Jean Marcel', 'Enseignant Permanent', 'Chargé de cours', 'jean.fokam@univ-yaounde1.cm', 677559599, null, NOW()),
            ('Guidzavai Kouchere', 'Albert', 'Enseignant Permanent', 'Chargé de cours', 'albert.guidzavai@univ-yaounde1.cm', 679261878, null, NOW()),
            ('Bitye Mvondo', 'Esther Claudine', 'Enseignant Permanent', 'Chargé de cours', 'esther.bitye@univ-yaounde1.cm', 653361691, null, NOW()),
            ('Aghoukeng Jiofack', 'Jean Gérard', 'Enseignant Permanent', 'Chargé de cours', 'jean.aghoukeng@univ-yaounde1.cm', 699674031, null, NOW()),
            ('Tcheutia', 'Daniel Duviol', 'Enseignant Permanent', 'Chargé de cours', 'daniel.tcheutia@univ-yaounde1.cm', 675340975, null, NOW()),
            ('Dupont', 'Jean', 'Enseignant Vacataire', 'Chargé de TD', 'jean.dupont@univ-yaounde1.cm', 655555501, null, NOW()),
            ('Durand', 'Marie', 'Enseignant Vacataire', 'Chargé de TD', 'marie.durand@univ-yaounde1.cm', 655555502, null, NOW())
                `);
            console.log('✅ Personnels seeded');
        }

        console.log('✅ Database check/seed completed');
    } catch (err) {
        console.error('❌ Seeding failed:', err);
    }
}

async function seedRecherche(connection) {
    try {
        const [axes] = await connection.query('SELECT COUNT(*) as count FROM axes_recherche');
        if (axes[0].count === 0) {
            console.log('🌱 Seeding Recherche...');

            // Récupération des IDs des rubriques
            const [rubRows] = await connection.query('SELECT id, nom FROM rubrique');
            const rubMap = {};
            rubRows.forEach(r => rubMap[r.nom] = r.id);

            // Axes de Recherche (Utilisation d'images locales existantes ou Unsplash)
            await connection.query(`INSERT INTO axes_recherche(titre, description, image, id_rubrique) VALUES
            ('Laboratoire d''Analyse', 'Étude approfondie des fonctions, des opérateurs et des équations différentielles. Thématiques : Équations aux Dérivées Partielles (EDP), Analyse Harmonique, Analyse Numérique, Théorie des Opérateurs.', 'img/about.jpg', ?),
            ('Laboratoire d''Algèbre et Logique', 'Exploration des structures abstraites et des systèmes formels. Thématiques : Théorie des Groupes et Anneaux, Logique Mathématique, Cryptographie, Théorie des Catégories.', 'img/algebre.webp', ?),
        ('Laboratoire de Géométrie et Topologie', 'Étude des propriétés spatiales et des formes. Thématiques : Géométrie Différentielle, Topologie Algébrique, Systèmes Dynamiques, Géométrie Riemannienne.', 'img/uy1_campus.jpg', ?),
            ('Mathématiques et Applications Fondamentales', 'Modélisation épidémiologique, finance mathématique et statistiques. Thématiques : Probabilités et Statistiques, Modélisation Épidémiologique, Mathématiques Financières, Optimisation.', 'img/aplique.jpg', ?)
                `, [rubMap['Axes de Recherche'], rubMap['Axes de Recherche'], rubMap['Axes de Recherche'], rubMap['Axes de Recherche']]);

            // Centres et Instituts
            await connection.query(`INSERT INTO centres_instituts(nom, description, lien, logo, id_rubrique) VALUES
            ('AIMS Cameroon', 'Centre d''excellence pan-africain fondé en 2013. Recherche de haut niveau en Analyse Mathématique, IA et Big Data.', 'https://aims-cameroon.org/', 'img/aims.jpg', ?),
            ('LIRIMA', 'Laboratoire International de Recherche en Informatique et Mathématiques Appliquées via Inria.', 'https://lirima.inria.fr/', 'img/LIRIMA.jpeg', ?),
            ('CETIC', 'Centre d''Excellence en TIC pour le Calcul Haute Performance et le Big Data.', '#', 'img/cetic.jpg', ?),
    ('ENS & Polytechnique', 'Collaborations académiques pour la co-direction de thèses et les séminaires.', '#', 'img/ensp.jpg', ?)
        `, [rubMap['Centres et Instituts'], rubMap['Centres et Instituts'], rubMap['Centres et Instituts'], rubMap['Centres et Instituts']]);

            // Publications (Test data)
            await connection.query(`INSERT INTO publications(titre, auteurs, annee, lien, id_rubrique) VALUES
    ('Convergence of Iterative Methods', 'Prof. Jean Kamga, Dr. Marie Fotso', 2024, '#', ?),
    ('Stochastic Dynamic Systems', 'Dr. Paul Nkoulou', 2023, '#', ?),
    ('Algebraic Cryptography', 'Prof. Elie Mboto', 2024, '#', ?)
        `, [rubMap['Publications'], rubMap['Publications'], rubMap['Publications']]);

            // Séminaires
            await connection.query(`INSERT INTO seminaires_colloques(titre, date_evenement, lieu, description, image, id_rubrique) VALUES
    ('Colloque International 2026', '2026-03-15', 'Amphi 700, UY1', 'Conférence annuelle sur les Mathématiques Appliquées.', 'img/conference.jpg', ?),
    ('Séminaire Analyse Numérique', '2026-02-20', 'Salle S304', 'Séminaire bimensuel du département.', 'img/conference1.webp', ?)
        `, [rubMap['Séminaires et Colloques'], rubMap['Séminaires et Colloques']]);

            // Sujets de recherche
            await connection.query(`INSERT INTO sujets_recherche(titre, mots_cles, description, id_rubrique) VALUES
    ('Optimisation Convexe', 'optimisation, convexe, algorithmes', 'Étude des problèmes d''optimisation continue.', ?),
    ('Cryptographie Post-Quantique', 'sécurité, quantum, algebre', 'Nouveaux systèmes de chiffrement résistants.', ?),
    ('Modèle Épidémiologique UY1', 'santé, modélisation, cameroun', 'Étude de la propagation du paludisme.', ?)
        `, [rubMap['Sujets de Recherche'], rubMap['Sujets de Recherche'], rubMap['Sujets de Recherche']]);

            // Thèses
            await connection.query(`INSERT INTO theses_memoires(titre, auteur, directeur, annee, type, id_rubrique) VALUES
    ('Analyse des opérateurs de Cauchy', 'Alice Nguemo', 'Prof. J. Mbang', 2024, 'Thèse', ?),
    ('Modèles stochastiques', 'Bruno Essomba', 'Dr. J.J. Tewa', 2024, 'Mémoire', ?),
    ('Cryptographie sur les courbes elliptiques', 'Claire Akoa', 'Prof. C. Lele', 2023, 'Thèse', ?)
        `, [rubMap['Thèses et Mémoires'], rubMap['Thèses et Mémoires'], rubMap['Thèses et Mémoires']]);

            console.log('✅ Recherche seeded');
        }
    } catch (err) {
        console.error('❌ Recherche seeding failed:', err);
    }
}

// Serve React app for all non-API routes (SPA fallback)
if (process.env.NODE_ENV === 'production' && require('fs').existsSync(reactBuildDir)) {
    app.get('*', (req, res) => {
        // Don't serve React for API routes
        if (req.path.startsWith('/api')) {
            return res.status(404).json({ error: 'API endpoint not found' });
        }
        res.sendFile(path.join(reactBuildDir, 'index.html'));
    });
}

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    if (process.env.NODE_ENV === 'production') {
        console.log(`📦 Serving React build from: ${reactBuildDir}`);
    }
});
