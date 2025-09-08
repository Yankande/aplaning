#!/bin/bash

# Script de test de connexion SSH pour le VPS
# Usage: ./test-ssh.sh [chemin-vers-cle-ssh]

# Configuration
SSH_KEY=${1:-".ssh/vps_key.pem"}
SERVER_IP="178.16.130.185"
SERVER_USER="root"
SERVER_USER_HOST="$SERVER_USER@$SERVER_IP"

echo "🔐 Test de connexion SSH vers $SERVER_USER_HOST"
echo "🔑 Utilisation de la clé: $SSH_KEY"

# Vérifier que la clé SSH existe
if [ ! -f "$SSH_KEY" ]; then
    echo "❌ Erreur: La clé SSH '$SSH_KEY' n'existe pas!"
    echo "Placez votre clé dans le dossier .ssh/ et nommez-la vps_key.pem"
    exit 1
fi

# Vérifier les permissions de la clé SSH
chmod 600 "$SSH_KEY"

# Test de connexion basique
echo "🌐 Test 1: Connexion de base..."
if ssh -i "$SSH_KEY" -o ConnectTimeout=10 -o BatchMode=yes $SERVER_USER_HOST 'echo "✅ Connexion SSH réussie!"'; then
    echo "✅ Test 1 réussi"
else
    echo "❌ Test 1 échoué - Vérifiez votre clé SSH et la connectivité réseau"
    exit 1
fi

# Test des prérequis Docker
echo ""
echo "🐳 Test 2: Vérification de Docker..."
if ssh -i "$SSH_KEY" $SERVER_USER_HOST 'docker --version' 2>/dev/null; then
    echo "✅ Docker est installé"
else
    echo "⚠️ Docker n'est pas installé ou pas dans le PATH"
fi

echo ""
echo "🐳 Test 3: Vérification de Docker Compose..."
if ssh -i "$SSH_KEY" $SERVER_USER_HOST 'docker-compose --version' 2>/dev/null; then
    echo "✅ Docker Compose est installé"
else
    echo "⚠️ Docker Compose n'est pas installé ou pas dans le PATH"
fi

# Test des prérequis Node.js
echo ""
echo "📦 Test 4: Vérification de Node.js..."
if ssh -i "$SSH_KEY" $SERVER_USER_HOST 'node --version' 2>/dev/null; then
    echo "✅ Node.js est installé"
else
    echo "⚠️ Node.js n'est pas installé"
fi

echo ""
echo "📦 Test 5: Vérification de npm..."
if ssh -i "$SSH_KEY" $SERVER_USER_HOST 'npm --version' 2>/dev/null; then
    echo "✅ npm est installé"
else
    echo "⚠️ npm n'est pas installé"
fi

# Test de l'espace disque
echo ""
echo "💾 Test 6: Vérification de l'espace disque..."
ssh -i "$SSH_KEY" $SERVER_USER_HOST 'df -h / | tail -1 | awk "{print \"Espace disponible: \" \$4 \" (\" \$5 \" utilisé)\"}"'

# Test des ports
echo ""
echo "🔌 Test 7: Vérification des ports..."
echo "Port 5000 (API):"
if ssh -i "$SSH_KEY" $SERVER_USER_HOST 'netstat -tuln | grep :5000' 2>/dev/null; then
    echo "⚠️ Port 5000 déjà utilisé"
else
    echo "✅ Port 5000 disponible"
fi

echo "Port 27017 (MongoDB):"
if ssh -i "$SSH_KEY" $SERVER_USER_HOST 'netstat -tuln | grep :27017' 2>/dev/null; then
    echo "⚠️ Port 27017 déjà utilisé"
else
    echo "✅ Port 27017 disponible"
fi

# Test de création de dossier
echo ""
echo "📁 Test 8: Test de création de dossier..."
if ssh -i "$SSH_KEY" $SERVER_USER_HOST 'mkdir -p /tmp/test-deploy && rm -rf /tmp/test-deploy'; then
    echo "✅ Permissions d'écriture OK"
else
    echo "❌ Problème de permissions d'écriture"
fi

echo ""
echo "📋 Résumé du test de connexion:"
echo "🌐 Serveur: $SERVER_IP"
echo "👤 Utilisateur: $SERVER_USER"
echo "🔑 Clé SSH: $SSH_KEY"
echo ""
echo "🚀 Si tous les tests sont verts, vous pouvez lancer le déploiement avec:"
echo "   ./deploy-remote.sh"
