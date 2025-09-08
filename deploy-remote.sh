#!/bin/bash

# Script de déploiement pour Planning RDV sur VPS
# Usage: ./deploy-remote.sh [chemin-vers-cle-ssh] [deployment-path]

set -e  # Arrêter en cas d'erreur

# Configuration
SSH_KEY=${1:-".ssh/vps_key.pem"}
SERVER_IP="178.16.130.185"
SERVER_USER="root"
SERVER_USER_HOST="$SERVER_USER@$SERVER_IP"
DEPLOYMENT_PATH=${2:-"/root/planning-rdv"}
PROJECT_NAME="planning-rdv"

echo "🚀 Déploiement de $PROJECT_NAME vers $SERVER_USER_HOST:$DEPLOYMENT_PATH"
echo "🔑 Utilisation de la clé SSH: $SSH_KEY"

# Vérifier que la clé SSH existe
if [ ! -f "$SSH_KEY" ]; then
    echo "❌ Erreur: La clé SSH '$SSH_KEY' n'existe pas!"
    echo ""
    echo "📋 Instructions:"
    echo "1. Placez votre clé SSH dans le dossier .ssh/"
    echo "2. Renommez-la 'vps_key.pem' ou spécifiez le chemin:"
    echo ""
    echo "Usage: ./deploy-remote.sh [chemin-vers-cle-ssh] [deployment-path]"
    echo "Exemple: ./deploy-remote.sh .ssh/ma_cle.pem /root/planning-rdv"
    echo "Par défaut: ./deploy-remote.sh (utilise .ssh/vps_key.pem)"
    exit 1
fi

# Vérifier les permissions de la clé SSH
chmod 600 "$SSH_KEY"

# Créer l'archive du backend
echo "📦 Création de l'archive backend..."
cd planning-rdv-backend
tar -czf ../backend-deploy.tar.gz \
    --exclude='node_modules' \
    --exclude='dist' \
    --exclude='.env' \
    --exclude='*.log' \
    --exclude='.git' \
    .

cd ..

# # Créer l'archive du frontend
# echo "📦 Création de l'archive frontend..."
# cd planning-rdv-frontend
# tar -czf ../frontend-deploy.tar.gz \
#     --exclude='node_modules' \
#     --exclude='dist' \
#     --exclude='build' \
#     --exclude='.env' \
#     --exclude='*.log' \
#     --exclude='.git' \
#     .

# cd ..

# Transférer les fichiers vers le serveur
echo "📤 Transfert vers le serveur..."
ssh -i "$SSH_KEY" $SERVER_USER_HOST "mkdir -p $DEPLOYMENT_PATH/backend $DEPLOYMENT_PATH/frontend"

echo "📤 Transfert du backend..."
scp -i "$SSH_KEY" backend-deploy.tar.gz $SERVER_USER_HOST:$DEPLOYMENT_PATH/

# echo "📤 Transfert du frontend..."
# scp -i "$SSH_KEY" frontend-deploy.tar.gz $SERVER_USER_HOST:$DEPLOYMENT_PATH/

# Déployer sur le serveur
echo "🎯 Déploiement sur le serveur..."
ssh -i "$SSH_KEY" $SERVER_USER_HOST << EOF
    cd $DEPLOYMENT_PATH

    # Extraire les archives
    echo "📂 Extraction des fichiers..."
    tar -xzf backend-deploy.tar.gz -C backend/
    tar -xzf frontend-deploy.tar.gz -C frontend/

    # Nettoyer les archives
    rm -f backend-deploy.tar.gz frontend-deploy.tar.gz

    # Déployer le backend avec Docker
    cd backend/
    if [ ! -f .env ]; then
        echo "⚙️ Création du fichier .env..."
        cp .env.example .env
        echo "⚠️ Pensez à configurer les variables d'environnement dans .env"
    fi

    echo "🐳 Démarrage des services Docker..."
    docker-compose down 2>/dev/null || true
    docker-compose up --build -d

    # # Construire le frontend
    # cd ../frontend/
    # echo "🔨 Construction du frontend..."
    # npm ci
    # npm run build

    echo "✅ Déploiement terminé!"
    echo "🌐 Backend: http://$(hostname -I | awk '{print $1}'):5000"
    echo "📚 Documentation: http://$(hostname -I | awk '{print $1}'):5000/api-docs"
EOF

# Nettoyer les fichiers locaux
rm -f backend-deploy.tar.gz frontend-deploy.tar.gz

echo "🎉 Déploiement terminé avec succès!"
echo ""
echo "🌐 Serveur: http://$SERVER_IP:5000"
echo "📚 Documentation: http://$SERVER_IP:5000/api-docs"
echo "🔧 Frontend build dans: $DEPLOYMENT_PATH/frontend/dist/"
echo ""
echo "Commandes utiles sur le serveur:"
echo "  ssh -i $SSH_KEY $SERVER_USER_HOST 'cd $DEPLOYMENT_PATH/backend && docker-compose logs -f'"
echo "  ssh -i $SSH_KEY $SERVER_USER_HOST 'cd $DEPLOYMENT_PATH/backend && docker-compose ps'"
echo "  ssh -i $SSH_KEY $SERVER_USER_HOST 'cd $DEPLOYMENT_PATH/backend && docker-compose restart'"
echo "  ssh -i $SSH_KEY $SERVER_USER_HOST 'cd $DEPLOYMENT_PATH/backend && docker-compose down'"
