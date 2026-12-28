// Draws the pictures of the pixel look into src/pixel/art/: the icons of icon-drawings.mjs side by side, the
// grass of the panels, the book of book-drawings.mjs. The order of the icons goes into
// src/pixel/_icon-names.scss, and into src/app/pixel/icon-names.ts for the components.
//
//   npm run pixel:generate
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { BOOK_PICTURES } from "./book-drawings.mjs";
import { DRAWINGS, PALETTE } from "./icon-drawings.mjs";

const SIDE = 16;
const OUTLINE = "#1f1712";
/** Between two icons: at some zooms, the browser would show the edge of the next one. */
const GAP = 2;
const ART = new URL("../../src/pixel/art/", import.meta.url);

const colorOf = (hex) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

/** The rows of a drawing, in the middle of an empty square. */
function inSquare(drawing) {
  const rows = drawing
    .trim()
    .split("\n")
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

// The light grass on top of the panels: only its shape, that the colour of the season fills
const GRASS = [
  "################################",
  "################################",
  "##...####...#####...###...#####.",
  "......#......#......##......#...",
];

function drawGrassShape() {
  return dots(GRASS[0].length, GRASS.length, (x, y) => [
    0,
    0,
    0,
    GRASS[y][x] === "#" ? 255 : 0,
  ]);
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

/**
 * A story without a picture has this one: an old engraving, a house under the sun. Its dots are those of the
 * book, never stretched: it is wider than all the pages, that show its middle, from the bottom.
 */
const ENGRAVING_WIDTH = 280;
const ENGRAVING_HEIGHT = 72;
const INKS = ["#f3e3bb", "#e6d09c", "#cfb077", "#a9854f", "#7a5a33", "#4b3520"];
/** From the left: where the clouds are, and how far each of their rows goes. */
const CLOUDS = [
  [-44, 12],
  [12, 5],
  [66, 14],
  [-98, 8],
];
const CLOUD_ROWS = [
  [5, 10],
  [2, 17],
  [0, 20],
];

function drawEngraving() {
  const hill = (x, base, height, length) =>
    Math.round(
      base -
        height * Math.sin(x / length) -
        (height / 3) * Math.sin((x * 2.7) / length),
    );
  const near = (x) => hill(x + 40, 59, 3, 17);
  const house = drawIcon(DRAWINGS.place);
  const flag = drawIcon(DRAWINGS.event);
  const inkOf = (color) => {
    const [r, g, b] = colorOf(color);
    const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    return INKS[Math.min(5, Math.max(0, Math.round((1 - light) * 5.6)))];
  };
  // Their feet are in the grass
  const stamp = (drawing, x, y, left) =>
    drawing(x - left, y - near(left + 8) + 13);
  const inkAt = (x, y) => {
    const far = hill(x + 12, 46, 7, 12);
    if (y >= near(x)) {
      const depth = y - near(x);
      // Tufts, in rows
      const isTuft = depth % 4 === 3 && (x + depth * 5 + 280) % 9 < 4;
      return depth === 0 ? 5 : depth === 1 || isTuft ? 4 : 3;
    }
    if (y >= far) {
      return y === far ? 4 : (x + y + 280) % 6 < 2 ? 3 : 2;
    }
    const sun = Math.hypot(x - 28.5, y - 19.5);
    if (sun < 8.5) {
      return sun < 7.3 ? 2 : 3;
    }
    const isCloud = CLOUDS.some(([left, top]) => {
      const row = CLOUD_ROWS[y - top];
      return row && x >= left + row[0] && x < left + row[1];
    });
    return isCloud ? 1 : 0;
  };
  return dots(ENGRAVING_WIDTH, ENGRAVING_HEIGHT, (left, y) => {
    const x = left - ENGRAVING_WIDTH / 2;
    const object = stamp(house, x, y, -30) ?? stamp(flag, x, y, 14);
    return [...colorOf(object ? inkOf(object) : INKS[inkAt(x, y)]), 255];
  });
}

const PICTURES = {
  icons: drawIcons(),
  "grass-shape": drawGrassShape(),
  engraving: drawEngraving(),
};
for (const [name, { width, height, colorAt }] of Object.entries(
  BOOK_PICTURES,
)) {
  PICTURES[name] = dots(width, height, (x, y) => {
    const color = colorAt(x, y);
    return color ? [...colorOf(color), 255] : [0, 0, 0, 0];
  });
}

await mkdir(ART, { recursive: true });
for (const [name, picture] of Object.entries(PICTURES)) {
  await writeFile(new URL(`${name}.png`, ART), await picture);
}
await writeFile(
  new URL("../_icon-names.scss", ART),
  `// Written by tools/pixel/generate-pixel-art.mjs. Do not edit.
$side: ${SIDE};
$gap: ${GAP};
$names: ${Object.keys(DRAWINGS).join(", ")};
`,
);
await writeFile(
  new URL("../../app/pixel/icon-names.ts", ART),
  `// Written by tools/pixel/generate-pixel-art.mjs. Do not edit.
export const PIXEL_ICONS = [
${Object.keys(DRAWINGS)
  .map((name) => `  '${name}',\n`)
  .join("")}] as const;

export type PixelIconName = (typeof PIXEL_ICONS)[number];
`,
);
