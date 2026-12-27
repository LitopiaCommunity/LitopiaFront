# syntax=docker/dockerfile:1

# --- Dépendances : toutes (Angular CLI, sharp pour les images) ---
FROM node:22-bookworm-slim AS deps
WORKDIR /usr/src/app

COPY package.json package-lock.json .npmrc ./
# Le moteur de carte vient de GitHub Packages : le jeton n'est monté que pendant cette commande.
# En local : docker build --secret id=npmrc,src=$HOME/.npmrc .
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=true \
  npm ci --no-audit --no-fund

# --- Images responsives : plusieurs minutes, refaites seulement si une image change ---
FROM deps AS images
COPY tools/generate-images.mjs ./tools/
COPY src/assets/images ./src/assets/images
RUN npm run images:generate

# --- Build de l'application ---
FROM deps AS build
COPY . .
COPY --from=images /usr/src/app/src/assets/images/compressed ./src/assets/images/compressed
# "ng build" directement : "npm run build:ssr" regénérerait les images
RUN npm run ng -- build

# --- Étape finale : Node et le bundle SSR ---
# dist/LitopiaFront/server/server.mjs embarque express, compression et Angular :
# il démarre sans node_modules, l'image n'en contient donc pas.
FROM node:22-bookworm-slim

# wget sert au healthcheck d'EpiceaInfra (wget --no-verbose --tries=1 --spider)
RUN apt-get update \
  && apt-get install -y --no-install-recommends wget \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    PORT=4000
WORKDIR /usr/src/app

COPY --from=build /usr/src/app/dist ./dist

# Utilisateur sans privilèges fourni par l'image node ; les fichiers restent à root, en lecture seule pour lui
USER node

EXPOSE 4000
CMD ["node", "dist/LitopiaFront/server/server.mjs"]
