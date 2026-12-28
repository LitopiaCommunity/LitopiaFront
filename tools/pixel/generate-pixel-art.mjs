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

/** Numbers between 0 and 1, the same ones at every run. */
function chance(seed) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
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

/** A story without a picture has this one: an old engraving, a house under the sun. */
const ENGRAVING_WIDTH = 72;
const ENGRAVING_HEIGHT = 56;
const INKS = ["#f3e3bb", "#e6d09c", "#cfb077", "#a9854f", "#7a5a33", "#4b3520"];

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
