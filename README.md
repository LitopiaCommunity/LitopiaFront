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

Pour travailler avec des données de l'archive pas encore en ligne :

```sh
npm run local-archive -- <dossier>   # http://localhost:4341
npm run start:local-archive          # http://localhost:4200, dans un autre terminal
```

`<dossier>/v1/…` est servi sous `/api/archive/v1/…`. Ce qui n'est pas dans le dossier est lu sur litopia.fr, en lecture seule. Relancer `local-archive` après avoir ajouté des fichiers.

Avec le site construit : `API_BASE_PATH=http://localhost:4341 npm run serve:ssr`.

## Vérifier

```sh
npm run lint
npm run test:ci
npm run build:ssr
npm run serve:ssr         # http://localhost:4000
```

## Publier

Un tag `v*` poussé construit l'image `ghcr.io/litopiacommunity/litopia-front`. La version déployée se choisit dans le dépôt de l'infrastructure.
