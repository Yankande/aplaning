# Script de déploiement PowerShell pour Planning RDV sur VPS
param(
    [Parameter(Mandatory=$false)]
    [string]$SSHKey = ".ssh\vps_key.pem",
    
    [Parameter(Mandatory=$false)]
    [string]$DeploymentPath = "/root/planning-rdv"
)

# Configuration
$ServerIP = "178.16.130.185"
$ServerUser = "root"
$ServerHost = "$ServerUser@$ServerIP"
$ProjectName = "planning-rdv"

Write-Host "🚀 Déploiement de $ProjectName vers $ServerHost" -ForegroundColor Green
Write-Host "🔑 Utilisation de la clé SSH: $SSHKey" -ForegroundColor Yellow

# Vérifier que la clé SSH existe
if (-not (Test-Path $SSHKey)) {
    Write-Host "❌ Erreur: La clé SSH '$SSHKey' n'existe pas!" -ForegroundColor Red
    exit 1
}

# Créer l'archive du backend
Write-Host "📦 Création de l'archive backend..." -ForegroundColor Blue
Set-Location "planning-rdv-backend"
tar -czf "..\backend-deploy.tar.gz" --exclude="node_modules" --exclude="dist" --exclude=".env" --exclude="*.log" --exclude=".git" .
Set-Location ".."

# Créer l'archive du frontend
Write-Host "📦 Création de l'archive frontend..." -ForegroundColor Blue
Set-Location "planning-rdv-frontend"
tar -czf "..\frontend-deploy.tar.gz" --exclude="node_modules" --exclude="dist" --exclude="build" --exclude=".env" --exclude="*.log" --exclude=".git" .
Set-Location ".."

# Créer les dossiers sur le serveur
Write-Host "📤 Création des dossiers sur le serveur..." -ForegroundColor Blue
ssh -i "$SSHKey" $ServerHost "mkdir -p $DeploymentPath/backend $DeploymentPath/frontend"

# Transférer les fichiers vers le serveur
Write-Host "📤 Transfert du backend..." -ForegroundColor Blue
scp -i "$SSHKey" "backend-deploy.tar.gz" "${ServerHost}:$DeploymentPath/"

Write-Host "📤 Transfert du frontend..." -ForegroundColor Blue
scp -i "$SSHKey" "frontend-deploy.tar.gz" "${ServerHost}:$DeploymentPath/"

# Déployer sur le serveur
Write-Host "🎯 Déploiement sur le serveur..." -ForegroundColor Blue

$Commands = @(
    "cd $DeploymentPath",
    "tar -xzf backend-deploy.tar.gz -C backend/",
    "tar -xzf frontend-deploy.tar.gz -C frontend/", 
    "rm -f backend-deploy.tar.gz frontend-deploy.tar.gz",
    "cd backend/",
    "if [ ! -f .env ]; then cp .env.example .env; fi",
    "docker-compose down 2>/dev/null || true",
    "docker-compose up --build -d",
    "cd ../frontend/",
    "npm ci",
    "npm run build"
)

$DeployScript = $Commands -join '; '
ssh -i "$SSHKey" $ServerHost $DeployScript

# Nettoyer les fichiers locaux
Write-Host "🧹 Nettoyage des fichiers temporaires..." -ForegroundColor Blue
Remove-Item "backend-deploy.tar.gz" -ErrorAction SilentlyContinue
Remove-Item "frontend-deploy.tar.gz" -ErrorAction SilentlyContinue

Write-Host "🎉 Déploiement terminé avec succès!" -ForegroundColor Green
Write-Host "🌐 Serveur: http://$ServerIP" -ForegroundColor Cyan
Write-Host "📚 Documentation: http://$ServerIP/api-docs" -ForegroundColor Cyan
