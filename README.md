# CMS Département de Mathématiques

Application web complète pour la gestion de contenu d'un département universitaire (mathématiques). Comprend un frontend React avec Vite et un backend Express avec SQLite.

## Architecture

```
.
├── backend/           # Serveur Express + SQLite
│   ├── server.js      # API REST
│   ├── start-dev.js   # Démarrage dev (backend + frontend)
│   └── cms.sqlite     # Base de données (ignorée par git)
├── frontend/          # Application React + Vite
│   ├── src/           # Composants React
│   ├── public/        # Assets statiques
│   └── dist/          # Build production
├── docs/              # Documentation
└── dist/              # Build production (racine)
```

## Prérequis

- Node.js ≥ 18
- npm

## Installation

```bash
# Installation des dépendances backend
cd backend && npm install

# Installation des dépendances frontend
cd ../frontend && npm install
```

## Démarrage

### Mode développement (recommandé)

Lance backend (port 3000) et frontend (port 5173) simultanément :

```bash
npm run dev
```

- Frontend : http://localhost:5173
- API : http://localhost:3000

### Commandes individuelles

```bash
# Backend uniquement
npm run api

# Frontend uniquement
npm run frontend:dev

# Build production
npm run frontend:build

# Preview production
npm run frontend:preview
```

## Structure de la base de données

La base SQLite (`backend/cms.sqlite`) contient :

| Table | Description |
|-------|-------------|
| `articles` | Actualités et babillard |
| `enseignants` | Personnel enseignant |
| `pages` | Pages statiques |
| `theses`, `memoires` | Thèses et mémoires soutenus |
| `cours`, `programmes` | Offre de formation |
| `axes_recherche`, `publications` | Recherche scientifique |
| `navbar`, `footer` | Configuration menus |

## API Endpoints

- `GET /api/articles` - Liste des actualités
- `GET /api/personnels` - Liste des enseignants
- `GET /api/personnels/:id` - Détail d'un enseignant
- `GET /api/pages?nom=xxx` - Contenu d'une page
- `GET /api/navbar` - Structure du menu
- `GET /api/footer` - Contenu du pied de page
- `GET /api/theses`, `/api/memoires` - Thèses et mémoires
- `GET /api/cours`, `/api/programmes` - Formations
- `GET /api/recherche/*` - Données recherche

## Technologies

- **Frontend** : React 18, React Router 6, Vite 6
- **Backend** : Express 5, SQLite 3
- **Build** : Vite (ESM natif)

## Déploiement

Le dossier `dist/` contient le build statique prêt à déployer. Le serveur Express sert automatiquement ces fichiers.

```bash
npm run frontend:build
npm run api
```

## Scripts utiles

```bash
# Vérifier les tables de la base
node -e "require('sqlite3').Database('backend/cms.sqlite').all(\"SELECT name FROM sqlite_master WHERE type='table'\", (_,r) => console.log(r.map(x=>x.name).join(', ')))"
```

## Licence

Propriétaire - Département de Mathématiques
