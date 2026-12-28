# LitopiaFront

Le site [litopia.fr](https://litopia.fr) : Angular avec rendu côté serveur.

## Développer

```sh
npm ci
npm run images:generate   # une fois, puis à chaque nouvelle image
npm start                 # http://localhost:4200
```

Attention : `proxy.conf.json` envoie `/api` vers la production. Une connexion faite en développement touche les vraies données.

## Vérifier

```sh
npm run lint
npm run test:ci
npm run build:ssr
npm run serve:ssr         # http://localhost:4000
```

## Images des blocs

`/blocs/<identifiant>.svg` (par exemple `/blocs/oak_log.svg`) dessine un bloc comme dans l'inventaire du jeu. Le serveur du site prend les textures dans la carte en ligne (`BLUE_MAP_URL`), au premier besoin puis au plus une fois par jour : aucune texture n'est dans ce dépôt, et une nouvelle version de Minecraft est suivie dès que la carte l'est. Sans la carte, la page garde un cube de couleur ; c'est aussi le cas avec `npm start`, qui n'a pas cette route.

- `src/server/blocks/block-models.ts` : la forme et les textures de chaque bloc. Un bloc est faux ? C'est ici.
- `src/server/blocks/block-drawing.ts` : le dessin, l'ombre des faces et la teinte des plaines.

## Publier

Un tag `v*` poussé construit l'image `ghcr.io/litopiacommunity/litopia-front`. La version déployée se choisit dans le dépôt de l'infrastructure.
