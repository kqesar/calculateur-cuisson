# Étape de build
FROM node:20-alpine AS build-stage

# Activation de Corepack pour utiliser la version native et rapide de pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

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
FROM nginx:1.27-alpine AS production-stage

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
