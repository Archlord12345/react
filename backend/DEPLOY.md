# Déploiement Backend

## Configuration automatique au premier démarrage

Le backend s'initialise automatiquement lors du premier démarrage :

1. **Création du fichier `.env`** avec les valeurs par défaut
2. **Génération des certificats SSL** si `USE_HTTPS=true`
3. **Démarrage du serveur** (HTTP ou HTTPS selon la config)

## Démarrage rapide

```bash
cd backend
npm install
npm start
```

## Configuration via variables d'environnement

Créez un fichier `.env` ou modifiez-le :

```env
# URL du frontend (CORS)
FRONTEND_URL=https://votre-frontend.com

# Activer HTTPS
USE_HTTPS=true

# Certificats SSL (auto-générés si inexistant)
SSL_KEY_PATH=./certs/key.pem
SSL_CERT_PATH=./certs/cert.pem

# Credentials admin
ADMIN_USER=admin
ADMIN_PASSWORD=votre_mot_de_passe_secure

# Port
PORT=3000
```

## Commandes disponibles

- `npm start` - Démarrage avec initialisation automatique
- `npm run dev` - Démarrage rapide sans initialisation
- `npm run generate-ssl` - Générer manuellement les certificats SSL

## Déploiement sur un hébergeur

### 1. Transférer les fichiers
```
backend/
  ├── server.js
  ├── package.json
  ├── scripts/
  │   ├── init.js
  │   └── generate-ssl.js
  └── (le dossier certs sera créé automatiquement)
```

### 2. Sur le serveur
```bash
cd backend
npm install --production
npm start
```

Le serveur démarrera automatiquement en créant la configuration nécessaire.

## Important : Certificats SSL

- **Développement** : Certificats auto-signés générés automatiquement
- **Production** : Remplacez les fichiers dans `certs/` par des certificats valides (Let's Encrypt, etc.)

## Sécurité

⚠️ **Changez impérativement** `ADMIN_PASSWORD` dans le fichier `.env` après le premier démarrage !
