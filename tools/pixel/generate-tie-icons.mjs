// Draws the icons of the links between two players side by side, into src/pixel/art/tie-icons.png.
//
//   node tools/pixel/generate-tie-icons.mjs
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import { DRAWINGS, PALETTE } from "./tie-drawings.mjs";

/** With the outline. */
const SIDE = 12;
/** Between two icons: at some zooms, the browser would show the edge of the next one. */
const GAP = 2;
const STEP = SIDE + GAP;
const OUTLINE = "#1f1712";
const FILE = new URL("../../src/pixel/art/tie-icons.png", import.meta.url);

const drawings = Object.values(DRAWINGS).map((drawing) => {
  const rows = drawing.trim().split("\n");
  const top = Math.ceil((SIDE - rows.length) / 2);
  const at = (x, y) => PALETTE[rows[y - top]?.[x - 1]];
  return (x, y) => {
    const touches =
      at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
    return at(x, y) ?? (touches ? OUTLINE : undefined);
  };
});

const width = drawings.length * STEP;
const pixels = Array.from({ length: width * SIDE }, (_, index) => {
  const x = index % width;
  const left = x % STEP;
  const color =
    left < SIDE
      ? drawings[Math.floor(x / STEP)](left, Math.floor(index / width))
      : undefined;
  return color
    ? [...[1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)), 255]
    : [0, 0, 0, 0];
}).flat();

const picture = await sharp(Uint8Array.from(pixels), {
  raw: { width, height: SIDE, channels: 4 },
})
  .png({ palette: true, compressionLevel: 9 })
  .toBuffer();
await writeFile(FILE, picture);
