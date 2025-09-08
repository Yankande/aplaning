# Configuration de déploiement pour Planning RDV

## Informations du serveur
- **IP**: 178.16.130.185
- **Utilisateur**: root
- **Clé SSH**: .ssh/vps_key.pem (dans le projet)
- **Port SSH**: 22 (par défaut)

## Structure des clés SSH

```
📁 .ssh/
├── 🔑 vps_key.pem          # Votre clé SSH privée
├── 🔑 vps_key.pub          # Clé publique (optionnel)
└── 📋 README.md            # Instructions
```

⚠️ **Important**: Placez votre clé SSH dans le dossier `.ssh/` et renommez-la `vps_key.pem`

## Prérequis sur le serveur VPS

### 1. Installer Docker et Docker Compose
```bash
# Se connecter au serveur
ssh -i ~/Documents/ma_cle.pem root@178.16.130.185

# Mettre à jour le système
apt update && apt upgrade -y

# Installer Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Installer Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Vérifier l'installation
docker --version
docker-compose --version
```

### 2. Installer Node.js (pour le build du frontend)
```bash
# Installer Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Vérifier l'installation
node --version
npm --version
```

### 3. Configurer le firewall
```bash
# Autoriser les ports nécessaires
ufw allow 22    # SSH
ufw allow 80    # HTTP
ufw allow 443   # HTTPS
ufw allow 5000  # API Backend
ufw enable
```

## Utilisation des scripts de déploiement

### Test de connexion (RECOMMANDÉ en premier)

**Bash (Linux/Mac/WSL)**
```bash
chmod +x test-ssh.sh
./test-ssh.sh
```

**PowerShell (Windows)**
```powershell
.\test-ssh.ps1
```

### Déploiement

**Bash (Linux/Mac/WSL)**
```bash
# Donner les permissions d'exécution
chmod +x deploy-remote.sh

# Déployer (utilise automatiquement .ssh/vps_key.pem)
./deploy-remote.sh

# Ou spécifier une autre clé
./deploy-remote.sh .ssh/ma_cle.pem /root/planning-rdv
```

**PowerShell (Windows)**
```powershell
# Déployer (utilise automatiquement .ssh\vps_key.pem)
.\deploy-remote.ps1

# Ou spécifier une autre clé
.\deploy-remote.ps1 -SSHKey ".ssh\ma_cle.pem" -DeploymentPath "/root/planning-rdv"
```

## Structure sur le serveur après déploiement
```
/root/planning-rdv/
├── backend/                    # Backend avec Docker
│   ├── src/
│   ├── docker-compose.yml
│   ├── Dockerfile
│   └── .env
└── frontend/                   # Frontend buildé
    ├── src/
    ├── dist/                   # Build de production
    └── package.json
```

## Vérification post-déploiement

### 1. Vérifier les services Docker
```bash
ssh -i ~/Documents/ma_cle.pem root@178.16.130.185
cd /root/planning-rdv/backend
docker-compose ps
```

### 2. Vérifier les logs
```bash
docker-compose logs -f
```

### 3. Tester l'API
```bash
curl http://178.16.130.185:5000/api/health
```

### 4. Accéder à la documentation
Ouvrir dans le navigateur: http://178.16.130.185:5000/api-docs

## Commandes utiles

### Redémarrer l'application
```bash
ssh -i ~/Documents/ma_cle.pem root@178.16.130.185 'cd /root/planning-rdv/backend && docker-compose restart'
```

### Voir les logs en temps réel
```bash
ssh -i ~/Documents/ma_cle.pem root@178.16.130.185 'cd /root/planning-rdv/backend && docker-compose logs -f'
```

### Arrêter l'application
```bash
ssh -i ~/Documents/ma_cle.pem root@178.16.130.185 'cd /root/planning-rdv/backend && docker-compose down'
```

### Mettre à jour l'application
```bash
# Relancer le script de déploiement
./deploy-remote.sh ~/Documents/ma_cle.pem /root/planning-rdv
```

## Variables d'environnement importantes

Sur le serveur, éditer `/root/planning-rdv/backend/.env` :
```bash
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://admin:password123@mongodb:27017/planning_rdv?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-minimum-32-characters
CORS_ORIGIN=http://178.16.130.185:3000
```

## Sécurité

1. **Changer les mots de passe par défaut** dans `/root/planning-rdv/backend/docker-compose.yml`
2. **Configurer un secret JWT fort** dans `.env`
3. **Configurer CORS** pour votre domaine de production
4. **Utiliser HTTPS** en production avec un certificat SSL

## Sauvegarde

### Sauvegarder la base de données
```bash
ssh -i ~/Documents/ma_cle.pem root@178.16.130.185
cd /root/planning-rdv/backend
docker-compose exec mongodb mongodump --authenticationDatabase admin -u admin -p password123 --out /backup
```
