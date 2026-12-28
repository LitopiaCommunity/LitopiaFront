// Draws the pictures of the pixel look into src/pixel/art/: the icons of icon-drawings.mjs side by side, the
// ground of the panels, the book of the stories. Their order goes into src/pixel/_icon-names.scss.
//
//   npm run pixel:generate
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { DRAWINGS, PALETTE } from './icon-drawings.mjs';

const SIDE = 16;
const OUTLINE = '#1f1712';
/** Between two icons: at some zooms, the browser would show the edge of the next one. */
const GAP = 2;
const ART = new URL('../../src/pixel/art/', import.meta.url);

const colorOf = (hex) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

/** The rows of a drawing, in the middle of an empty square. */
function inSquare(drawing) {
  const rows = drawing
    .trim()
    .split('\n')
    .map((row) => row.trim());
  const width = Math.max(...rows.map((row) => row.length));
  const left = Math.floor((SIDE - width) / 2);
  const top = Math.floor((SIDE - rows.length) / 2);
  return (x, y) => PALETTE[rows[y - top]?.[x - left]];
}

function drawIcon(drawing) {
  const at = inSquare(drawing);
  return (x, y) => {
    const touches =
      at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
    return at(x, y) ?? (touches ? OUTLINE : undefined);
  };
}

/** All the icons on one row. */
function drawIcons() {
  const icons = Object.values(DRAWINGS).map(drawIcon);
  const step = SIDE + GAP;
  return dots(icons.length * step, SIDE, (x, y) => {
    const left = x % step;
    const color =
      left < SIDE ? icons[Math.floor(x / step)](left, y) : undefined;
    return color ? [...colorOf(color), 255] : [0, 0, 0, 0];
  });
}

/** Numbers between 0 and 1, the same ones at every run. */
function chance(seed) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

// The ground on top of the panels: wide enough for the eye not to see it come back
const GROUND_WIDTH = 96;
const GRASS_HEIGHT = 6;
const SOIL_HEIGHT = 10;

/** How deep the grass hangs, in dots: by tufts, never twice the same beside each other. */
const GRASS_DEPTHS = (() => {
  const random = chance(26);
  const depths = [];
  while (depths.length < GROUND_WIDTH) {
    const depth = 2 + Math.floor(random() * 4.4);
    if (depth !== depths.at(-1)) {
      depths.push(...Array(1 + Math.floor(random() * 2.6)).fill(depth));
    }
  }
  return depths.slice(0, GROUND_WIDTH);
})();

/** Where a flower stands: a dot, or two side by side. */
const FLOWERS = (() => {
  const random = chance(77);
  const flowers = new Set();
  for (let x = 3; x < GROUND_WIDTH - 3; x += 6 + Math.floor(random() * 9)) {
    const y = 1 + Math.floor(random() * 2);
    flowers.add(`${x} ${y}`);
    if (random() < 0.5) {
      flowers.add(`${x + 1} ${y}`);
    }
  }
  return flowers;
})();

/** Its shape, that cuts what is behind it. */
function drawGrassShape() {
  return dots(GROUND_WIDTH, GRASS_HEIGHT, (x, y) => [
    0,
    0,
    0,
    y < GRASS_DEPTHS[x] ? 255 : 0,
  ]);
}

/** Bright on top, dark at the tips. The flowers are holes: the colour of the season shows through them. */
function drawGrass([light, green, dark]) {
  const random = chance(7);
  return dots(GROUND_WIDTH, GRASS_HEIGHT, (x, y) => {
    const shade = random();
    if (FLOWERS.has(`${x} ${y}`)) {
      return [0, 0, 0, 0];
    }
    const isTip = y === GRASS_DEPTHS[x] - 1;
    const color =
      y === 0
        ? light
        : isTip || shade < 0.12
          ? dark
          : shade > 0.88
            ? light
            : green;
    return [...colorOf(color), 255];
  });
}

/** Earth that crumbles at its bottom. */
function drawSoil(colors) {
  const random = chance(1618);
  const depths = Array.from(
    { length: GROUND_WIDTH / 2 },
    () => 6 + Math.floor(random() * 3),
  );
  return dots(GROUND_WIDTH, SOIL_HEIGHT, (x, y) => {
    const shade = random();
    const depth = depths[Math.floor(x / 2)];
    // A few crumbs fall under it
    if (y >= depth && !(y === depth + 1 && shade < 0.1)) {
      return [0, 0, 0, 0];
    }
    const color =
      y === depth - 1 || shade < 0.1
        ? colors[2]
        : shade > 0.92
          ? colors[0]
          : colors[1];
    return [...colorOf(color), 255];
  });
}

// The open book: a frame for « border-image ». Each letter is a dot, from the outside to the page
const BOOK_SLICE = 12;
const BOOK_SIDE = BOOK_SLICE * 2 + 4;
const BOOK_COLORS = {
  outline: '#1f1210',
  light: '#a8643a',
  leather: '#84482a',
  dark: '#5e2f1b',
  edge: '#a98a55',
  sheet: '#e3cf9f',
  page: '#f8efd6',
};
const BOOK_RINGS = [
  'outline',
  'light',
  'leather',
  'leather',
  'dark',
  'outline',
  'sheet',
  'edge',
  'sheet',
  'edge',
];

function drawBook() {
  return dots(BOOK_SIDE, BOOK_SIDE, (x, y) => {
    const fromX = Math.min(x, BOOK_SIDE - 1 - x);
    const fromY = Math.min(y, BOOK_SIDE - 1 - y);
    // The corners are cut in steps
    const corner = fromX + fromY;
    if (corner < 2) {
      return [0, 0, 0, 0];
    }
    const ring = Math.min(fromX, fromY);
    const isBottom = y > x && y > BOOK_SIDE - 1 - x;
    let name =
      corner === 2 && ring < 2 ? 'outline' : (BOOK_RINGS[ring] ?? 'page');
    // The light comes from above
    if (name === 'light' && isBottom) {
      name = 'dark';
    }
    // The sheets show on the sides and below, not above
    if (fromY === ring && y < BOOK_SIDE / 2 && ring > 5) {
      name = 'page';
    }
    return [...colorOf(BOOK_COLORS[name]), 255];
  });
}

/** Where the two pages meet: the back of the cover, the hollow of the paper, and the thread. */
const SPINE_HALF = ['#7d5f34', '#c4a772', '#dcc594', '#ead9b0', '#f2e6c8'];

function drawSpine() {
  const width = SPINE_HALF.length * 2;
  return dots(width, BOOK_SIDE, (x, y) => {
    const fromY = Math.min(y, BOOK_SIDE - 1 - y);
    const side =
      x < SPINE_HALF.length ? SPINE_HALF.length - 1 - x : x - SPINE_HALF.length;
    if (fromY < 6) {
      const name =
        side === 4 || fromY === 0 || fromY === 5
          ? 'outline'
          : side === 3
            ? 'light'
            : 'dark';
      return [...colorOf(BOOK_COLORS[name]), 255];
    }
    return [...colorOf(SPINE_HALF[side]), 255];
  });
}

async function dots(width, height, colorAt) {
  const pixels = Array.from({ length: width * height }, (_, index) =>
    colorAt(index % width, Math.floor(index / width)),
  ).flat();
  return sharp(Uint8Array.from(pixels), {
    raw: { width, height, channels: 4 },
  })
    .png({ palette: true, compressionLevel: 9 })
    .toBuffer();
}

/** A story without a picture has this one: an old engraving, a house under the sun. */
const ENGRAVING_WIDTH = 72;
const ENGRAVING_HEIGHT = 56;
const INKS = ['#f3e3bb', '#e6d09c', '#cfb077', '#a9854f', '#7a5a33', '#4b3520'];

function drawEngraving() {
  const random = chance(41);
  const hill = (x, base, height, length, shift) =>
    Math.round(
      base -
        height * Math.sin((x + shift) / length) -
        (height / 3) * Math.sin((x + shift) / (length / 2.7)),
    );
  const house = drawIcon(DRAWINGS.place);
  const flag = drawIcon(DRAWINGS.event);
  const inkOf = (color) => {
    const [r, g, b] = colorOf(color);
    const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    return INKS[Math.min(5, Math.max(0, Math.round((1 - light) * 5.6)))];
  };
  // Their feet are in the grass
  const HOUSE = hill(22, 42, 3, 13, 20) - 12;
  const FLAG = hill(52, 42, 3, 13, 20) - 14;
  const stamp = (drawing, x, y, left, top) => drawing(x - left, y - top);
  return dots(ENGRAVING_WIDTH, ENGRAVING_HEIGHT, (x, y) => {
    const shade = random();
    const far = hill(x, 32, 6, 9, 4);
    const near = hill(x, 42, 3, 13, 20);
    const object = stamp(house, x, y, 14, HOUSE) ?? stamp(flag, x, y, 45, FLAG);
    const sun = Math.hypot(x - 50.5, y - 13.5);
    let ink = 0;
    if (
      y < 13 &&
      y > 7 &&
      x > 8 &&
      x < 26 &&
      Math.abs(y - 10) < 3 - Math.abs(x - 17) / 4
    ) {
      ink = 1;
    }
    if (sun < 6.5) {
      ink = 2;
    } else if (sun < 7.5 || (sun > 10 && sun < 12 && (x + y) % 4 === 0)) {
      ink = 3;
    }
    if (y >= far) {
      ink = y === far ? 4 : (x + y) % 3 === 0 ? 3 : 2;
    }
    if (y >= near) {
      ink =
        y === near
          ? 5
          : y === near + 1
            ? 4
            : shade < 0.12
              ? 5
              : shade < 0.4
                ? 4
                : 3;
    }
    return [...colorOf(object ? inkOf(object) : INKS[ink]), 255];
  });
}

const PICTURES = {
  icons: drawIcons(),
  'grass-shape': drawGrassShape(),
  'grass-day': drawGrass(['#93cf5c', '#6cb03c', '#4d8a2c']),
  'grass-night': drawGrass(['#72ad4a', '#4f8f34', '#386b27']),
  'soil-day': drawSoil(['#a87850', '#8a5d3b', '#6b452b']),
  'soil-night': drawSoil(['#7a553a', '#5f402a', '#452d1d']),
  book: drawBook(),
  spine: drawSpine(),
  engraving: drawEngraving(),
};

await mkdir(ART, { recursive: true });
for (const [name, picture] of Object.entries(PICTURES)) {
  await writeFile(new URL(`${name}.png`, ART), await picture);
}
await writeFile(
  new URL('../_icon-names.scss', ART),
  `// Written by tools/pixel/generate-pixel-art.mjs. Do not edit.
$side: ${SIDE};
$gap: ${GAP};
$names: ${Object.keys(DRAWINGS).join(', ')};
`,
);
