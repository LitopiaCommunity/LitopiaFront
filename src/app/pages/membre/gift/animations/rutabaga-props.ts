import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS } from '../../../../characters/animation/toolbox/models';

const CREAM = 0xf3e3bb;
const SAND = 0xe2c98c;
const PLANK = 0xd3b473;
const GROOVE = 0xb08d50;
const SPIRAL = 0x7a4a24;
const CHEEK = 0xf0a58c;
const FENCE = 0xc2913f;
const WHITE = 0xffffff;
const BLACK = 0x15151a;

/** Where the shell is on Léon, and how thick it is there. */
const SHELL = { x: -6, y: 13, side: 7.3 };
const STROKE = 2;

/** From the middle of the shell: the line that says « snail » at first sight. */
const SPIRAL_CORNERS: readonly (readonly [number, number])[] = [
  [6, -7],
  [-5, -7],
  [-5, -5.3],
  [-7.2, -5.3],
  [-7.2, 5],
  [-5, 5],
  [-5, 6.6],
  [4, 6.6],
  [4, 5],
  [6, 5],
  [6, -2.8],
  [-3.4, -2.8],
  [-3.4, 1.8],
  [2, 1.8],
  [2, 0.6],
];

/** One box from each corner to the next. */
const SPIRAL_LINE: PropBox[] = SPIRAL_CORNERS.slice(1).map(([x, y], rank) => {
  const [beforeX, beforeY] = SPIRAL_CORNERS[rank];
  return {
    at: [
      SHELL.x + (x + beforeX) / 2,
      SHELL.y + Math.min(y, beforeY) - STROKE / 2,
      SHELL.side,
    ],
    size: [
      Math.abs(x - beforeX) + STROKE,
      Math.abs(y - beforeY) + STROKE,
      1 + rank * 0.05,
    ],
    colors: [SPIRAL],
  };
});

function shellRow(
  bottom: number,
  [width, height, depth]: PropBox['size'],
  color: number,
): PropBox {
  return {
    at: [SHELL.x, bottom, 0],
    size: [width, height, depth],
    colors: [color],
  };
}

/** Léon from the side: he looks towards +x, his right flank is on the side of the visitor. */
export const LEON: PropModel = [
  // His foot, then his tail
  { at: [2.5, 0, 0], size: [35, 3.5, 10], colors: [CREAM] },
  { at: [-18, 0, 0], size: [7, 2, 6], colors: [CREAM] },
  // His neck, up to the saddle
  { at: [10, 3.4, 0], size: [11, 6.6, 7], colors: [CREAM] },
  { at: [7.5, 9.8, 0], size: [6, 3, 6], colors: [CREAM] },
  { at: [7.5, 12.4, 0], size: [6.4, 1, 7.4], colors: [COLORS.redstone] },
  { at: [19.5, 3.4, 0], size: [9, 9.6, 9], colors: [CREAM] },
  // A smile on the side that is seen, up to the front
  { at: [21, 6, 4.4], size: [6.4, 1.2, 0.8], colors: [SPIRAL] },
  { at: [17.5, 7, 4.4], size: [1.2, 1.4, 0.8], colors: [SPIRAL] },
  { at: [24, 6, 0], size: [0.8, 1.2, 9.2], colors: [SPIRAL] },
  { at: [18.8, 8.6, 4.4], size: [2, 1.6, 0.5], colors: [CHEEK] },
  // The shell: pale planks, round as far as boxes can be
  shellRow(2.6, [13, 2, 9], PLANK),
  shellRow(4.4, [18, 2, 11], PLANK),
  shellRow(6.2, [21, 2.2, 12], SAND),
  shellRow(8.2, [23, 9.2, 12.4], SAND),
  shellRow(17.2, [21, 2.2, 12], SAND),
  shellRow(19.2, [18, 2, 11], CREAM),
  shellRow(21, [13, 1.8, 9], CREAM),
  ...[10.2, 14.4].map((y) => shellRow(y, [23.4, 0.6, 12.8], GROOVE)),
  shellRow(8.4, [19.4, 9, 14], CREAM),
  shellRow(6.4, [16.4, 13, 13.9], CREAM),
  shellRow(4.8, [12, 16.2, 13.8], CREAM),
  ...SPIRAL_LINE,
];

/** As long as its fence post. */
export const ANTENNA_LENGTH = 13;

export const ANTENNA: PropModel = [
  { at: [0, 0, 0], size: [2, ANTENNA_LENGTH, 2], colors: [FENCE] },
  { at: [0, 4, 0], size: [5, 1.2, 1.2], colors: [FENCE] },
  { at: [0, 7.6, 0], size: [5, 1.2, 1.2], colors: [FENCE] },
];

/** Much too big, as on the real house. Shades: the eyelid is up, half-way, then down. */
export const EYE: PropModel = [
  { at: [0, 0, 0], size: [8, 8, 8], colors: [WHITE] },
  // The eyelid is on the front only: white on white while the eye is open
  { at: [0, 4.2, 4], size: [8, 3.8, 0.6], colors: [WHITE, SAND, SAND] },
  { at: [0, 0, 4], size: [8, 4.2, 0.6], colors: [WHITE, WHITE, SAND] },
  { at: [0, 4.2, 4.1], size: [4.8, 2.4, 0.8], colors: [BLACK, SAND, SAND] },
  { at: [0, 1.6, 4.1], size: [4.8, 2.6, 0.8], colors: [BLACK, BLACK, SAND] },
  {
    at: [1.2, 4.4, 4.3],
    size: [1.5, 1.5, 0.8],
    colors: [WHITE, SAND, SAND],
    isLit: true,
  },
  // The edge of the eyelid
  { at: [0, 3.8, 4.2], size: [4.8, 0.9, 0.8], colors: [BLACK, SPIRAL, SAND] },
  { at: [0, 0.6, 4.2], size: [6.4, 1, 0.7], colors: [WHITE, WHITE, SPIRAL] },
];

/** What a snail leaves behind: it was under him, he uncovers it. */
export const TRAIL: PropModel = [
  { at: [0, 0, 0], size: [32, 0.3, 7], colors: [0xc9f5ee], isLit: true },
];

/** Two rows of black and white squares across the road. */
export const FINISH_LINE: PropModel = Array.from({ length: 10 }, (_, rank) => {
  const row = rank % 2;
  const column = Math.floor(rank / 2);
  return {
    at: [row * 3 - 1.5, 0, column * 3 - 6],
    size: [3, 0.4, 3],
    colors: [(row + column) % 2 === 0 ? WHITE : BLACK],
  };
});

/** The wind that he believes he feels. */
export const SPEED_LINE: PropModel = [
  { at: [0, 0, 0], size: [15, 0.9, 0.9], colors: [WHITE], isLit: true },
];
