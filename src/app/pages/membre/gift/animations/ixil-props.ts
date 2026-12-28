import type { ParticleKind } from '../../../../characters/animation/particles';
import type { PropModel } from '../../../../characters/animation/prop-model';
import {
  COLORS,
  lit,
  moved,
} from '../../../../characters/animation/toolbox/models';

const PALE = 0xa9a9ad;
const STONE = 0x929297;
const DARK = 0x707077;
const MEMBRANE = 0x57575f;
const DEEP = 0x3b3b42;
const VIOLET = 0x8a3ff0;
const LILAC = 0xc79bff;
const MAGENTA = 0xc22a9e;
const HAIR = 0x2b1b20;

/** The top of the doorway, where he perches. */
export const LEDGE = 12;

/** The door of Xilidia, much smaller than the real one, with the three stripes of its banner. */
export const DOORWAY: PropModel = [
  { at: [-10, 0, 0], size: [6, 8.6, 8], colors: [STONE] },
  { at: [10, 0, 0], size: [6, 8.6, 8], colors: [STONE] },
  { at: [-10, 0, 0], size: [7.4, 1.8, 9.4], colors: [DARK] },
  { at: [10, 0, 0], size: [7.4, 1.8, 9.4], colors: [DARK] },
  { at: [-9.6, 6.6, 0], size: [8, 2.2, 9.2], colors: [DARK] },
  { at: [9.6, 6.6, 0], size: [8, 2.2, 9.2], colors: [DARK] },
  { at: [0, 8.6, 0], size: [29, LEDGE - 8.6, 12], colors: [PALE] },
  { at: [0, 0, -1], size: [14.2, 8.8, 3], colors: [COLORS.darkWood] },
  { at: [0, 0, 0.6], size: [0.8, 8.7, 0.7], colors: [0x2e1c0e] },
  { at: [0, 1.4, 0.7], size: [14, 0.9, 0.8], colors: [DEEP] },
  { at: [-2.4, 2.6, 6.4], size: [2.4, 9, 0.6], colors: [COLORS.coal] },
  { at: [0, 2.2, 6.4], size: [2.4, 9.4, 0.7], colors: [0x4a4a52] },
  { at: [2.4, 2.6, 6.4], size: [2.4, 9, 0.6], colors: [MAGENTA] },
  { at: [0, 11, 6.5], size: [8.4, 0.9, 1], colors: [COLORS.wood] },
];

/** Hung from the hip. */
export const STONE_LEG: PropModel = [
  { at: [0, -12.3, 0], size: [5, 12.5, 5.1], colors: [STONE] },
  { at: [0, -12.4, 1], size: [5.5, 2.6, 6.6], colors: [DARK] },
];
/** Hung from the fist. */
export const STONE_ARM: PropModel = [
  { at: [0, -1.3, 0], size: [4.9, 12.7, 4.9], colors: [STONE] },
  { at: [0, -1.6, 0], size: [5.5, 2.8, 5.5], colors: [DARK] },
];
export const STONE_CHEST: PropModel = [
  { at: [0, -0.4, 0], size: [9.1, 12.8, 5.2], colors: [STONE] },
  { at: [0, 5.6, 0.4], size: [7.4, 4.8, 5.4], colors: [PALE] },
  // The stripes of his sweatshirt: it is still him
  { at: [-2.3, -0.5, 2.9], size: [2.3, 5.6, 1], colors: [COLORS.coal] },
  { at: [0, -0.5, 2.9], size: [2.3, 5.6, 0.8], colors: [0x4a4a52] },
  { at: [2.3, -0.5, 2.9], size: [2.3, 5.6, 1], colors: [MAGENTA] },
];
/** Hung from the top of the head: his dark fringe, a heavy brow, hollow eyes and two fangs. */
export const STONE_HEAD: PropModel = [
  { at: [0, -2, 4.4], size: [9.8, 2.4, 1.4], colors: [HAIR] },
  { at: [-3.6, -3.6, 4.6], size: [2.7, 2, 2.2], colors: [HAIR] },
  { at: [0, -8.7, 0], size: [9.5, 9.5, 9.5], colors: [STONE] },
  { at: [0, -3.4, 4.6], size: [9.9, 1.8, 1.8], colors: [PALE] },
  { at: [-2.3, -5.2, 4.5], size: [2.2, 1.8, 0.8], colors: [DEEP] },
  { at: [2.3, -5.2, 4.5], size: [2.2, 1.8, 0.8], colors: [DEEP] },
  { at: [0, -6.2, 4.7], size: [1.8, 2.4, 1.6], colors: [PALE] },
  { at: [0, -8, 4.5], size: [5.6, 1.3, 0.8], colors: [DEEP] },
  { at: [-1.9, -8, 4.8], size: [1, 1.3, 0.9], colors: [0xdadade] },
  { at: [1.9, -8, 4.8], size: [1, 1.3, 0.9], colors: [0xdadade] },
];
/** In the hollow ones of the statue, while it looks at someone. */
export const LIVING_EYES: PropModel = lit([
  { at: [-2.3, -5.5, 4.9], size: [2.6, 2.3, 0.8], colors: [VIOLET] },
  { at: [2.3, -5.5, 4.9], size: [2.6, 2.3, 0.8], colors: [VIOLET] },
  { at: [-1.8, -5.1, 5.2], size: [1.2, 1.4, 0.6], colors: [LILAC] },
  { at: [2.8, -5.1, 5.2], size: [1.2, 1.4, 0.6], colors: [LILAC] },
]);
/** They stay when the stone breaks: he plays the part to the end. */
export const HORNS: PropModel = [-1, 1].flatMap((side): PropModel => [
  { at: [side * 3.6, 0.3, 1], size: [2.4, 2.4, 2.4], colors: [DARK] },
  { at: [side * 4.6, 2.4, 1], size: [1.7, 2.4, 1.7], colors: [PALE] },
]);

/** A bat wing, spread to the right of the screen (1) or to its left (-1). */
export function wing(side: 1 | -1): PropModel {
  return [
    { at: [side * 8.5, 8, 0], size: [17, 2, 2], colors: [PALE] },
    { at: [side * 16.6, 8, 0], size: [2, 6, 2.1], colors: [PALE] },
    { at: [side * 4, -4, 0], size: [5, 12.2, 0.9], colors: [MEMBRANE] },
    { at: [side * 8.8, -1.4, 0], size: [4.8, 9.6, 1.1], colors: [DARK] },
    { at: [side * 13.4, 1.8, 0], size: [4.6, 6.4, 0.9], colors: [MEMBRANE] },
  ];
}

/** Held by its hilt. */
export const SWORD: PropModel = [
  { at: [0, -0.7, 0.5], size: [1.4, 1.4, 5], colors: [0x3a1c5c] },
  { at: [0, -0.9, 3.4], size: [1.8, 6.4, 1.6], colors: [0x5a22a8] },
  ...lit([
    { at: [0, -1.5, 9], size: [1.2, 3, 10], colors: [VIOLET] },
    { at: [0, -0.3, 9.6], size: [1.4, 1, 11], colors: [LILAC] },
    { at: [0, -1, 15.4], size: [1.2, 2, 3], colors: [VIOLET] },
  ]),
];

export const LEG_LENGTH = 4;
export const TORSO_LENGTH = 5;

/** Nobody in particular: whoever walks past the door. Hung from the hip, the right one then the left one. */
export const PASSER_BY_LEG: readonly PropModel[] = [0x3d4a63, 0x46546f].map(
  (color): PropModel => [
    { at: [0, -LEG_LENGTH, 0], size: [2.4, LEG_LENGTH, 2.6], colors: [color] },
  ],
);
/** Stands on the hips. */
const TORSO: PropModel = [
  { at: [0, 0, 0], size: [5.4, TORSO_LENGTH, 3], colors: [0xf0b13c] },
];
/** Stands on the shoulders. */
export const PASSER_BY_HEAD: PropModel = [
  { at: [0, 0, 0], size: [5.6, 5.4, 5.4], colors: [0xe8b88f] },
  { at: [0, 3.6, -0.2], size: [6.1, 2.4, 6], colors: [0x6b4226] },
  { at: [-1.3, 2, 2.6], size: [0.9, 1.3, 0.5], colors: [COLORS.coal] },
  { at: [1.3, 2, 2.6], size: [0.9, 1.3, 0.5], colors: [COLORS.coal] },
];
const SLEEVE: PropModel = [
  { at: [0, 0, 0], size: [1.8, 4.8, 2], colors: [0xd9982b] },
];
export const PASSER_BY: PropModel = [
  ...TORSO,
  ...moved(SLEEVE, [-3.6, 0.1, 0]),
  ...moved(SLEEVE, [3.6, 0.1, 0]),
];
export const FRIGHTENED: PropModel = [
  ...TORSO,
  ...moved(SLEEVE, [-3.9, 4.4, 0]),
  ...moved(SLEEVE, [3.9, 4.4, 0]),
];
export const FRIGHTENED_HEAD: PropModel = [
  ...PASSER_BY_HEAD,
  { at: [0, 0.3, 2.6], size: [1.8, 1.4, 0.5], colors: [0x5a1f1f] },
];

export const CHUNK: PropModel = [
  { at: [0, -2, 0], size: [5, 4, 4], colors: [STONE] },
  { at: [1, -1, 0.6], size: [4.4, 3.4, 4.2], colors: [DARK] },
];

export const RUBBLE: ParticleKind = {
  shapes: ['pebble', 'shard'],
  colors: [0xb4b4b9, 0x8b8b90, 0x64646b],
  size: [5, 9],
  life: [0.45, 0.85],
  speed: [40, 85],
  spread: 1.7,
  gravity: 150,
};
const EXCLAMATION: ParticleKind['shapes'] = [
  [
    '..444...',
    '..444...',
    '..444...',
    '..343...',
    '..333...',
    '........',
    '..444...',
    '..333...',
  ],
];
const QUESTION: ParticleKind['shapes'] = [
  [
    '.44444..',
    '44...44.',
    '.....44.',
    '...444..',
    '...33...',
    '........',
    '...44...',
    '...33...',
  ],
];
const SIGN = {
  size: [8, 8],
  life: [0.3, 0.3],
  speed: [3, 3],
  spread: 0,
  gravity: 0,
} as const;
export const WONDER: ParticleKind = {
  ...SIGN,
  life: [0.8, 0.8],
  shapes: QUESTION,
  colors: [0xffcf4a],
};
export const FRIGHT: ParticleKind = {
  ...SIGN,
  life: [0.6, 0.6],
  shapes: EXCLAMATION,
  colors: [0xff4a3d],
  size: [11, 11],
};
/** The colours of Xilidia. */
export const XILIDIA: ParticleKind = {
  shapes: ['spark'],
  colors: [VIOLET, LILAC, MAGENTA],
  size: [3, 5],
  life: [0.8, 1.4],
  speed: [7, 13],
  spread: 0.3,
  gravity: -3,
  wander: 1.5,
};
export const VIOLET_SPARKS: ParticleKind = {
  ...XILIDIA,
  size: [4, 7],
  life: [0.35, 0.6],
  speed: [30, 60],
  spread: 1.6,
};
