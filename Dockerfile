# Étape de build
FROM node:26-alpine AS build-stage

# Installation explicite de pnpm@12 (même version qu'en CI et en local pour la compatibilité lockfile)
RUN npm install -g pnpm@12

WORKDIR /usr/src/app

# 1. Copier uniquement les fichiers de description pour exploiter le cache Docker des couches
COPY package.json pnpm-lock.yaml ./

# 2. Installer les dépendances en mode figé (cache réutilisé si le lockfile ne bouge pas)
RUN pnpm install --frozen-lockfile

# 3. Copier les sources (le .dockerignore exclut node_modules, dist, etc.)
COPY . .

# 4. Compiler l'application
RUN pnpm build

# Étape de production
FROM nginx:1.31-alpine AS production-stage

# Lie le package ghcr.io à ce dépôt (droits GITHUB_TOKEN, page du package)
LABEL org.opencontainers.image.source="https://github.com/kqesar/calculateur-cuisson"

# Nettoyage du répertoire par défaut Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copie des artefacts de build
COPY --from=build-stage /usr/src/app/dist /usr/share/nginx/html

# Copie de la configuration Nginx optimisée
COPY .nginx.conf /etc/nginx/conf.d/default.conf

# Healthcheck natif pour vérifier le statut de Nginx
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
