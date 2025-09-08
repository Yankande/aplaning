# Script de déploiement PowerShell pour Planning RDV sur VPS
# Usage: .\deploy-remote-fixed.ps1 -SSHKey "C:\Users\votre-user\Documents\ma_cle.pem" -DeploymentPath "/root/planning-rdv"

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

Write-Host "🚀 Déploiement de $ProjectName vers $ServerHost`:$DeploymentPath" -ForegroundColor Green
Write-Host "🔑 Utilisation de la clé SSH: $SSHKey" -ForegroundColor Yellow

# Vérifier que la clé SSH existe
if (-not (Test-Path $SSHKey)) {
    Write-Host "❌ Erreur: La clé SSH '$SSHKey' n'existe pas!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📋 Instructions:" -ForegroundColor Yellow
    Write-Host "1. Placez votre clé SSH dans le dossier .ssh\" -ForegroundColor Yellow
    Write-Host "2. Renommez-la 'vps_key.pem' ou spécifiez le chemin:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Usage: .\deploy-remote-fixed.ps1 -SSHKey '.ssh\ma_cle.pem' -DeploymentPath '/root/planning-rdv'" -ForegroundColor Yellow
    Write-Host "Par défaut: .\deploy-remote-fixed.ps1 (utilise .ssh\vps_key.pem)" -ForegroundColor Yellow
    exit 1
}

# Créer l'archive du backend
Write-Host "📦 Création de l'archive backend..." -ForegroundColor Blue
Set-Location "planning-rdv-backend"

# Utiliser tar (disponible dans Windows 10+)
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

$DeployScript = @"
cd $DeploymentPath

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

# Construire le frontend
cd ../frontend/
echo "🔨 Construction du frontend..."
npm ci
npm run build

echo "✅ Déploiement terminé!"
echo "🌐 Backend: http://\$(hostname -I | awk '{print \$1}'):5000"
echo "📚 Documentation: http://\$(hostname -I | awk '{print \$1}'):5000/api-docs"
"@

ssh -i "$SSHKey" $ServerHost $DeployScript

# Nettoyer les fichiers locaux
Write-Host "🧹 Nettoyage des fichiers temporaires..." -ForegroundColor Blue
Remove-Item "backend-deploy.tar.gz" -ErrorAction SilentlyContinue
Remove-Item "frontend-deploy.tar.gz" -ErrorAction SilentlyContinue

Write-Host "🎉 Déploiement terminé avec succès!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Serveur: http://$ServerIP`:5000" -ForegroundColor Cyan
Write-Host "📚 Documentation: http://$ServerIP`:5000/api-docs" -ForegroundColor Cyan
Write-Host "🔧 Frontend build dans: $DeploymentPath/frontend/dist/" -ForegroundColor Cyan
Write-Host ""
Write-Host "Commandes utiles sur le serveur:" -ForegroundColor Yellow
Write-Host "  ssh -i `"$SSHKey`" $ServerHost 'cd $DeploymentPath/backend && docker-compose logs -f'" -ForegroundColor Gray
Write-Host "  ssh -i `"$SSHKey`" $ServerHost 'cd $DeploymentPath/backend && docker-compose ps'" -ForegroundColor Gray
Write-Host "  ssh -i `"$SSHKey`" $ServerHost 'cd $DeploymentPath/backend && docker-compose restart'" -ForegroundColor Gray
Write-Host "  ssh -i `"$SSHKey`" $ServerHost 'cd $DeploymentPath/backend && docker-compose down'" -ForegroundColor Gray
