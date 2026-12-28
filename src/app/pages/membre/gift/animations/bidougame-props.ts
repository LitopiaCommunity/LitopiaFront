import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import {
  COLORS,
  cube,
  lit,
} from '../../../../characters/animation/toolbox/models';

const STEEL = 0x858b93;
const DARK_STEEL = 0x6e7278;
const RIM = 0xc3c8ce;
const INSIDE = 0x3a3d42;
const WHEEL = 0x2b2b2e;
const BAR = 0xa9adb5;
const TIE = 0xa47c45;
const POWER = 0xd0241c;
const HEART = 0x8f47ff;

/** The height of the edge of the minecart, from under its wheels. */
export const CART_EDGE = 10;

const wheel = (x: number, z: number): PropBox => ({
  at: [x, 0, z],
  size: [3.4, 3.4, 1.4],
  colors: [WHEEL],
});

/** Seen from its long side, and deep enough to sit in. */
export const MINECART: PropModel = [
  { at: [0, 1.6, 0], size: [15, 1.4, 11], colors: [INSIDE] },
  { at: [0, 2, 5.5], size: [17, 7, 1.4], colors: [STEEL] },
  { at: [0, 2, -5.5], size: [17, 7, 1.4], colors: [INSIDE] },
  { at: [-7.8, 2, 0], size: [1.4, 7, 9.6], colors: [DARK_STEEL] },
  { at: [7.8, 2, 0], size: [1.4, 7, 9.6], colors: [DARK_STEEL] },
  { at: [0, 8.6, 5.6], size: [18, 1.4, 2], colors: [RIM] },
  { at: [0, 8.6, -5.6], size: [18, 1.4, 2], colors: [RIM] },
  { at: [-8, 8.6, 0], size: [2, 1.4, 9.2], colors: [RIM] },
  { at: [8, 8.6, 0], size: [2, 1.4, 9.2], colors: [RIM] },
  wheel(-5, 6.6),
  wheel(5, 6.6),
];

/** One of its children: small and far, it needs fewer boxes. */
export const SMALL_MINECART: PropModel = [
  { at: [0, 1, 0], size: [8, 3.4, 5.4], colors: [STEEL] },
  { at: [0, 4.2, 0], size: [8.8, 0.9, 6.2], colors: [RIM] },
  { at: [0, 4.4, 0], size: [6.6, 0.9, 4], colors: [INSIDE] },
  { at: [-2.4, 0, 0], size: [1.8, 1.8, 6.6], colors: [WHEEL] },
  { at: [2.4, 0, 0], size: [1.8, 1.8, 6.6], colors: [WHEEL] },
];

/** Its bars go from left to right. */
export const RAIL: PropModel = [
  { at: [-4, 0, 0], size: [2, 1, 9], colors: [TIE] },
  { at: [0, 0, 0], size: [2, 1, 9], colors: [TIE] },
  { at: [4, 0, 0], size: [2, 1, 9], colors: [TIE] },
  { at: [0, 0.6, -2.8], size: [11.6, 1.2, 1.3], colors: [BAR] },
  { at: [0, 0.6, 2.8], size: [11.6, 1.2, 1.3], colors: [BAR] },
];

/** With its red line in the middle. */
export const POWERED_RAIL: PropModel = [
  ...RAIL,
  { at: [0, 0.6, 0], size: [11.6, 0.8, 1.3], colors: [POWER] },
];

/** What is hidden under the rails, so that nobody sees through the heap. */
export const HEAP: PropModel = [
  { at: [0, 0, -1], size: [24, 4, 13], colors: [0x5b4a34] },
  { at: [0, 4, -1], size: [18, 4.4, 11], colors: [0x4a4038] },
];

/** « The game does not answer »: three dots light up one after the other. */
export const PANEL: PropModel = [
  { at: [0, 0, 0], size: [19, 8, 1], colors: [0x8a8a96] },
  { at: [0, 0.8, 0.4], size: [17.4, 6.4, 1], colors: [0x17171c] },
];
export const DOT: PropModel = lit(cube(2.6, 0xffffff));

export const WOOD_SPLINTER: PropModel = cube(1.7, TIE);
export const STEEL_SPLINTER: PropModel = cube(1.5, BAR);

const SPLINTER_SHAPES: ParticleKind['shapes'] = [
  [
    '........',
    '.44.....',
    '.4333...',
    '..3332..',
    '...3322.',
    '....221.',
    '.....1..',
    '........',
  ],
  'pebble',
];

export const SPLINTERS: ParticleKind = {
  shapes: SPLINTER_SHAPES,
  colors: [TIE, 0xc49a5c, BAR],
  size: [4, 6],
  life: [0.3, 0.5],
  speed: [36, 62],
  spread: 1.2,
  gravity: 120,
};

/** The panel, once it has burst. */
export const PANEL_PIECES: ParticleKind = {
  shapes: SPLINTER_SHAPES,
  colors: [POWER, 0xff5a4d, COLORS.paper],
  size: [4, 7],
  life: [0.45, 0.8],
  speed: [30, 66],
  spread: 1.6,
  gravity: 110,
};

/** The one that melts on the cape. */
export const HEARTS: ParticleKind = {
  shapes: [
    [
      '........',
      '.33.33..',
      '3443443.',
      '3444443.',
      '.34443..',
      '..343...',
      '...3....',
      '........',
    ],
  ],
  colors: [HEART, 0xb78cff],
  size: [4, 6],
  life: [1, 1.7],
  speed: [7, 14],
  spread: 0.5,
  gravity: -4,
  wander: 2,
};
