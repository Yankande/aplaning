# Guide de déploiement pour aplanning.eu

## Configuration DNS requise

Voici la configuration DNS nécessaire pour votre domaine **aplanning.eu** :

### Enregistrements A/CNAME à créer :

```
# Frontend (application principale)
aplanning.eu                -> Votre serveur web (ex: 1.2.3.4)
www.aplanning.eu           -> aplanning.eu (CNAME)

# Backend API
api.aplanning.eu           -> Votre serveur backend (ex: 1.2.3.5)

# Sous-domaines fonctionnels (optionnel)
operator.aplanning.eu      -> aplanning.eu (CNAME)
admin.aplanning.eu         -> aplanning.eu (CNAME)
staging.aplanning.eu       -> Votre serveur de test (CNAME)
api-staging.aplanning.eu   -> Votre serveur de test (CNAME)
```

## 1. Déploiement Frontend

### Build de production :
```bash
cd planning-rdv-frontend
npm run build
```

### Structure à déployer :
```
aplanning.eu/
├── dist/               # Contenu du build Vite
│   ├── index.html
│   ├── assets/
│   └── ...
```

### Configuration serveur web (Nginx) :
```nginx
server {
    listen 80;
    listen 443 ssl;
    server_name aplanning.eu www.aplanning.eu;
    
    # Configuration SSL
    ssl_certificate /path/to/aplanning.eu.crt;
    ssl_certificate_key /path/to/aplanning.eu.key;
    
    root /var/www/aplanning.eu/dist;
    index index.html;
    
    # Support SPA (Single Page Application)
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache statique
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 2. Déploiement Backend

### Build et lancement :
```bash
cd planning-rdv-backend
npm run build
npm start
```

### Configuration serveur (Nginx reverse proxy) :
```nginx
server {
    listen 80;
    listen 443 ssl;
    server_name api.aplanning.eu;
    
    # Configuration SSL
    ssl_certificate /path/to/aplanning.eu.crt;
    ssl_certificate_key /path/to/aplanning.eu.key;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 3. Base de données

Votre MongoDB est déjà configurée sur `178.16.130.185:27017`.

### Sauvegarde recommandée :
```bash
mongodump --host 178.16.130.185:27017 --db yangaexpress --out backup/
```

## 4. Variables d'environnement importantes

### À modifier ABSOLUMENT en production :

1. **JWT Secrets** dans `.env.production` :
   ```bash
   JWT_SECRET=votre_secret_ultra_securise_unique
   JWT_REFRESH_SECRET=votre_refresh_secret_ultra_securise_unique
   ```

2. **Email configuration** :
   ```bash
   EMAIL_USER=noreply@aplanning.eu
   EMAIL_PASS=mot_de_passe_application_gmail
   ```

## 5. Certificats SSL

### Option 1 : Let's Encrypt (gratuit)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d aplanning.eu -d www.aplanning.eu -d api.aplanning.eu
```

### Option 2 : Certificat payant
Installez votre certificat SSL dans :
- `/etc/ssl/certs/aplanning.eu.crt`
- `/etc/ssl/private/aplanning.eu.key`

## 6. Processus de déploiement

### Script de déploiement automatique :
```bash
#!/bin/bash
# deploy.sh

echo "🚀 Déploiement aplanning.eu"

# Frontend
echo "📦 Build frontend..."
cd planning-rdv-frontend
npm ci
npm run build
sudo rsync -av --delete dist/ /var/www/aplanning.eu/

# Backend
echo "🔧 Build backend..."
cd ../planning-rdv-backend
npm ci
npm run build
pm2 reload aplanning-api

echo "✅ Déploiement terminé !"
```

## 7. Monitoring et logs

### PM2 pour le backend :
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### Logs à surveiller :
- `/var/log/nginx/access.log`
- `/var/log/nginx/error.log`
- Logs PM2 : `pm2 logs`

## 8. Tests post-déploiement

### Vérifications :
```bash
# Test API
curl https://api.aplanning.eu/health

# Test frontend
curl https://aplanning.eu

# Test HTTPS
curl -I https://aplanning.eu
```

## 9. URLs finales

Une fois déployé, votre application sera accessible sur :

- **Frontend principal** : https://aplanning.eu
- **API Backend** : https://api.aplanning.eu
- **Documentation API** : https://api.aplanning.eu/api-docs
- **Interface Opérateur** : https://aplanning.eu/operateur
- **Interface Admin** : https://aplanning.eu/admin

## 10. Maintenance

### Mise à jour :
```bash
git pull origin main
./deploy.sh
```

### Backup automatique :
```bash
# Crontab : backup quotidien à 2h du matin
0 2 * * * mongodump --host 178.16.130.185:27017 --db yangaexpress --out /backup/$(date +\%Y\%m\%d)/
```
