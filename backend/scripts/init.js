#!/usr/bin/env node
/**
 * Script d'initialisation automatique pour le déploiement
 * Génère les certificats SSL, crée le .env, et vérifie la configuration
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.join(__dirname, '..');
const certsDir = path.join(rootDir, 'certs');
const envPath = path.join(rootDir, '.env');
const envExamplePath = path.join(rootDir, 'env.example.txt');

console.log('🚀 Initialisation du backend...\n');

// 1. Créer le dossier certs s'il n'existe pas
if (!fs.existsSync(certsDir)) {
    fs.mkdirSync(certsDir, { recursive: true });
    console.log('✅ Dossier certs créé');
}

// 2. Créer le fichier .env par défaut s'il n'existe pas
if (!fs.existsSync(envPath)) {
    console.log('📝 Création du fichier .env...');
    
    const defaultEnv = `# Configuration du serveur
# Généré automatiquement lors du premier démarrage

# URL du frontend (pour CORS) - Modifier avec votre domaine
FRONTEND_URL=*

# HTTPS - Mettre à true pour activer SSL
USE_HTTPS=false

# Chemins des certificats SSL (auto-générés si inexistant)
SSL_KEY_PATH=./certs/key.pem
SSL_CERT_PATH=./certs/cert.pem

# Admin credentials - CHANGEZ CES VALEURS EN PRODUCTION !
ADMIN_USER=admin
ADMIN_PASSWORD=admin123

# Port du serveur
PORT=3000
`;
    
    fs.writeFileSync(envPath, defaultEnv);
    console.log('✅ Fichier .env créé avec les valeurs par défaut');
    console.log('⚠️  IMPORTANT: Modifiez ADMIN_PASSWORD dans .env pour la production !\n');
} else {
    console.log('✅ Fichier .env existe déjà');
}

// 3. Charger les variables d'environnement
require('dotenv').config({ path: envPath });

// 4. Générer les certificats SSL si HTTPS est activé et les certificats n'existent pas
if (process.env.USE_HTTPS === 'true') {
    const keyPath = process.env.SSL_KEY_PATH || path.join(certsDir, 'key.pem');
    const certPath = process.env.SSL_CERT_PATH || path.join(certsDir, 'cert.pem');
    
    const keyExists = fs.existsSync(keyPath);
    const certExists = fs.existsSync(certPath);
    
    if (!keyExists || !certExists) {
        console.log('🔐 Génération des certificats SSL...');
        
        try {
            // Utiliser le script generate-ssl.js
            execSync('node scripts/generate-ssl.js', { 
                cwd: rootDir, 
                stdio: 'inherit' 
            });
        } catch (err) {
            console.error('❌ Échec de la génération des certificats SSL');
            console.log('💡 Le serveur démarrera en mode HTTP (non sécurisé)');
            process.exit(0); // Continuer quand même
        }
    } else {
        console.log('✅ Certificats SSL existants trouvés');
    }
} else {
    console.log('ℹ️  HTTPS désactivé (USE_HTTPS=false)');
}

console.log('\n✨ Initialisation terminée !');
console.log('🚀 Démarrage du serveur...\n');

// 5. Lancer le serveur
require('./server.js');
