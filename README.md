# LitopiaFront

Le site [litopia.fr](https://litopia.fr) : Angular avec rendu côté serveur.

## Développer

Le moteur de la carte 3D (`@litopiacommunity/bluemap-…`) est sur GitHub Packages, qui demande un jeton même pour lire. Une seule fois, avec un jeton GitHub « classic » qui a le droit `read:packages` :

```sh
npm login --scope=@litopiacommunity --auth-type=legacy --registry=https://npm.pkg.github.com
```

Le jeton reste dans le `.npmrc` du dossier personnel, jamais dans celui du dépôt.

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

`<dossier>` est celui qu'écrit `npm run vues` dans LitopiaArchive. `<dossier>/v1/…` est servi sous `/api/archive/v1/…`. Ce qui n'est pas dans le dossier est lu sur litopia.fr, en lecture seule. Relancer `local-archive` après avoir ajouté des fichiers.

`<dossier>/v1/pages/circles.json` doit y être pour `check-site` : c'est lui qui dit à la page d'un lieu ce qui l'entoure. Avec `start:local-archive`, cette page ne montre que ce que le lieu contient directement : seul le site construit (`npm run serve:ssr`) calcule `/arborescences/<monde>.json`.

La frise avancée (`/chroniques/frise/avancee`) lit de même `/frise/liens.json`, que le site construit tire des fichiers `events.json` et `pages/players.json` de l'archive : sans lui, elle s'affiche, mais sans recherche de joueurs, de groupes ni de lieux, et sans « Ne garder que ça ».

Avec le site construit : `API_BASE_PATH=http://localhost:4341 npm run serve:ssr`.

### Les têtes et les corps des joueurs

Ils viennent de l'archive (`/api/archive/skins/<uuid>/…`), qui garde les skins et les dessine elle-même. Aucun autre site n'est appelé. Leurs adresses s'écrivent avec `playerHeadFile()` et `playerBodyFile()`, dans `src/app/archive/archive-file.ts` ; `<app-player-head>` montre l'initiale du pseudo si l'image ne vient pas.

Tant que ces adresses ne sont pas en production (LitopiaArchive 0.12.0 pour les capes), il faut une archive locale pour les voir :

```sh
ARCHIVE_SERVIR_PUBLIC=1 PORT=4340 npm run dev                      # dans LitopiaArchive
npm run local-archive -- <dossier> --skins http://127.0.0.1:4340   # ici
```

L'archive met jusqu'à une minute à démarrer. Sa première recherche de skins (`npm run skins`) demande le réseau ; ensuite, ceux qu'elle garde suffisent.

### Les tailles des images

L'archive sert chaque image en plusieurs largeurs, en AVIF, WebP et JPEG (`/api/archive/images/<id>/<version>/<largeur>.<format>`, LitopiaArchive 0.12.0). Le navigateur prend la bonne.

- `<app-archive-image [image]="fiche" sizes="320px" />` montre l'image d'une fiche, d'un média ou d'un événement. `sizes` est la largeur à laquelle elle est **dessinée** : une capture 16/9 qui remplit un cadre 4/3 l'est 1,33 fois plus large que lui.
- `<app-picture-content-delivery>` est le `<picture>` lui-même : `name` pour une image du site, `[picture]` pour une autre (`injectArchivePicture()` pour l'archive).
- Quand l'archive n'annonce pas de tailles, ou qu'une taille ne répond pas, la vignette est montrée.

En développement, les tailles viennent d'une archive locale, comme les têtes : `npm run local-archive -- <dossier> --images http://127.0.0.1:4340`.

### Les cartes 3D

`src/app/map/` montre les mondes des saisons passées avec le moteur BlueMap. Leurs tuiles viennent de `https://bluemap.litopia.fr/archive/`, qui n'accepte que litopia.fr et `http://localhost:4321` : en développement, `ng serve` et `local-archive` les relaient sous `/bluemap-archive/`. Avec le site construit, ajouter `MAP_ARCHIVE_URL=http://localhost:4341/bluemap-archive`.

- `<app-place-map [views] [poster] [name]>` montre un lieu : son image, puis la 3D à la demande. `start="auto"` la lance seule sur un ordinateur, après un premier geste.
- Avec `start="auto"` ou `"now"`, un lieu ne s'ouvre seul qu'une fois : après une panne ou « Revenir à l’image » (la croix), il faut en choisir un autre, ou cliquer.
- La boussole donne la caméra au visiteur. `<app-gesture-hint>` lui dit alors les gestes, **à chaque fois**, et s'efface dès qu'il a bougé la carte ; rien n'est retenu d'une fois à l'autre.
- Dans l'Atlas, la carte prend toute la fenêtre sous la navigation principale (`?ecran=plein`) dès qu'elle s'ouvre, sur téléphone comme sur ordinateur : au milieu de la page, ni le doigt ni la molette ne peuvent à la fois faire défiler et bouger la carte. La croix, Échap et « Précédent » rendent la page à sa place. Sur un ordinateur où la carte s'ouvre seule, elle ne s'agrandit pas pour qui l'a déjà réduite, lit plus bas ou revient par l'historique.
- Ce plein écran sert à toute page : `injectWholeWindow({ name, focus, onChange, closeOnEscape, isPossible })` (`src/app/layout/whole-window.ts`) tient l'adresse, l'historique, le défilement, Échap et le focus. La page garde sa mise en place, avec `whole-window.box` et `whole-window.own-gestures` (`_whole-window.scss`), rend `inert` ce qui reste derrière, et change ses paramètres d'adresse par `navigate()`. `BrowserFullScreen` y ajoute l'écran entier du navigateur.
- Les cercles (`/lieux/cercles`) s'en servent aussi : d'eux-mêmes sur téléphone, où un doigt ne peut pas à la fois faire défiler la page et les déplacer ; par « Agrandir » sur ordinateur. La vue 3D d'un lieu s'ouvre alors par-dessus (`?vue=3d`, `<app-place-map immersed>`) et a sa propre étape dans l'historique (`navigate(…, { isStep: true })`, puis `closeStep()`) : « Précédent » ne ferme qu'elle.
- La croix et Échap valent refus : la vue ne s'agrandit plus d'elle-même pendant la visite, jusqu'à ce qu'on le redemande. « Précédent » n'en est pas un : la page se rouvre en grand la fois suivante.
- Le moteur (1,3 Mo) n'est chargé qu'à la première carte ouverte. Une seule carte vit à la fois.
- Le toit du Nether a trois affichages (`?toit=bati|plein|masque`), sur la même carte : seules ses tuiles détaillées changent de source (`engine/roof-sources.ts`), et la vue de loin reste celle de la carte sans le toit. « Constructions du toit » cache la roche d’après la liste de `engine/roof-textures.ts` ; une saison avec des mods peut y avoir la sienne.
- `MAP_3D=off` (ou `false`, `0`, `no`) éteint toutes les cartes 3D : les images restent.
- Une page cachée du menu (`isHidden`, dans `navigation.ts`) n'est pas dans le plan du site non plus.

### Les personnages en 3D : dieux et cadeaux

`src/app/characters/` fait vivre un joueur par-dessus son image, avec son skin et sa cape. Il sert deux fois : la rangée des dieux de `/membres` (`src/app/pages/membres/gods/`) et la fiche des trente joueurs les plus présents dans l'archive (`src/app/pages/membre/gift/`).

- La page n'a que des images. three.js n'arrive qu'après : sur ordinateur, dès que le visiteur regarde et bouge ; ailleurs, quand il touche le bouton ou le joueur. `character-show.ts` tient cette règle, pour les deux.
- `animation/` n'a que des nombres (poses, images clés, cape, particules) ; `animation/toolbox/` a les gestes et les accessoires courants ; `stage/` est le seul dossier qui importe three.
- **Une histoire par fichier**, téléchargée seule. Elle raconte un fait vrai de l'archive : dire lequel, avec sa fiche. Ses accessoires et ses particules sont à côté d'elle.
- **Ajouter un dieu** : une animation dans `gods/animations/`, son compte dans `god-list.ts`, puis une ligne dans `god-stories.ts`. Sans cela, il salue.
- **Ajouter un cadeau** : un fichier dans `gift/animations/`, son compte dans `gifted-players.ts`, puis une ligne dans `gifts.ts`.
- `src/testing/story-rules.ts` vérifie les règles communes à toutes les histoires : durée, cadre, étiquette, particules.
- `god-list.ts` dit aussi l'ordre de la rangée, et qui y reste comme ancien dieu quel que soit son rôle sur le site. Un nouveau dieu se place avant les anciens.
- Le skin, la carrure et la cape viennent de l'archive (`skin.png`, `outfit.json`, `cape.png`). Une archive d'avant les capes les montre sans cape.

### Les pages de l'archive

`src/app/archive/` contient ce que toutes les fiches partagent ; `src/app/pages/` a un dossier par page.

- Une page lit une seule vue, avec `injectFichePage()` ou `injectListPage()`. Elles s'occupent aussi du code HTTP et des balises pour les moteurs.
- Une vue ne donne que des identifiants. Sa table `refs` dit leur nom et leur adresse : `refsOf(view.players, refTable(view.refs))`.
- `<app-fiche-layout>` est le cadre d'une page. Son sommaire se fait seul, à partir des `<app-fiche-section>`.
- Une nouvelle saison, un nouveau type de lieu ou de groupe : régénérer le client et publier le site avant l'archive. D'ici là, le site écrit « Lieu », « Groupe » ou le nom de la saison.
- **Le style des fiches se règle à deux endroits** : les couleurs dans `src/styles.scss` (`card-soft`, `card-shadow`, `gold`, `link-…`), les formes (panneau, carte, bouton, texte sur une image) dans `src/app/archive/_surfaces.scss`.
- Avec `[banner]`, une fiche s'ouvre sur une grande image et ses sections prennent toute la largeur. Sans lui, l'infobox et le sommaire restent à droite.
- Un lien ouvre un aperçu au survol et au clavier s'il reçoit une `FicheRef` entière : `<app-fiche-link [fiche]="ref" />`, ou `[appFichePreview]="ref"` sur un `<a>`.
- Un texte court de l'archive passe par `typeset()` : apostrophes courbes et espaces insécables.
- Une adresse s'écrit avec `fichePath()`, un texte de l'archive s'affiche avec `<app-rich-text>`.
- De vraies vues, une riche et une pauvre par type, sont dans `src/testing/archive/views.ts` pour les tests.

## Vérifier

```sh
npm run lint
npm run test:ci
npm run build:ssr
npm run check-site        # contrôle le site construit, sans réseau
npm run serve:ssr         # http://localhost:4000
```

`check-site` vérifie les codes de réponse, que les images viennent toutes de notre site ou de l'archive, les redirections, le cache, les sitemaps, et ce que répond le site quand l'API est coupée. Il lit les données d'essai de `src/testing/archive` ; `npm run check-site -- <dossier> --sitemap` contrôle toutes les pages avec d'autres données, et `--archive http://127.0.0.1:4340` demande aussi à une archive locale les tailles d'images, les skins et les capes. Il prend cinq ports à partir de 4351, ou de `PORT`.

## Le serveur

`server.ts` assemble les modules de `src/server/`. `ng serve` ne passe pas par lui : pour les essayer, il faut le site construit.

- **Index de l'archive** : `search.json`, gardé en mémoire et relu quand il change (vérifié toutes les 5 minutes, avec son ETag).
- **Adresses** : barre finale, barres répétées et paramètres « ;a=1 » sont retirés, dans la même 301 que ci-dessous.
- **Redirections** : une ancienne adresse, un identifiant seul ou un pseudo mènent en une 301 à l'adresse de la fiche.
- **Cache** : une page rendue sert 10 minutes, ou jusqu'au prochain changement de l'index. Un texte modifié dans l'archive peut donc attendre 10 minutes. L'en-tête `X-Page-Cache` dit si elle en vient. Le serveur ne voit donc jamais les paramètres (`?…`) : ils ne s'appliquent que dans le navigateur.
- **Panne** : une page qui n'a pas pu lire l'API répond 503, jamais 404, et n'est pas gardée. Une page qui échoue pendant le rendu répond 500, et l'erreur est dans le journal. Si l'archive ne répond pas du tout et que l'index n'a jamais été lu, une fiche attend deux délais de 5 secondes.
- **Sitemaps** : `/sitemap.xml` et `/sitemaps/<type>.xml`, écrits depuis l'index.

## Publier

Un tag `v*` poussé construit l'image `ghcr.io/litopiacommunity/litopia-front`. La version déployée se choisit dans le dépôt de l'infrastructure.
