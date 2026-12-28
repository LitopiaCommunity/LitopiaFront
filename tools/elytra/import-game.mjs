// Brings what the site shows of Litopia Elytra from the repository of the game: the official courses, their
// pictures, and some of its drawings. To run again when the courses change.
//
//   node tools/elytra/import-game.mjs <LitopiaElytra> <views of the archive>
//
// The views are the ones that tools/local-archive.mjs serves: they give the places their names and addresses.
//
// It does not touch the films nor the screens of src/assets/elytra/. Those were taken in the game itself, with
// the flights of its autopilot (outils/vol-perf-enregistrer.mjs in its repository).
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const [game, views] = process.argv.slice(2);
if (!game || !views) {
  console.error(
    'node tools/elytra/import-game.mjs <LitopiaElytra> <views of the archive>',
  );
  process.exit(1);
}

const SITE = new URL('../../', import.meta.url);
const COURSES = path.join(game, 'donnees/vol');
const PICTURES = new URL('src/assets/elytra/courses/', SITE);
const ART = new URL('src/app/elytra/art/', SITE);
const PAGE = new URL('src/app/pages/jouer/', SITE);

const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

// ---------- the courses ----------
/** The side of the square where a route is drawn. */
const ROUTE_SIDE = 100;
/** Enough to know where a flight goes. */
const MAX_PLACES = 4;

/** The gates seen from above, in a square: x, y, x, y… */
function routeOf({ depart, portes }) {
  const points = [depart, ...portes];
  const xs = points.map(({ x }) => x);
  const zs = points.map(({ z }) => z);
  const [left, top] = [Math.min(...xs), Math.min(...zs)];
  const [width, height] = [Math.max(...xs) - left, Math.max(...zs) - top];
  const scale = ROUTE_SIDE / Math.max(width, height);
  const inSquare = (value, start, size) =>
    Math.round((value - start) * scale + (ROUTE_SIDE - size * scale) / 2);
  return points.flatMap(({ x, z }) => [
    inSquare(x, left, width),
    inSquare(z, top, height),
  ]);
}

/** The places of the archive that the gates name, in the order of the flight. */
async function placesOf({ portes }) {
  const ids = [...new Set(portes.map(({ lieu }) => lieu).filter(Boolean))];
  return Promise.all(
    ids.slice(0, MAX_PLACES).map(async (id) => {
      const { place } = await readJson(
        path.join(views, 'v1/pages/places', `${id}.json`),
      );
      return { slug: place.slug, name: place.name };
    }),
  );
}

const medalsOf = ({ or, argent, bronze }) => [or, argent, bronze];

async function readCourse(file) {
  const course = await readJson(path.join(COURSES, file));
  return {
    id: course.id,
    name: course.nom,
    world: course.saison,
    dimension: course.dimension,
    gates: course.portes.length,
    length: course.longueur,
    rockets: course.limiteFusees,
    medals: {
      time: medalsOf(course.medailles),
      rockets: medalsOf(course.medaillesFusees),
      balance: medalsOf(course.medaillesEquilibre),
    },
    route: routeOf(course),
    places: await placesOf(course),
  };
}

const files = (await readdir(COURSES)).filter((name) =>
  name.endsWith('-parcours.json'),
);
const courses = await Promise.all(files.sort().map(readCourse));
await writeFile(
  new URL('courses.json', PAGE),
  `[\n${courses.map((course) => JSON.stringify(course)).join(',\n')}\n]\n`,
);

await mkdir(PICTURES, { recursive: true });
for (const { id } of courses) {
  await sharp(path.join(COURSES, `${id}-vignette.png`))
    .webp({ lossless: true, effort: 6 })
    .toFile(new URL(`${id}.webp`, PICTURES).pathname.replace(/^\/(?=\w:)/, ''));
}

// ---------- the drawings ----------
const { ICON_DRAWINGS, ICON_PALETTE } = await import(
  pathToFileURL(path.join(game, 'apps/client/assets/icons/icon-drawings.ts'))
    .href
);
const SIDE = 16;
/** Between two icons: at some zooms, the browser would show the edge of the next one. */
const GAP = 2;
const OUTLINE = '#1f1712';

/** The names of the site, then the drawings of the game. */
const ICONS = {
  wings: 'elytres',
  rocket: 'fusee',
  clock: 'chrono',
  balance: 'balance',
  gate: 'porte',
  distance: 'drapeau',
  trophy: 'trophee',
  feather: 'plume',
  overworld: 'monde-overworld',
  nether: 'monde-nether',
  end: 'monde-end',
  aether: 'monde-aether',
  gold: 'medaille-or',
  silver: 'medaille-or',
  bronze: 'medaille-or',
  play: 'lecture',
  pause: 'pause',
  save: 'disquette',
  pencil: 'crayon',
  place: 'lieu',
  hand: 'main',
  eye: 'oeil',
};
/** The same medal in another metal, as in the game (apps/client/src/ui/icon-pixels.ts). */
const METALS = {
  silver: { J: '#ffffff', O: '#c3c9d6', o: '#7f8698' },
  bronze: { J: '#ffc99a', O: '#d08347', o: '#8c4a20' },
};

/** The ranks of the game, and the order in which the poses of their birds follow each other. */
const RANKS = {
  oeuf: [1, 1, 1, 1, 1, 1, 2, 3, 3, 3, 3, 3],
  oisillon: [1, 1, 1, 1, 1, 1, 1, 2, 3, 2, 3, 2],
  planeur: [1, 1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2],
  voltigeur: [1, 1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2],
  as: [1, 1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2],
  maitre: [1, 1, 2, 3, 4, 5, 6, 7, 6, 5, 3, 2],
  legende: [1, 1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2],
};

/** An icon in its square, with its dark outline: the colour of a dot, or undefined. */
function drawn(name, colors = ICON_PALETTE) {
  const rows = ICON_DRAWINGS[name].trim().split('\n');
  const left = (SIDE - rows[0].length) >> 1;
  const top = (SIDE - rows.length) >> 1;
  const at = (x, y) => colors[rows[y - top]?.[x - left]];
  return (x, y) => {
    const touches =
      at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
    return at(x, y) ?? (touches ? OUTLINE : undefined);
  };
}

/** Drawings side by side, on as many rows as needed. */
async function writeSheet(file, rows) {
  const step = SIDE + GAP;
  const width = Math.max(...rows.map((row) => row.length)) * step;
  const height = rows.length * step;
  const pixels = Buffer.alloc(width * height * 4);
  rows.forEach((row, line) =>
    row.forEach((colorAt, column) => {
      for (let y = 0; y < SIDE; y++) {
        for (let x = 0; x < SIDE; x++) {
          const color = colorAt(x, y);
          if (color) {
            pixels.writeUInt32BE(
              parseInt(`${color.slice(1)}ff`, 16),
              ((line * step + y) * width + column * step + x) * 4,
            );
          }
        }
      }
    }),
  );
  const image = await sharp(pixels, { raw: { width, height, channels: 4 } })
    .png({ palette: true, compressionLevel: 9 })
    .toBuffer();
  await writeFile(new URL(file, ART), image);
}

await writeSheet('icons.png', [
  Object.entries(ICONS).map(([name, drawing]) =>
    drawn(drawing, { ...ICON_PALETTE, ...METALS[name] }),
  ),
]);
await writeSheet(
  'ranks.png',
  Object.entries(RANKS).map(([rank, poses]) =>
    poses.map((pose) =>
      drawn(pose === 1 ? `grade-${rank}` : `grade-${rank}-${pose}`),
    ),
  ),
);
await writeFile(
  new URL('_names.scss', ART),
  [
    '// Written by tools/elytra/import-game.mjs. Their places in icons.png and ranks.png.',
    `$icons: ${Object.keys(ICONS).join(', ')};`,
    `$ranks: ${Object.keys(RANKS).join(', ')};`,
    `$poses: ${RANKS.oeuf.length};`,
    `$side: ${SIDE};`,
    `$gap: ${GAP};`,
    '',
  ].join('\n'),
);
console.log(`${courses.length} courses`);
