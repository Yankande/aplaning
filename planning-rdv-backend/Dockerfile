# Utiliser l'image officielle Node.js LTS (Long Term Support)
FROM node:18-alpine AS base

# Définir le répertoire de travail
WORKDIR /app

# Installer des dépendances système nécessaires
RUN apk add --no-cache dumb-init

# Étape de construction
FROM base AS build

# Copier les fichiers de dépendances
COPY package*.json ./
COPY tsconfig.json ./

# Installer toutes les dépendances (dev et prod)
RUN npm ci

# Copier le code source
COPY src/ ./src/

# Construire l'application TypeScript
RUN npm run build

# Étape de production
FROM base AS production

# Créer un utilisateur non-root pour la sécurité
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer uniquement les dépendances de production
RUN npm ci --only=production && npm cache clean --force

# Copier les fichiers construits depuis l'étape de build
COPY --from=build /app/dist ./dist

# Changer la propriété des fichiers à l'utilisateur nodejs
RUN chown -R nodejs:nodejs /app

# Passer à l'utilisateur nodejs
USER nodejs

# Exposer le port de l'application
EXPOSE 5000

# Définir les variables d'environnement par défaut
ENV NODE_ENV=production
ENV PORT=5000

# Utiliser dumb-init pour gérer les signaux
ENTRYPOINT ["dumb-init", "--"]

# Commande de démarrage
CMD ["npm", "start"]
