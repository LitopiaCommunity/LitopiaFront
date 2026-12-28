/**
 * Contrôle le site construit : codes de réponse, redirections, cache, sitemaps, contenu des pages,
 * et ce qu'il répond quand l'API est coupée ou donne une vue illisible. Sans réseau : l'archive est lue dans un dossier.
 *
 *   npm run build:ssr
 *   node tools/check-site.mjs                        avec les données d'essai du dépôt
 *   node tools/check-site.mjs <dossier>              avec d'autres vues de l'archive
 *   node tools/check-site.mjs <dossier> --sitemap    et toutes les adresses des sitemaps
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE_SCRIPT = join(ROOT, "dist/LitopiaFront/server/server.mjs");
const ARCHIVE_SCRIPT = join(ROOT, "tools/local-archive.mjs");
const TEST_FOLDER = join(ROOT, "src/testing/archive");

const ARCHIVE = "http://localhost:4351";
const SITE = "http://localhost:4352";
const SITE_WITHOUT_API = "http://localhost:4353";
/** Personne n'écoute à ces adresses. */
const NO_API = "http://localhost:4354";
const NO_MAPS = "http://localhost:4354/bluemap-archive";
/** Avec MAP_3D=off. */
const SITE_WITHOUT_MAPS = "http://localhost:4355";

/** L'adresse publique, celle des liens canoniques et des sitemaps. */
const PUBLIC_SITE = "https://litopia.fr";
const START_TIMEOUT = 20_000;
/** Compressée, comme elle voyage : la vue y est deux fois, en HTML et en JSON pour le navigateur. */
const MAX_PAGE_SIZE = 100 * 1024;

const PAGES = ["/", "/archives", "/jouer", "/membres", "/reglement"];

/** Celles où une carte 3D peut s'ouvrir. */
const PAGES_WITH_MAPS = [
  "/carte/s4",
  "/lieux/s4-base-de-dreidro-et-itsvmade",
  "/membre/dreidro",
  "/saisons/s4",
];

/** Une fiche riche et une pauvre de chaque type, et les listes. */
const ARCHIVE_PAGES = [
  "/chroniques/recit",
  "/chroniques/frise",
  "/chroniques/galerie",
  "/saisons/s4",
  "/saisons/s8",
  "/evenements/c011-a-qui-appartient-cette-ile",
  "/evenements/x-log-s8-record",
  "/lieux",
  "/lieux/cercles",
  "/carte/s4",
  "/carte/kraftopia",
  // Le monde ouvert : sa carte vient du serveur de jeu
  "/carte/ultime",
  "/lieux/monde/kraftopia",
  "/lieux/monde/s1",
  "/lieux/s4-base-de-dreidro-et-itsvmade",
  "/lieux/crea-2019-2021-cathedrale-noire-aux-vitraux-verts-de-dreidro",
  "/groupes",
  "/groupes/likorp",
  "/groupes/zebicorps",
  "/membre/dreidro",
  "/membre/alexiis",
  // Sans fiche dans l'archive : la page de sa seule candidature
  "/membre/PEWI7",
  "/membres",
  "/reseau",
];

/** Une autre façon de voir une page de la liste : elle répond, mais reste hors des moteurs de recherche. */
const UNLISTED_PAGE = "/chroniques/frise/avancee";
/** Qui, où et avec quelles images : les rangées et les filtres de cette page. */
const TIMELINE_LINKS = "/frise/liens.json";
/** Ce dont elle est faite. Un dossier qui n'a que des vues ne les a pas. */
const RAW_FILES = ["v1/events.json", "v1/media.json"];

/** Adresse demandée → adresse de la page, en une seule redirection. */
const REDIRECTS = {
  "/archives/": "/archives",
  "/evenements/c011": "/evenements/c011-a-qui-appartient-cette-ile",
  "/evenements/c011/": "/evenements/c011-a-qui-appartient-cette-ile",
  "/evenements/c011-ancien-titre":
    "/evenements/c011-a-qui-appartient-cette-ile",
  "/evenements/c055": "/evenements/c011-a-qui-appartient-cette-ile",
  "/lieux/s2-maison-de-hobbit-de-mumix": "/lieux/s2-chez-mumix",
  "//membres": "/membres",
  "/membres;a=1": "/membres",
  "/membre/miche-2-pain": "/membre/miette-2-pain",
  "/membre/bushimizo": "/membre/wehttam1024",
  "/membre/Dreidro": "/membre/dreidro",
  "/membres/profile/Dreidro": "/membre/dreidro",
  "/membres/profile/PEWI7": "/membre/PEWI7",
  "/chroniques?niveau=tout": "/chroniques/recit?niveau=tout",
  "/saisons": "/chroniques/recit",
  "/evenements": "/chroniques/recit",
  "/membre": "/membres",
  "/communaute": "/membres",
  "/nous-rejoindre": "/archives",
  "/nous-rejoindre/1": "/archives",
  "/nous-rejoindre/2": "/archives",
  "/nous-rejoindre/3": "/archives",
};

/** Un monde dont des lieux en contiennent d'autres. */
const WORLD_WITH_SETS = "s4";

/** Des redirections qui peuvent changer : 302. */
const TEMPORARY_REDIRECTS = {
  "/carte": "/carte/s4",
  "/carte/": "/carte/s4",
};

/** Un lieu des données d'essai, sans ses événements : le gabarit de la page échoue. */
const UNREADABLE_PAGE = "/lieux/vue-incomplete";

const problems = [];

function check(isRight, problem) {
  if (!isRight) {
    problems.push(problem);
  }
}

function ask(url) {
  return fetch(url, { redirect: "manual" });
}

// ---------- les contrôles ----------

async function checkPage(path) {
  const response = await ask(SITE + path);
  const html = await response.text();
  check(response.status === 200, `${path} répond ${response.status}`);
  if (response.status !== 200) {
    return;
  }

  const titles = html.match(/<h1[\s>]/g) ?? [];
  check(titles.length === 1, `${path} a ${titles.length} titres h1`);

  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
  check(
    canonical === PUBLIC_SITE + path,
    `${path} a pour adresse canonique ${canonical}`,
  );

  // Sans elle, le navigateur redemanderait la vue que le serveur vient de lire
  check(
    !isArchivePage(path) || transfersView(html),
    `${path} ne transmet pas sa vue au navigateur`,
  );

  const jsonLd = /<script id="json-ld"[^>]*>(.*?)<\/script>/s.exec(html)?.[1];
  check(
    jsonLd ? isJson(jsonLd) : !isArchivePage(path),
    `${path} n'a pas de JSON-LD lisible`,
  );

  for (const image of foreignImages(html)) {
    check(false, `${path} montre une image d'un autre site : ${image}`);
  }

  const size = gzipSync(html).length;
  check(
    size <= MAX_PAGE_SIZE,
    `${path} pèse ${Math.round(size / 1024)} Ko compressée, plus de ${MAX_PAGE_SIZE / 1024}`,
  );
}

/** Un autre site peut fermer, ou ne pas répondre : têtes comprises, tout vient du nôtre ou de l'archive. */
function foreignImages(html) {
  const addresses = [...html.matchAll(/<img\b[^>]*?\ssrc="([^"]*)"/g)].map(
    ([, address]) => address,
  );
  const ours = [SITE, ARCHIVE, PUBLIC_SITE].map((url) => new URL(url).origin);
  return addresses.filter(
    (address) => !ours.includes(new URL(address, SITE).origin),
  );
}

function isArchivePage(path) {
  return /^\/(chroniques|saisons|evenements|lieux|carte|groupes|membre)(\/|$)/.test(
    path,
  );
}

/** Les réponses des API sont dans cet état, à côté de ce qu'Angular y range pour lui (__…). */
function transfersView(html) {
  const state = /<script id="serverApp-state"[^>]*>(.*?)<\/script>/s.exec(
    html,
  )?.[1];
  return (
    !!state &&
    Object.keys(JSON.parse(state)).some((key) => !key.startsWith("__"))
  );
}

function isJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sans circles.json, le site montre tous les lieux à plat, sans se plaindre : les ensembles et le poids
 * de leurs pages ne seraient pas contrôlés.
 */
async function checkPlaceTree(world) {
  const response = await ask(`${SITE}/arborescences/${world}.json`);
  const tree = response.status === 200 ? await response.json() : {};
  check(
    Object.keys(tree).length > 0,
    `l'arborescence de ${world} répond ${response.status}, sans aucun ensemble : circles.json manque-t-il au dossier ?`,
  );
}

async function checkPlaceSets(world) {
  const page = await (await ask(`${SITE}/lieux/monde/${world}`)).text();
  check(
    page.includes("<app-place-set-card"),
    `/lieux/monde/${world} ne montre aucun ensemble`,
  );
}

async function checkUnlistedPage(path) {
  const response = await ask(SITE + path);
  const html = await response.text();
  const size = gzipSync(html).length;
  check(response.status === 200, `${path} répond ${response.status}`);
  check(
    /<meta name="robots" content="noindex"/.test(html) &&
      !html.includes('rel="canonical"'),
    `${path} n'est pas tenue hors des moteurs de recherche`,
  );
  check(
    (html.match(/<h1[\s>]/g) ?? []).length === 1,
    `${path} n'a pas un seul titre h1`,
  );
  check(transfersView(html), `${path} ne transmet pas sa vue au navigateur`);
  check(
    size <= MAX_PAGE_SIZE,
    `${path} pèse ${Math.round(size / 1024)} Ko compressée`,
  );
}

async function checkTimelineLinks() {
  const response = await ask(SITE + TIMELINE_LINKS);
  const links =
    response.status === 200 ? await response.json() : { events: {} };
  check(
    Object.keys(links.events).length > 0,
    `${TIMELINE_LINKS} répond ${response.status}, sans aucun événement`,
  );
}

/** Les mois sont dans la page du serveur, avant tout JavaScript. */
async function checkGallery() {
  const page = await (await ask(SITE + "/chroniques/galerie")).text();
  check(
    /<app-gallery-month[^>]*>.*?<h3[\s>]/s.test(page),
    "/chroniques/galerie n'a aucune coupure par mois",
  );
}

/** Chaque frise mène à l'autre, et la simple n'a plus de choix « Archives », presque vide. */
async function checkTimelines() {
  const simple = await (await ask(SITE + "/chroniques/frise")).text();
  const advanced = await (await ask(SITE + UNLISTED_PAGE)).text();
  check(
    simple.includes(`href="${UNLISTED_PAGE}"`),
    "/chroniques/frise ne mène pas à la frise avancée",
  );
  check(
    advanced.includes('href="/chroniques/frise"'),
    `${UNLISTED_PAGE} ne mène pas à la frise simple`,
  );
  const kinds = /<div[^>]*class="kinds"[^>]*>(.*?)<\/div>/s.exec(simple)?.[1];
  check(
    !!kinds && kinds.includes("Chroniques") && !kinds.includes("Archives"),
    "/chroniques/frise n'a pas les bons types d'événements",
  );
}

async function checkCache(path) {
  const response = await ask(SITE + path + "?une=autre-visite");
  const cache = response.headers.get("x-page-cache");
  check(cache === "HIT", `${path} est rendue une seconde fois`);
}

async function checkRedirect(from, to) {
  const response = await ask(SITE + from);
  const location = response.headers.get("location");
  check(
    response.status === 301 && location === to,
    `${from} répond ${response.status} vers ${location}, au lieu de 301 vers ${to}`,
  );
  const target = await ask(SITE + to);
  check(
    target.status === 200,
    `${from} mène à ${to}, qui répond ${target.status}`,
  );
}

async function checkTemporaryRedirect(from, to) {
  const response = await ask(SITE + from);
  const location = response.headers.get("location");
  check(
    response.status === 302 && location === to,
    `${from} répond ${response.status} vers ${location}, au lieu de 302 vers ${to}`,
  );
  const target = await ask(SITE + to);
  check(
    target.status === 200,
    `${from} mène à ${to}, qui répond ${target.status}`,
  );
}

async function checkMissingPage(path) {
  const { status } = await ask(SITE + path);
  check(status === 404, `${path} répond ${status} au lieu de 404`);
}

/** Une vue que le site ne sait pas lire : une erreur, jamais une page vide gardée en cache. */
async function checkUnreadablePage(path) {
  for (const visit of ["première", "seconde"]) {
    const response = await ask(SITE + path);
    const cache = response.headers.get("x-page-cache");
    check(
      response.status === 500 && cache === "MISS",
      `${path}, ${visit} visite : ${response.status} ${cache} au lieu de 500 MISS`,
    );
  }
}

/** Toutes les adresses des sitemaps. */
async function readSitemaps() {
  const files = await readLocations("/sitemap.xml");
  const paths = [];
  for (const file of files) {
    paths.push(...(await readLocations(file)));
  }
  check(
    new Set(paths).size === paths.length,
    "une adresse est deux fois dans les sitemaps",
  );
  return paths;
}

async function readLocations(sitemap) {
  const response = await ask(SITE + sitemap);
  const xml = await response.text();
  const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    ([, url]) => url,
  );
  check(
    response.status === 200 && locations.length > 0,
    `${sitemap} répond ${response.status}, avec ${locations.length} adresses`,
  );
  check(
    locations.every((url) => url.startsWith(PUBLIC_SITE + "/")),
    `${sitemap} a une adresse hors de ${PUBLIC_SITE}`,
  );
  return locations.map((url) => url.slice(PUBLIC_SITE.length));
}

/** Une panne n'est pas une absence : 503, jamais 404 ni page vide. */
async function checkWithoutApi() {
  for (const path of ["/evenements/c011", "/membres", "/sitemap.xml"]) {
    const response = await ask(SITE_WITHOUT_API + path);
    check(
      response.status === 503 && response.headers.has("retry-after"),
      `API coupée : ${path} répond ${response.status} au lieu de 503 avec Retry-After`,
    );
  }
  const home = await ask(SITE_WITHOUT_API + "/");
  check(home.status === 200, `API coupée : / répond ${home.status}`);
}

/** Les cartes 3D éteintes, les pages restent là, et plus légères. */
async function checkWithoutMaps() {
  for (const path of PAGES_WITH_MAPS) {
    const [on, off] = await Promise.all(
      [SITE, SITE_WITHOUT_MAPS].map((site) => ask(site + path)),
    );
    check(off.status === 200, `MAP_3D=off : ${path} répond ${off.status}`);
    const [pageOn, pageOff] = [await on.text(), await off.text()];
    check(
      pageOff.length <= pageOn.length,
      `MAP_3D=off : ${path} est plus lourde qu'avec les cartes`,
    );
  }
}

// ---------- les serveurs ----------

const servers = [];

function start(script, args, env) {
  const server = spawn(process.execPath, [script, ...args], {
    env: { ...process.env, ...env },
    stdio: ["ignore", "ignore", "inherit"],
  });
  servers.push(server);
}

async function waitFor(url) {
  const deadline = Date.now() + START_TIMEOUT;
  while (Date.now() < deadline) {
    try {
      await ask(url);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error(`${url} ne démarre pas`);
}

function portOf(url) {
  return new URL(url).port;
}

async function startServers(folder) {
  start(ARCHIVE_SCRIPT, [folder, "--offline"], { PORT: portOf(ARCHIVE) });
  await waitFor(ARCHIVE);
  start(SITE_SCRIPT, [], {
    PORT: portOf(SITE),
    API_BASE_PATH: ARCHIVE,
    // Comme en production : les pages y sont plus lourdes. Le serveur ne lit jamais les cartes
    MAP_3D: "on",
    MAP_ARCHIVE_URL: NO_MAPS,
  });
  start(SITE_SCRIPT, [], {
    PORT: portOf(SITE_WITHOUT_MAPS),
    API_BASE_PATH: ARCHIVE,
    MAP_3D: "off",
  });
  start(SITE_SCRIPT, [], {
    PORT: portOf(SITE_WITHOUT_API),
    API_BASE_PATH: NO_API,
  });
  await waitFor(SITE + "/robots.txt");
  await waitFor(SITE_WITHOUT_API + "/robots.txt");
  await waitFor(SITE_WITHOUT_MAPS + "/robots.txt");
}

// ---------- le déroulé ----------

async function checkSite(folder, checkEverySitemapPage) {
  for (const path of [...PAGES, ...ARCHIVE_PAGES]) {
    await checkPage(path);
    await checkCache(path);
  }
  await checkPlaceTree(WORLD_WITH_SETS);
  await checkUnlistedPage(UNLISTED_PAGE);
  await checkTimelines();
  await checkGallery();
  for (const [from, to] of Object.entries(REDIRECTS)) {
    await checkRedirect(from, to);
  }
  for (const [from, to] of Object.entries(TEMPORARY_REDIRECTS)) {
    await checkTemporaryRedirect(from, to);
  }
  await checkMissingPage("/evenements/inconnu");
  await checkMissingPage("/carte/inconnu");
  await checkMissingPage("/lieux/..%2f..%2findex");
  await checkMissingPage("/sitemaps/inconnu.xml");

  if (folder === TEST_FOLDER) {
    console.log("Les deux erreurs qui suivent sont voulues :");
    await checkUnreadablePage(UNREADABLE_PAGE);
  } else {
    // Les données d'essai n'ont pas la page de ce monde
    await checkPlaceSets(WORLD_WITH_SETS);
  }
  if (RAW_FILES.every((file) => existsSync(join(folder, file)))) {
    await checkTimelineLinks();
  } else {
    console.log(
      `${TIMELINE_LINKS} n'est pas contrôlé : il manque ${RAW_FILES.join(" ou ")} dans ce dossier.`,
    );
  }

  const sitemapPaths = await readSitemaps();
  check(
    !sitemapPaths.includes(UNLISTED_PAGE),
    `${UNLISTED_PAGE} est dans les sitemaps`,
  );
  for (const path of ["/lieux/cercles", "/carte/s4"]) {
    check(sitemapPaths.includes(path), `${path} manque aux sitemaps`);
  }
  if (checkEverySitemapPage) {
    for (const path of sitemapPaths) {
      await checkPage(path);
    }
  }
  console.log(`${sitemapPaths.length} adresses dans les sitemaps.`);

  await checkWithoutMaps();
  await checkWithoutApi();
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { sitemap: { type: "boolean", default: false } },
});

if (!existsSync(SITE_SCRIPT)) {
  console.error("Le site n'est pas construit : npm run build:ssr");
  process.exit(1);
}

const archiveFolder = positionals[0] ?? TEST_FOLDER;
try {
  await startServers(archiveFolder);
  await checkSite(archiveFolder, values.sitemap);
} finally {
  servers.forEach((server) => server.kill());
}

if (problems.length > 0) {
  console.error(`${problems.length} problèmes :\n- ${problems.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log("Le site construit répond comme prévu.");
}
