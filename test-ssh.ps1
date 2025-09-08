# Script de test de connexion SSH PowerShell pour le VPS
# Usage: .\test-ssh.ps1 -SSHKey ".ssh\vps_key.pem"

param(
    [Parameter(Mandatory=$false)]
    [string]$SSHKey = ".ssh\vps_key.pem"
)

# Configuration
$ServerIP = "178.16.130.185"
$ServerUser = "root"
$ServerHost = "$ServerUser@$ServerIP"

Write-Host "🔐 Test de connexion SSH vers $ServerHost" -ForegroundColor Green
Write-Host "🔑 Utilisation de la clé: $SSHKey" -ForegroundColor Yellow

# Vérifier que la clé SSH existe
if (-not (Test-Path $SSHKey)) {
    Write-Host "❌ Erreur: La clé SSH '$SSHKey' n'existe pas!" -ForegroundColor Red
    Write-Host "Placez votre clé dans le dossier .ssh\ et nommez-la vps_key.pem" -ForegroundColor Yellow
    exit 1
}

# Test de connexion basique
Write-Host "🌐 Test 1: Connexion de base..." -ForegroundColor Blue
try {
    $result = ssh -i "$SSHKey" -o ConnectTimeout=10 -o BatchMode=yes $ServerHost 'echo "✅ Connexion SSH réussie!"'
    Write-Host $result -ForegroundColor Green
    Write-Host "✅ Test 1 réussi" -ForegroundColor Green
} catch {
    Write-Host "❌ Test 1 échoué - Vérifiez votre clé SSH et la connectivité réseau" -ForegroundColor Red
    exit 1
}

# Test des prérequis Docker
Write-Host ""
Write-Host "🐳 Test 2: Vérification de Docker..." -ForegroundColor Blue
try {
    $dockerVersion = ssh -i "$SSHKey" $ServerHost 'docker --version' 2>$null
    if ($dockerVersion) {
        Write-Host "✅ Docker est installé: $dockerVersion" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Docker n'est pas installé ou pas dans le PATH" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Erreur lors de la vérification de Docker" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🐳 Test 3: Vérification de Docker Compose..." -ForegroundColor Blue
try {
    $composeVersion = ssh -i "$SSHKey" $ServerHost 'docker-compose --version' 2>$null
    if ($composeVersion) {
        Write-Host "✅ Docker Compose est installé: $composeVersion" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Docker Compose n'est pas installé ou pas dans le PATH" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Erreur lors de la vérification de Docker Compose" -ForegroundColor Yellow
}

# Test des prérequis Node.js
Write-Host ""
Write-Host "📦 Test 4: Vérification de Node.js..." -ForegroundColor Blue
try {
    $nodeVersion = ssh -i "$SSHKey" $ServerHost 'node --version' 2>$null
    if ($nodeVersion) {
        Write-Host "✅ Node.js est installé: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Node.js n'est pas installé" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Erreur lors de la vérification de Node.js" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📦 Test 5: Vérification de npm..." -ForegroundColor Blue
try {
    $npmVersion = ssh -i "$SSHKey" $ServerHost 'npm --version' 2>$null
    if ($npmVersion) {
        Write-Host "✅ npm est installé: $npmVersion" -ForegroundColor Green
    } else {
        Write-Host "⚠️ npm n'est pas installé" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Erreur lors de la vérification de npm" -ForegroundColor Yellow
}

# Test de l'espace disque
Write-Host ""
Write-Host "💾 Test 6: Vérification de l'espace disque..." -ForegroundColor Blue
try {
    $diskSpace = ssh -i "$SSHKey" $ServerHost 'df -h / | tail -1 | awk "{print \"Espace disponible: \" $4 \" (\" $5 \" utilisé)\"}"'
    Write-Host $diskSpace -ForegroundColor Cyan
} catch {
    Write-Host "⚠️ Erreur lors de la vérification de l'espace disque" -ForegroundColor Yellow
}

# Test des ports
Write-Host ""
Write-Host "🔌 Test 7: Vérification des ports..." -ForegroundColor Blue
try {
    $port5000 = ssh -i "$SSHKey" $ServerHost 'netstat -tuln | grep :5000' 2>$null
    if ($port5000) {
        Write-Host "⚠️ Port 5000 déjà utilisé" -ForegroundColor Yellow
    } else {
        Write-Host "✅ Port 5000 disponible" -ForegroundColor Green
    }
    
    $port27017 = ssh -i "$SSHKey" $ServerHost 'netstat -tuln | grep :27017' 2>$null
    if ($port27017) {
        Write-Host "⚠️ Port 27017 déjà utilisé" -ForegroundColor Yellow
    } else {
        Write-Host "✅ Port 27017 disponible" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️ Erreur lors de la vérification des ports" -ForegroundColor Yellow
}

# Test de création de dossier
Write-Host ""
Write-Host "📁 Test 8: Test de création de dossier..." -ForegroundColor Blue
try {
    ssh -i "$SSHKey" $ServerHost 'mkdir -p /tmp/test-deploy && rm -rf /tmp/test-deploy'
    Write-Host "✅ Permissions d'écriture OK" -ForegroundColor Green
} catch {
    Write-Host "❌ Problème de permissions d'écriture" -ForegroundColor Red
}

Write-Host ""
Write-Host "📋 Résumé du test de connexion:" -ForegroundColor Magenta
Write-Host "🌐 Serveur: $ServerIP" -ForegroundColor Cyan
Write-Host "👤 Utilisateur: $ServerUser" -ForegroundColor Cyan
Write-Host "🔑 Clé SSH: $SSHKey" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 Si tous les tests sont verts, vous pouvez lancer le déploiement avec:" -ForegroundColor Green
Write-Host "   .\deploy-remote.ps1" -ForegroundColor Yellow
