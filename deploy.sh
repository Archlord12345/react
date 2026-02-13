#!/bin/bash

# Configuration - MODIFIER CES VARIABLES
REMOTE_USER="root"
REMOTE_HOST="82.165.150.150"
REMOTE_PATH="/home/math/react" # Chemin RACINE où se trouve 'backend' et 'frontend'
echo "🚀 Début du déploiement..."

# 1. Build du frontend local
echo "📦 Construction du frontend..."
cd frontend
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Erreur lors du build frontend. Arrêt."
    exit 1
fi
cd ..

# 2. Copie du fichier server.js vers le serveur
echo "📤 Envoi du backend/server.js..."
# Utilisation de scp. Ajoutez -i $PEM_KEY_PATH si nécessaire
scp backend/server.js $REMOTE_USER@$REMOTE_HOST:$REMOTE_PATH/backend/server.js

# 3. Copie du dossier dist vers le serveur (sans écraser img/)
echo "📤 Envoi du frontend/dist..."
# On sauvegarde le dossier img distant, puis on remplace dist, puis on restaure img
ssh $REMOTE_USER@$REMOTE_HOST "cd $REMOTE_PATH/frontend && mv dist/img /tmp/dist_img_backup 2>/dev/null; rm -rf dist"
scp -r frontend/dist $REMOTE_USER@$REMOTE_HOST:$REMOTE_PATH/frontend/
ssh $REMOTE_USER@$REMOTE_HOST "mv /tmp/dist_img_backup $REMOTE_PATH/frontend/dist/img 2>/dev/null; echo '✅ Dossier img préservé'"

# 4. Redémarrage du serveur Node
echo "🔄 Redémarrage du service PM2..."
ssh $REMOTE_USER@$REMOTE_HOST "pm2 restart math-api"

echo "✅ Déploiement terminé avec succès !"
