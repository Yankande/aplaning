# 📅 Planning RDV - Backend API

Une application fullstack moderne de gestion de rendez-vous inspirée de France Visa, avec backend Node.js/Express/MongoDB et frontend React/TypeScript.

## 🚀 Fonctionnalités

- **Authentification JWT** - Inscription, connexion, refresh tokens
- **Gestion des utilisateurs** - Rôles (CLIENT, OPERATEUR, ADMIN)
- **Types de rendez-vous** - Configuration flexible avec formulaires dynamiques
- **Gestion des rendez-vous** - CRUD complet avec créneaux automatiques
- **Notifications email** - Confirmations et rappels automatiques
- **API RESTful** - Documentation complète avec Swagger
- **Sécurité avancée** - Rate limiting, validation, sanitisation
- **Base de données** - MongoDB avec Mongoose ODM
- **Base de données MongoDB** - Modèles optimisés avec indexes
- **Sécurité** - Rate limiting, CORS, helmet, validation
- **TypeScript** - Code typé et maintenable

## 📋 Prérequis

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB (local ou distant)

## 🛠️ Installation

```bash
# Installation des dépendances
npm install

# Configuration de l'environnement
cp .env.example .env
# Éditer .env avec vos paramètres

# Compilation TypeScript
npm run build

# Peuplement de la base de données (optionnel)
npm run seed
```

## 🚦 Démarrage

```bash
# Développement avec rechargement automatique
npm run dev

# Production
npm start

# Compilation en mode watch
npm run watch
```

## 🔧 Variables d'environnement

Créer un fichier `.env` à la racine du projet :

```env
# Base de données
MONGODB_URI=mongodb://178.16.130.185:27017/yangaexpress

# JWT
JWT_SECRET=votre_secret_jwt_très_sécurisé
JWT_REFRESH_SECRET=votre_secret_refresh_très_sécurisé
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Email (développement - Ethereal)
EMAIL_TEST_USER=ethereal.user@ethereal.email
EMAIL_TEST_PASS=ethereal.pass

# Email (production)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=votre.email@gmail.com
SMTP_PASS=votre_mot_de_passe_app
EMAIL_FROM=noreply@votre-domaine.com

# Frontend
FRONTEND_URL=http://localhost:5173

# Serveur
PORT=5000
NODE_ENV=development
```

## 🗄️ Structure de la base de données

### Collections

- **users** - Utilisateurs avec authentification
- **typerendezvouss** - Types de RDV configurables
- **rendezvous** - Rendez-vous avec créneaux

### Données de test

Le script `npm run seed` crée automatiquement :

- 4 utilisateurs de test (admin, opérateur, 2 clients)
- 4 types de rendez-vous
- 3 rendez-vous d'exemple

**Comptes de test :**
- Admin : `admin@planning.com` / `Admin123!`
- Opérateur : `operateur@planning.com` / `Opera123!`
- Client 1 : `client1@example.com` / `Client123!`
- Client 2 : `client2@example.com` / `Client123!`

## 📖 API Endpoints

### 🔐 Authentification

```http
POST /api/auth/register          # Inscription
POST /api/auth/login             # Connexion
POST /api/auth/refresh-token     # Rafraîchir le token
POST /api/auth/logout            # Déconnexion
GET  /api/auth/me                # Profil utilisateur
PUT  /api/auth/profile           # Modifier le profil
PUT  /api/auth/change-password   # Changer le mot de passe
POST /api/auth/forgot-password   # Mot de passe oublié
POST /api/auth/reset-password    # Réinitialiser le mot de passe
GET  /api/auth/verify-email/:token # Vérifier l'email
```

### 📅 Types de rendez-vous

```http
GET    /api/types-rdv            # Liste des types
POST   /api/types-rdv            # Créer un type (admin)
GET    /api/types-rdv/:id        # Détails d'un type
PUT    /api/types-rdv/:id        # Modifier un type (admin)
DELETE /api/types-rdv/:id        # Supprimer un type (admin)
PATCH  /api/types-rdv/:id/toggle-actif # Activer/Désactiver (admin)
PUT    /api/types-rdv/reorganiser # Réorganiser l'ordre (admin)
```

### 📝 Rendez-vous

```http
GET    /api/rdv                  # Liste avec filtres
POST   /api/rdv                  # Créer un RDV
GET    /api/rdv/:id              # Détails d'un RDV
PUT    /api/rdv/:id              # Modifier un RDV
PATCH  /api/rdv/:id/annuler      # Annuler un RDV
GET    /api/rdv/creneaux-disponibles # Créneaux libres
GET    /api/rdv/statistiques     # Statistiques (admin)
```

### 🏥 Système

```http
GET /health                      # Status du serveur
GET /                           # Page d'accueil API
```

## 🔍 Exemples d'utilisation

### Inscription

```bash
curl -X POST http://localhost:5000/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "test@example.com",
    "motDePasse": "Test123!",
    "nom": "Doe",
    "prenom": "John",
    "telephone": "0123456789"
  }'
```

### Connexion

```bash
curl -X POST http://localhost:5000/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "test@example.com",
    "motDePasse": "Test123!"
  }'
```

### Créer un rendez-vous

```bash
curl -X POST http://localhost:5000/api/rdv \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -d '{
    "typeRdv": "TYPE_ID",
    "dateHeure": "2024-12-25T10:00:00.000Z",
    "informationsClient": {
      "nom": "Client",
      "prenom": "Test",
      "email": "client@test.com",
      "telephone": "0123456789"
    },
    "notes": "Premier rendez-vous"
  }'
```

### Obtenir les créneaux disponibles

```bash
curl "http://localhost:5000/api/rdv/creneaux-disponibles?date=2024-12-25&typeRdv=TYPE_ID"
```

## 🛡️ Sécurité

- **Authentification JWT** avec tokens d'accès et de refresh
- **Hachage bcrypt** pour les mots de passe (salt 12)
- **Rate limiting** pour prévenir les attaques
- **Validation Joi** pour toutes les entrées
- **CORS configuré** pour le frontend
- **Helmet** pour la sécurité des headers
- **Sanitisation** des données utilisateur

## 🎯 Horaires et créneaux

### Horaires par défaut
- **Ouverture :** 8h00 - 18h00
- **Pause déjeuner :** 12h00 - 14h00
- **Créneaux :** Toutes les 15 minutes
- **Jours ouvrés :** Lundi à vendredi

### Logique des créneaux
- Génération automatique des créneaux disponibles
- Évitement des conflits de réservation
- Vérification des heures d'ouverture
- Support des durées variables par type de RDV

## 📬 Notifications email

- **Confirmation d'inscription** avec lien de vérification
- **Confirmation de rendez-vous** avec détails
- **Rappels** 24h avant le RDV
- **Reset de mot de passe** sécurisé
- **Templates HTML** responsive

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Tests en mode watch
npm run test:watch

# Tests avec couverture
npm run test:coverage
```

## 📊 Monitoring

Le serveur expose plusieurs endpoints de monitoring :

- `/health` - Status de santé avec infos base de données
- Logs structurés avec niveaux
- Métriques de performance des requêtes
- Suivi des erreurs et exceptions

## 🚀 Déploiement

### Développement

```bash
npm run dev
# Serveur accessible sur http://localhost:5000
```

### Production

```bash
npm run build
npm start
# Ou utiliser PM2, Docker, etc.
```

### Variables d'environnement production

```env
NODE_ENV=production
MONGODB_URI=mongodb://votre-serveur-mongo/production-db
JWT_SECRET=secret-très-sécurisé-en-production
# ... autres variables
```

## 🤝 Contribution

1. Fork du projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit des changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

- **Documentation API :** [http://localhost:5000](http://localhost:5000)
- **Issues GitHub :** Pour signaler des bugs
- **Email :** support@planning-app.com

---

## 🔄 Changelog

### v1.0.0 (2024-12-19)
- ✅ API d'authentification complète
- ✅ Gestion des types de rendez-vous
- ✅ CRUD des rendez-vous
- ✅ Système de créneaux automatique
- ✅ Notifications email
- ✅ Base de données MongoDB
- ✅ Sécurité et validation
- ✅ Documentation API

---

**Made with ❤️ by the Planning App Team**
