# LitopiaFront

Le site [litopia.fr](https://litopia.fr) : Angular avec rendu côté serveur.

## Développer

```sh
npm ci
npm run images:generate   # une fois, puis à chaque nouvelle image
npm start                 # http://localhost:4200
```

Attention : `proxy.conf.json` envoie `/api` vers la production. Une connexion faite en développement touche les vraies données.

## L'archive

Le client de l'archive (`src/app/apis/archive-api`) est généré depuis sa documentation OpenAPI, jamais modifié à la main. Java est nécessaire.

```sh
npm run openAPIGenerator:archive                                   # depuis litopia.fr
npm run openAPIGenerator:archive:local -- <archive-publique.json>  # depuis un fichier, avant la mise en ligne
```

Le fichier s'obtient dans LitopiaArchive, avec `npm run openapi -- <dossier>/archive-publique.json`.

## Vérifier

```sh
npm run lint
npm run test:ci
npm run build:ssr
npm run serve:ssr         # http://localhost:4000
```

## Publier

Un tag `v*` poussé construit l'image `ghcr.io/litopiacommunity/litopia-front`. La version déployée se choisit dans le dépôt de l'infrastructure.
