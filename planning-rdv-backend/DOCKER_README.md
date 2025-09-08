# 🐳 Configuration Docker - Planning RDV Backend

Ce projet inclut une configuration Docker complète pour faciliter le déploiement et le développement.

## 🚀 Démarrage Rapide

### Prérequis
- Docker et Docker Compose installés
- Port 5000 disponible pour l'API
- Port 27017 disponible pour MongoDB

### Production

1. **Cloner le projet et naviguer dans le dossier**
```bash
cd planning-rdv-backend
```

2. **Configurer les variables d'environnement**
```bash
cp .env.example .env
# Modifiez le fichier .env avec vos valeurs
```

3. **Démarrer avec Docker Compose**
```bash
docker-compose up -d
```

4. **Vérifier le déploiement**
```bash
docker-compose ps
docker-compose logs -f backend
```

### Développement

Pour le développement avec hot reload :

```bash
docker-compose -f docker-compose.dev.yml up -d
```

## 📋 Services Disponibles

| Service | URL | Description |
|---------|-----|-------------|
| API Backend | http://localhost:5000 | API REST principale |
| Documentation Swagger | http://localhost:5000/api-docs | Documentation API interactive |
| MongoDB | localhost:27017 | Base de données |
| Nginx (optionnel) | http://localhost:80 | Reverse proxy |

## 🔧 Commandes Utiles

### Gestion des conteneurs
```bash
# Démarrer les services
docker-compose up -d

# Arrêter les services
docker-compose down

# Redémarrer les services
docker-compose restart

# Voir les logs
docker-compose logs -f

# Voir l'état des services
docker-compose ps
```

### Gestion de la base de données
```bash
# Sauvegarder la base de données
docker exec planning-rdv-mongo mongodump --authenticationDatabase admin -u admin -p password123 --out /backup

# Restaurer une sauvegarde
docker exec planning-rdv-mongo mongorestore --authenticationDatabase admin -u admin -p password123 /backup
```

### Développement
```bash
# Mode développement avec hot reload
docker-compose -f docker-compose.dev.yml up -d

# Accéder au conteneur pour déboguer
docker exec -it planning-rdv-backend-dev sh

# Voir les logs en temps réel
docker-compose -f docker-compose.dev.yml logs -f backend-dev
```

## 🏗️ Structure des Fichiers Docker

```
📁 planning-rdv-backend/
├── 🐳 Dockerfile                 # Image de production
├── 🐳 Dockerfile.dev            # Image de développement
├── 🐳 docker-compose.yml        # Services de production
├── 🐳 docker-compose.dev.yml    # Services de développement
├── 🐳 .dockerignore            # Fichiers à ignorer
├── ⚙️ .env.example             # Exemple de configuration
├── 🚀 deploy.sh                # Script de déploiement
└── 📁 docker/
    ├── 🔧 nginx.conf           # Configuration Nginx
    └── 🗄️ mongo-init.js        # Initialisation MongoDB
```

## 🔐 Sécurité

### Variables d'environnement importantes
- `JWT_SECRET`: Clé secrète pour les tokens JWT (minimum 32 caractères)
- `MONGODB_URI`: URI de connexion MongoDB avec authentification
- `CORS_ORIGIN`: Origine autorisée pour CORS

### Bonnes pratiques
- Changez tous les mots de passe par défaut
- Utilisez des secrets forts pour JWT
- Configurez CORS correctement pour votre domaine
- Activez HTTPS en production

## 🚀 Déploiement en Production

### Avec le script automatique
```bash
chmod +x deploy.sh
./deploy.sh
```

### Manuel
```bash
# 1. Configurer l'environnement
cp .env.example .env
# Éditez .env avec vos valeurs de production

# 2. Construire et démarrer
docker-compose up --build -d

# 3. Vérifier
docker-compose ps
curl http://localhost:5000/api/health
```

## 🐛 Dépannage

### Problèmes courants

**Le backend ne démarre pas**
```bash
# Vérifier les logs
docker-compose logs backend

# Vérifier la configuration
docker-compose config
```

**Problème de connexion MongoDB**
```bash
# Vérifier MongoDB
docker-compose logs mongodb

# Tester la connexion
docker exec -it planning-rdv-mongo mongo -u admin -p password123 --authenticationDatabase admin
```

**Problème de ports**
```bash
# Vérifier les ports utilisés
netstat -tulpn | grep :5000
netstat -tulpn | grep :27017

# Modifier les ports dans docker-compose.yml si nécessaire
```

### Logs et monitoring

```bash
# Logs détaillés
docker-compose logs --tail=100 -f

# Utilisation des ressources
docker stats

# Informations sur les conteneurs
docker inspect planning-rdv-backend
```

## 📊 Monitoring et Health Checks

Le backend inclut un endpoint de health check :
```bash
curl http://localhost:5000/api/health
```

Pour un monitoring avancé, vous pouvez ajouter des services comme Prometheus et Grafana au docker-compose.

## 🔄 Mise à jour

```bash
# Arrêter les services
docker-compose down

# Mettre à jour le code
git pull

# Reconstruire et redémarrer
docker-compose up --build -d
```

---

Pour plus d'informations sur l'API, consultez la documentation Swagger à l'adresse : http://localhost:5000/api-docs
