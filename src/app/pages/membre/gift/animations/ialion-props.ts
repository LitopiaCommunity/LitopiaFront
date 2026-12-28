import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

const TEAL = 0x2f9c95;
const DARK_TEAL = 0x23766f;
const ORANGE = 0xf08a3c;
const THROAT = 0x7d1f3f;
const PALATE = 0xc93f63;
const TONGUE = 0xff7fa3;
const IVORY = 0xfff3d2;
const HAIR = 0x5b3a22;

const WIDTH = 28;
const DEPTH = 22;
const WALL = 3;
/** Where the lid turns, from the feet of the idol. */
export const HINGE = { up: 9, back: DEPTH / 2 };

/** A row of teeth across the mouth, each one a wide box then a narrow one: `up` is 1 or -1. */
function teeth(
  places: readonly number[],
  [base, front]: readonly [number, number],
  up: 1 | -1,
): PropModel {
  return places.flatMap((x): PropBox[] => {
    const low = (height: number, from: number) =>
      up === 1 ? base + from : base - from - height;
    return [
      { at: [x, low(2.6, 0), front], size: [3.8, 2.6, 2], colors: [IVORY] },
      { at: [x, low(2, 2.6), front], size: [2, 2, 1.6], colors: [IVORY] },
    ];
  });
}

/**
 * A squat idol of our own, that swallows whoever stands too close: this half is a bowl on four toes, the whole
 * upper half is its lid. It looks at the visitor.
 */
export const IDOL_JAW: PropModel = [
  { at: [0, 1, 0], size: [WIDTH, 3, DEPTH], colors: [DARK_TEAL] },
  {
    at: [0, 4, DEPTH / 2 - WALL / 2],
    size: [WIDTH, 5, WALL],
    colors: [TEAL],
  },
  {
    at: [0, 4, WALL / 2 - DEPTH / 2],
    size: [WIDTH, 5, WALL],
    colors: [TEAL],
  },
  ...[-1, 1].flatMap((side): PropBox[] => [
    {
      at: [(side * (WIDTH - WALL)) / 2, 4, 0],
      size: [WALL, 5, DEPTH - 2 * WALL],
      colors: [TEAL],
    },
    // Its toes, and a stripe on each cheek
    { at: [side * 11, 0, 11], size: [5, 3, 5], colors: [ORANGE] },
    { at: [side * 4.5, 0, 11], size: [5, 3, 5], colors: [ORANGE] },
    { at: [side * 14, 4.6, 2], size: [0.8, 3, 9], colors: [ORANGE] },
  ]),
  {
    at: [0, 4, 0],
    size: [WIDTH - 2 * WALL, 0.6, DEPTH - 2 * WALL],
    colors: [THROAT],
  },
  // A gap in the middle: his legs come out of there
  ...teeth([-11, -6.6, 6.6, 11], [HINGE.up, DEPTH / 2 - 2], 1),
];

/** From its hinge, at the back: the palate below, two big eyes on top. */
export const IDOL_LID: PropModel = [
  { at: [0, 0.6, DEPTH / 2], size: [WIDTH, 8, DEPTH], colors: [TEAL] },
  {
    at: [0, 8.6, DEPTH / 2 - 2],
    size: [WIDTH - 6, 2.4, DEPTH - 6],
    colors: [DARK_TEAL],
  },
  {
    at: [0, 0, DEPTH / 2],
    size: [WIDTH - 2, 0.8, DEPTH - 2],
    colors: [PALATE],
  },
  { at: [0, -0.5, 9], size: [12, 0.8, 13], colors: [THROAT] },
  { at: [0, 4.4, DEPTH], size: [9, 1.8, 0.8], colors: [ORANGE] },
  ...[-1, 1].map((side): PropBox => ({
    at: [side * 7.5, 6.5, DEPTH - 4],
    size: [9.5, 9.5, 9],
    colors: [IVORY],
  })),
  // A crest, from one eye to the back
  { at: [0, 11, 14], size: [3, 3.5, 4], colors: [ORANGE] },
  { at: [0, 11, 8], size: [3, 2.4, 4], colors: [ORANGE] },
  // Over the lower lip: even shut, it has a silly smile
  ...teeth([-10, -5, 0, 5, 10], [0.8, DEPTH + 0.6], -1),
];

/** Apart from the lid: they look around. Same hinge. */
export const IDOL_PUPILS: PropModel = [-1, 1].map((side) => ({
  at: [side * 7.5, 9, DEPTH + 0.7],
  size: [4, 5, 0.6],
  colors: [0x20222e],
}));

/** One ring of the tongue, around its middle. */
export const TONGUE_RING: PropModel = [
  { at: [0, -2, 0], size: [4.6, 4, 4.6], colors: [TONGUE] },
];

/** The end of the tongue, all around his waist. */
export const TONGUE_LOOP: PropModel = [
  { at: [0, -2, 3.6], size: [11.5, 4, 2.2], colors: [TONGUE] },
  { at: [0, -2, -3.6], size: [11.5, 4, 2.2], colors: [TONGUE] },
  { at: [-5.6, -2, 0], size: [2.2, 4, 6], colors: [TONGUE] },
  { at: [5.6, -2, 0], size: [2.2, 4, 6], colors: [TONGUE] },
];

/** Licked from top to toe: his hair stands on end above the crown. */
export const MESSY_HAIR: PropModel = [
  { at: [-3, 0.2, 0], size: [1.6, 4, 1.6], colors: [HAIR] },
  { at: [-0.6, 0.2, 1.5], size: [1.8, 6, 1.8], colors: [HAIR] },
  { at: [0.6, 0.2, -1.8], size: [1.6, 4.6, 1.6], colors: [HAIR] },
  { at: [2.9, 0.2, 0.4], size: [1.7, 5, 1.7], colors: [HAIR] },
];

/** What comes to everybody's mind. */
export const QUESTION_MARKS: ParticleKind = {
  shapes: [
    [
      '..3333..',
      '.344443.',
      '.33..43.',
      '....443.',
      '...443..',
      '...33...',
      '........',
      '...33...',
    ],
  ],
  colors: [0xffd34d, 0xfff2b0],
  size: [8, 10],
  life: [0.8, 1.1],
  speed: [14, 22],
  spread: 0.7,
  gravity: -2,
  wander: 1.5,
};
