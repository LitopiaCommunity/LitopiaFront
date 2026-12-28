/**
 * Remplace l'API de production pendant le développement : les fichiers du dossier donné
 * sont servis sous /api/archive/, tout le reste de /api/ vient de litopia.fr.
 *
 * Il ne peut rien écrire en production : seules les lectures (GET et HEAD) sont relayées,
 * et sans les cookies du navigateur.
 *
 * /bluemap-archive/ relaie de même les cartes 3D des saisons passées : leur serveur n'accepte que
 * litopia.fr. Site construit : MAP_ARCHIVE_URL=http://localhost:4341/bluemap-archive.
 * /bluemap-live/ relaie la carte du serveur ouvert et les joueurs en ligne, qui n'ont pas d'en-tête CORS :
 * BLUE_MAP_URL=http://localhost:4341/bluemap-live.
 *
 *   node tools/local-archive.mjs <dossier>             http://localhost:4341 (ou PORT)
 *   node tools/local-archive.mjs <dossier> --offline   sans réseau : une archive réduite au dossier,
 *                                                      un site qui n'a qu'un membre
 *   node tools/local-archive.mjs <dossier> --skins http://127.0.0.1:4340
 *                                                      têtes et corps dessinés par une archive locale,
 *                                                      au lieu de celle de production
 *   node tools/local-archive.mjs <dossier> --images http://127.0.0.1:4340
 *                                                      de même pour les tailles des images (/images/…)
 */
import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { get } from "node:https";
import { join, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { parseArgs } from "node:util";

const PRODUCTION = "https://litopia.fr";
const ARCHIVE_PREFIX = "/api/archive/";
const SKINS_PREFIX = ARCHIVE_PREFIX + "skins/";
const IMAGES_PREFIX = ARCHIVE_PREFIX + "images/";
/** Les serveurs de cartes, selon le début de l'adresse demandée ici. */
const MAP_SERVERS = {
  "/bluemap-archive/": "https://bluemap.litopia.fr/archive/",
  "/bluemap-live/": "https://bluemap.litopia.fr/",
};
const RELAYED_REQUEST_HEADERS = ["accept", "if-none-match", "range"];
const RELAYED_RESPONSE_HEADERS = [
  "accept-ranges",
  "content-length",
  "content-range",
  "content-type",
  "location",
];
/** L'archive dit combien de temps garder une image, et si c'est le vrai skin du joueur. */
const RELAYED_SKIN_HEADERS = ["cache-control", "x-skin"];
const RELAYED_IMAGE_HEADERS = ["cache-control", "etag"];
const RELAYED_MAP_HEADERS = [
  "cache-control",
  "content-encoding",
  "content-length",
  "content-type",
  "etag",
];

/** Un membre inventé, qui n'a pas de fiche dans l'archive. */
const OFFLINE_MEMBER = {
  discordID: "1",
  discordNickname: "PEWI7",
  discordAvatar: null,
  role: "inactive-litopien",
  candidature: "Bonjour, je voudrais **bâtir** avec vous.",
  candidatureProposalAt: "2023-02-24T19:48:58.263Z",
  candidatureAcceptedAt: "2023-02-25T19:48:58.263Z",
  lastActivity: "2012-12-12T00:00:00.000Z",
  minecraftUser: {
    minecraftUUID: "00000000-0000-4000-8000-000000000001",
    minecraftNickname: "PEWI7",
  },
};

const port = Number(process.env.PORT || 4341);
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    offline: { type: "boolean", default: false },
    skins: { type: "string" },
    images: { type: "string" },
  },
});
const { offline, skins: skinsServer, images: imagesServer } = values;
const [folderArgument] = positionals;

const isReadable = [skinsServer, imagesServer].every(
  (address) => address === undefined || URL.canParse(address),
);
if (!folderArgument || !isReadable) {
  console.error(
    "Usage : node tools/local-archive.mjs <dossier> [--offline] [--skins <adresse de l'archive>] [--images <adresse de l'archive>]",
  );
  process.exit(1);
}

const folder = resolve(folderArgument);
const localFiles = listJsonFiles(folder);

/**
 * Les chemins exacts, lus une fois au démarrage. Une adresse qui n'est pas dans la liste n'est
 * jamais ouverte : ni sortie du dossier, ni majuscule tolérée par Windows mais pas en production.
 */
function listJsonFiles(root) {
  const paths = readdirSync(root, { recursive: true })
    .map((path) => path.replaceAll("\\", "/"))
    .filter((path) => path.endsWith(".json"));
  return new Set(paths);
}

function localFileOf(pathname) {
  if (!pathname.startsWith(ARCHIVE_PREFIX)) {
    return null;
  }
  const path = decodeURIComponent(pathname.slice(ARCHIVE_PREFIX.length));
  return localFiles.has(path) ? join(folder, path) : null;
}

async function sendLocalFile(file, res) {
  const content = await readFile(file);
  res.writeHead(200, {
    "Content-Type": "application/json",
    "Content-Length": content.length,
  });
  res.end(content);
}

function offlineAnswerOf({ pathname, searchParams }) {
  switch (pathname) {
    case "/api/users/by-roles":
      return JSON.stringify([OFFLINE_MEMBER]);
    case "/api/users/by-nickname":
      // LitopiaBack répond 200 sans rien quand il ne connaît pas ce pseudo
      return searchParams.get("nickname") === OFFLINE_MEMBER.discordNickname
        ? JSON.stringify(OFFLINE_MEMBER)
        : "";
    default:
      return null;
  }
}

function answerOffline(url, res) {
  const answer = offlineAnswerOf(url);
  if (answer === null) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "Content-Type": "application/json" }).end(answer);
}

async function relay(req, address, res, responseHeaders) {
  // Sans compression, la taille annoncée reste juste
  const headers = { "accept-encoding": "identity" };
  for (const name of RELAYED_REQUEST_HEADERS) {
    if (req.headers[name]) {
      headers[name] = req.headers[name];
    }
  }

  const response = await fetch(address, {
    method: req.method,
    headers,
    redirect: "manual",
  });

  for (const name of responseHeaders) {
    const value = response.headers.get(name);
    if (value) {
      res.setHeader(name, value);
    }
  }
  res.writeHead(response.status);

  if (response.body) {
    await pipeline(Readable.fromWeb(response.body), res);
  } else {
    res.end();
  }
}

/** L'adresse d'un fichier de carte en production ; null pour les autres adresses. */
function mapFileOf(pathname) {
  const prefix = Object.keys(MAP_SERVERS).find((start) =>
    pathname.startsWith(start),
  );
  return prefix ? MAP_SERVERS[prefix] + pathname.slice(prefix.length) : null;
}

/** L'archive locale n'a pas le préfixe « /api/archive » : en production, c'est nginx qui l'enlève. */
function relayToArchive(req, url, server, res, responseHeaders) {
  const path = url.pathname.slice(ARCHIVE_PREFIX.length - 1);
  return relay(req, new URL(path + url.search, server), res, [
    ...RELAYED_RESPONSE_HEADERS,
    ...responseHeaders,
  ]);
}

/** Les tuiles passent telles quelles, compressées : leur poids est celui de la production. */
function relayMap(req, file, res) {
  return new Promise((done, fail) => {
    const options = {
      headers: { "accept-encoding": req.headers["accept-encoding"] ?? "" },
      method: req.method,
    };
    get(file, options, (map) => {
      for (const name of RELAYED_MAP_HEADERS) {
        if (map.headers[name]) {
          res.setHeader(name, map.headers[name]);
        }
      }
      res.writeHead(map.statusCode);
      pipeline(map, res).then(done, fail);
    }).on("error", fail);
  });
}

async function answer(req, res) {
  // Le site construit écoute sur un autre port : pour le navigateur, c'est une autre origine
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-cache");

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const url = new URL(req.url, `http://localhost:${port}`);
  const mapFile = mapFileOf(url.pathname);
  if (mapFile && !offline) {
    await relayMap(req, mapFile, res);
    return;
  }
  if (!url.pathname.startsWith("/api/")) {
    res.writeHead(404).end();
    return;
  }

  const file = localFileOf(url.pathname);
  if (file) {
    await sendLocalFile(file, res);
  } else if (skinsServer && url.pathname.startsWith(SKINS_PREFIX)) {
    await relayToArchive(req, url, skinsServer, res, RELAYED_SKIN_HEADERS);
  } else if (imagesServer && url.pathname.startsWith(IMAGES_PREFIX)) {
    await relayToArchive(req, url, imagesServer, res, RELAYED_IMAGE_HEADERS);
  } else if (offline) {
    answerOffline(url, res);
  } else {
    await relay(
      req,
      PRODUCTION + url.pathname + url.search,
      res,
      RELAYED_RESPONSE_HEADERS,
    );
  }
}

const server = createServer((req, res) => {
  answer(req, res).catch((error) => {
    console.error(`${req.method} ${req.url} : ${error.message}`);
    if (res.headersSent) {
      res.destroy();
    } else {
      res.writeHead(502).end();
    }
  });
});

// HOST=0.0.0.0 ouvre le serveur aux autres appareils du réseau local (essai sur téléphone)
server.listen(port, process.env.HOST ?? "localhost", () => {
  console.log(
    `${localFiles.size} fichiers de ${folder} sur http://localhost:${port}${ARCHIVE_PREFIX}`,
  );
  console.log(
    offline
      ? "Aucune requête vers la production."
      : `Le reste de /api/ est lu sur ${PRODUCTION}.`,
  );
  if (skinsServer) {
    console.log(
      `Les têtes et les corps des joueurs viennent de ${skinsServer}.`,
    );
  }
  if (imagesServer) {
    console.log(`Les tailles des images viennent de ${imagesServer}.`);
  } else if (!offline) {
    console.log(
      "Les tailles des images viennent de la production, qui n'en a pas avant LitopiaArchive 0.12.0 : le site montre alors les vignettes (voir --images).",
    );
  }
});
