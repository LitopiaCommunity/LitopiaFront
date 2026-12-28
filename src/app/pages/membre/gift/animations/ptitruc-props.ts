import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import {
  ball,
  COLORS,
  moved,
} from '../../../../characters/animation/toolbox/models';

const FROG_GREEN = 0x5fb233;
const FROG_IRIS = 0xf0b429;
const PUPIL = 0x1a1410;
const PARCHMENT = 0xecdcae;
const SAND = 0xe6cf8a;
const FLAG_RED = 0xe5352b;
const VISITOR_SKIN = 0xf1d9bd;
const VISITOR_TOP = 0xff8a14;

/** From the fist to the middle of the glass. */
const LENS = 8.5;
const SIDES = [-1, 1] as const;

/** Its handle goes on from the fist, along +z; the glass looks away from him, towards -y. */
export const MAGNIFIER: PropModel = [
  { at: [0, -0.9, 0.8], size: [1.8, 1.8, 6.4], colors: [COLORS.darkWood] },
  { at: [0, -1.1, 3.2], size: [2.2, 2.2, 1], colors: [COLORS.gold] },
  { at: [0, -0.3, LENS], size: [8, 0.6, 8], colors: [0xbfe6f5], isLit: true },
  // Two bars on the sides, two at the ends, and four corners: as round as boxes can be
  ...SIDES.flatMap((side): PropBox[] => [
    {
      at: [0, -0.8, LENS + side * 4.4],
      size: [6, 1.6, 1.4],
      colors: [COLORS.gold],
    },
    {
      at: [side * 4.4, -0.8, LENS],
      size: [1.4, 1.6, 6],
      colors: [COLORS.gold],
    },
    ...SIDES.map((end): PropBox => ({
      at: [side * 3.4, -0.7, LENS + end * 3.4],
      size: [1.7, 1.4, 1.7],
      colors: [0xe0a526],
    })),
  ]),
];

/** His own eye, seen through the glass. */
export const MAGNIFIED_EYE: PropModel = [
  { at: [0, -0.7, LENS], size: [7.2, 0.4, 6], colors: [0xfff6dc], isLit: true },
];
export const MAGNIFIED_IRIS: PropModel = [
  { at: [0, -1, LENS], size: [4, 0.4, 4.6], colors: [FROG_IRIS], isLit: true },
  { at: [0, -1.3, LENS], size: [2, 0.4, 3.4], colors: [PUPIL] },
  {
    at: [0.9, -1.6, LENS + 1.2],
    size: [1, 0.4, 1],
    colors: [0xffffff],
    isLit: true,
  },
];
export const MAGNIFIED_EYELID: PropModel = [
  { at: [0, -1.9, LENS], size: [7.4, 0.4, 7.4], colors: [FROG_GREEN] },
  { at: [0, -2.2, LENS - 1.6], size: [6.4, 0.4, 0.9], colors: [0x2f6b1c] },
];

/** The board of the map: its middle, from the ground, and its front. */
export const BOARD = { middle: 19, front: 1.6 } as const;

/** Something flat on the map, more or less in relief. */
function drawn(
  [x, y]: readonly [number, number],
  [width, height]: readonly [number, number],
  relief: number,
  color: number,
): PropBox {
  return {
    at: [x, BOARD.middle + y - height / 2, 0.6 + relief / 2],
    size: [width, height, relief],
    colors: [color],
  };
}

/** The volcano that he built with Skizuno, on the map. */
export const VOLCANO = { x: 5, y: -0.5 } as const;

/** The island of the Pirate Season on an easel. A drawing of ours: no writing, no real map. */
export const MAP: PropModel = [
  ...SIDES.map((side): PropBox => ({
    at: [side * 8, 0, 0],
    size: [1.6, 11, 1.6],
    colors: [COLORS.wood],
  })),
  { at: [0, 0, -6], size: [1.6, 22, 1.4], colors: [COLORS.darkWood] },
  {
    at: [0, BOARD.middle - 9.5, 0],
    size: [25, 19, 1],
    colors: [COLORS.wood],
  },
  drawn([0, 0], [23, 17], 0.4, PARCHMENT),
  drawn([0, 0], [20.4, 14.4], 0.6, COLORS.water),
  drawn([-7.4, 4.8], [3.4, 0.9], 0.8, 0x9ad4f7),
  drawn([7.4, -5.4], [3.4, 0.9], 0.8, 0x9ad4f7),
  drawn([-7.8, -4.6], [2.6, 0.9], 0.8, 0x9ad4f7),
  drawn([0, 0], [15, 7.4], 0.9, SAND),
  drawn([-1, 0.6], [10, 10], 0.95, SAND),
  drawn([0.4, 0], [12.6, 5.4], 1.2, COLORS.grass),
  drawn([-1, 0.6], [7.8, 7.8], 1.25, COLORS.grass),
  // The volcano, in steps
  drawn([VOLCANO.x, VOLCANO.y - 1.6], [6.4, 1.8], 2.2, 0x4f4d55),
  drawn([VOLCANO.x, VOLCANO.y], [4.6, 1.8], 2.2, 0x5f5d66),
  drawn([VOLCANO.x, VOLCANO.y + 1.5], [2.8, 1.6], 2.2, 0x716f79),
  {
    ...drawn([VOLCANO.x, VOLCANO.y + 2.6], [1.8, 1], 2.4, 0xff7a1f),
    isLit: true,
  },
  // Two bases that he has already found
  drawn([-5, 2.6], [1.8, 1.8], 2, 0xfff3d0),
  drawn([-3.6, -2.4], [1.8, 1.8], 2, 0x9a4fd0),
];

/** Held like a dart: its point goes on from the fist, along +z. */
export const FLAG_IN_HAND: PropModel = [
  { at: [0, -0.7, 0], size: [1.4, 1.4, 15], colors: [COLORS.iron] },
  { at: [0, 0.4, -4], size: [0.9, 8, 7], colors: [FLAG_RED] },
  ...moved(ball(3, COLORS.gold), [0, -1.5, -8]),
];

/** The same one, planted: its point is at the origin, its pole goes up. */
export const FLAG_ON_MAP: PropModel = [
  { at: [0, 0, 0], size: [1.4, 14, 1.4], colors: [COLORS.iron] },
  { at: [4.9, 6.4, 0], size: [8.6, 7, 0.9], colors: [FLAG_RED] },
  ...moved(ball(3, COLORS.gold), [0, 13.4, 0]),
];

/** A frog's: round at the tip. It goes on from the arm, along -y, so that one sees where he points. */
export const FOREFINGER: PropModel = [
  { at: [0, -5.6, 0], size: [1.7, 4.6, 1.7], colors: [FROG_GREEN] },
  { at: [0, -7.4, 0], size: [2.7, 2.3, 2.7], colors: [0x7ccb47] },
];

/** The visitor, on the map: nobody's face. */
export const LITTLE_VISITOR: PropModel = [
  ...SIDES.map((side): PropBox => ({
    at: [side * 0.85, 0, 0],
    size: [1.5, 2.6, 1.6],
    colors: [0x2f3f63],
  })),
  { at: [0, 2.6, 0], size: [3.4, 3, 1.8], colors: [VISITOR_TOP] },
  ...SIDES.map((side): PropBox => ({
    at: [side * 2.4, 3.6, 0],
    size: [1.3, 3.4, 1.5],
    colors: [VISITOR_TOP],
  })),
  { at: [0, 5.6, 0], size: [3.6, 3.4, 3.2], colors: [VISITOR_SKIN] },
];

export const FOOTPRINT: PropModel = [
  { at: [0, 0, 0.9], size: [2.4, 0.3, 3], colors: [0xb9803f] },
  { at: [0, 0, -1.9], size: [1.9, 0.3, 1.5], colors: [0xb9803f] },
];

export const EXCLAMATION_MARK: PropModel = [
  { at: [0, 0, 0], size: [3.2, 3, 1.4], colors: [0xffc21f], isLit: true },
  { at: [0, 5.4, 0], size: [3.2, 4, 1.4], colors: [0xffc21f], isLit: true },
  { at: [0, 9.4, 0], size: [4.6, 4.4, 1.6], colors: [0xffd34d], isLit: true },
];

const QUESTION_MARK = [
  '..4444..',
  '.44..44.',
  '.....44.',
  '....44..',
  '...44...',
  '........',
  '...44...',
  '...44...',
] as const;

/** One at each step: whose base is this? */
export const QUESTIONS: ParticleKind = {
  shapes: [QUESTION_MARK],
  colors: [0xffc21f],
  size: [9, 10],
  life: [0.38, 0.44],
  speed: [20, 24],
  spread: 0.25,
  gravity: 10,
};

/** At rest, he still wonders. */
export const SMALL_QUESTIONS: ParticleKind = {
  ...QUESTIONS,
  size: [4, 5],
  life: [1, 1.5],
  speed: [6, 11],
  gravity: -2,
  wander: 1.5,
};

export const PARCHMENT_BITS: ParticleKind = {
  shapes: ['pebble', 'shard'],
  colors: [PARCHMENT, 0xfff3d0, 0xcdb77c],
  size: [4, 6.5],
  life: [0.25, 0.42],
  speed: [40, 72],
  spread: 1.3,
  gravity: 95,
  wander: 2,
};

export const EMBERS: ParticleKind = {
  shapes: ['bulb', 'spark'],
  colors: [0xff7a1f, 0xffb52e, 0xff4b1f],
  size: [4, 6],
  life: [0.3, 0.5],
  speed: [46, 66],
  spread: 0.5,
  gravity: 90,
};
