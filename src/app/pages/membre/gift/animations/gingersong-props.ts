import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

/** `light` is for the muzzle, the chest and the paws. */
interface Fur {
  coat: number;
  light: number;
  eyes: number;
  /** Its eyes, closed. */
  lids: number;
}

const DARK = 0x1b1b1b;
const PINK = 0xff8fab;
const COLLAR = 0xe0312f;

const GREY: Fur = {
  coat: 0x9a9ca6,
  light: 0xd9dae0,
  eyes: 0xffc83d,
  lids: DARK,
};
const BLACK: Fur = {
  coat: 0x2c2b33,
  light: 0xf7f4ee,
  eyes: 0x86d65a,
  lids: 0xc9c3d6,
};
const CREAM: Fur = {
  coat: 0xf2d29a,
  light: 0xfffaf0,
  eyes: 0x3f9fe8,
  lids: DARK,
};

/** From the first colour to the second one, its eyes close: it purrs. The head stands on its chin. */
function head({ coat, light, eyes, lids }: Fur): PropBox[] {
  return [
    { at: [0, 0, 0], size: [7.6, 5.6, 5.6], colors: [coat] },
    { at: [0, 0.3, 2.7], size: [3.6, 2, 1.2], colors: [light] },
    { at: [0, 1.7, 3.1], size: [1.2, 0.8, 0.8], colors: [PINK] },
    ...[-1, 1].flatMap((side): PropBox[] => [
      { at: [side * 2.6, 5.5, 0.2], size: [2.2, 1.4, 1.6], colors: [coat] },
      { at: [side * 2.9, 6.8, 0.2], size: [1.2, 1.1, 1.4], colors: [coat] },
      { at: [side * 2.6, 5.6, 0.9], size: [1.1, 1, 0.6], colors: [PINK] },
      {
        at: [side * 2.3, 2.3, 2.7],
        size: [1.9, 2.1, 0.5],
        colors: [eyes, coat],
      },
      { at: [side * 2, 2.4, 2.9], size: [0.9, 1.9, 0.5], colors: [DARK, coat] },
      {
        at: [side * 2.3, 2.9, 2.86],
        size: [2, 0.6, 0.3],
        colors: [eyes, lids],
      },
      {
        at: [side * 2, 2.9, 2.96],
        size: [0.9, 0.6, 0.5],
        colors: [DARK, lids],
      },
    ]),
  ];
}

const CHIN = 4.4;

/** Sitting, a little head-heavy on purpose: it must be known at a glance. */
function sittingCat(fur: Fur): PropModel {
  const { coat, light } = fur;
  return [
    { at: [0, 0, -1], size: [6.4, 5, 6.4], colors: [coat] },
    { at: [0, 0.6, 2], size: [3.8, 3.6, 0.9], colors: [light] },
    { at: [-1.6, 0, 2.6], size: [2, 1.3, 2.2], colors: [light] },
    { at: [1.6, 0, 2.6], size: [2, 1.3, 2.2], colors: [light] },
    { at: [0, 3.9, 1.2], size: [5.4, 1, 4.8], colors: [COLLAR] },
    {
      at: [0, 3.1, 3.7],
      size: [1.2, 1.2, 0.6],
      colors: [0xffc83d],
      isLit: true,
    },
    ...head(fur).map(({ at: [x, y, z], ...box }): PropBox => ({
      ...box,
      at: [x, y + CHIN, z + 1.4],
    })),
  ];
}

/** In the middle of a jump: its belly along the way, its paws and its tail stretched out. */
function leapingCat(fur: Fur): PropModel {
  const { coat, light } = fur;
  return [
    { at: [0, 0, -0.5], size: [5.4, 4.6, 10], colors: [coat] },
    { at: [0, -0.3, 1], size: [3.4, 1, 5], colors: [light] },
    { at: [0, -0.2, 3.4], size: [6, 5.2, 1.4], colors: [COLLAR] },
    ...[-1.7, 1.7].flatMap((x): PropBox[] => [
      { at: [x, -0.6, 7.4], size: [1.8, 1.8, 6], colors: [coat] },
      { at: [x, -0.7, 10.8], size: [2, 2, 1.8], colors: [light] },
      { at: [x, -0.2, -7.4], size: [2, 2, 5.4], colors: [coat] },
      { at: [x, -0.3, -10.6], size: [2.2, 2.2, 1.6], colors: [light] },
    ]),
    { at: [0, 3, -8.4], size: [1.7, 1.7, 6.4], colors: [coat] },
    { at: [0, 3, -12.3], size: [1.7, 1.7, 1.8], colors: [light] },
    ...head(fur).map(({ at: [x, y, z], ...box }): PropBox => ({
      ...box,
      at: [x, y + 1.4, z + 6.4],
    })),
  ];
}

/** It turns around its root. */
function tail({ coat, light }: Fur): PropModel {
  return [
    { at: [1.6, 0, 0], size: [4.6, 1.7, 1.7], colors: [coat] },
    { at: [3.8, 0.8, 0], size: [1.7, 4.4, 1.6], colors: [coat] },
    { at: [4.4, 4.8, 0], size: [1.7, 2, 1.7], colors: [light] },
  ];
}

export interface Cat {
  sitting: PropModel;
  /** Only the sitting one wags it. */
  tail: PropModel;
  leaping: PropModel;
}

function cat(fur: Fur): Cat {
  return {
    sitting: sittingCat(fur),
    tail: tail(fur),
    leaping: leapingCat(fur),
  };
}

export const GREY_CAT = cat(GREY);
export const BLACK_CAT = cat(BLACK);

/** The one that lives in the cup: nobody sees the rest of it. */
export const CREAM_HEAD: PropModel = head(CREAM);
export const CREAM_PAWS: PropModel = [-2.6, 2.6].flatMap((x): PropBox[] => [
  { at: [x, -2.4, 0], size: [2.8, 3.4, 2], colors: [CREAM.coat] },
  // Its toes, darker than the cup
  ...[-0.9, 0, 0.9].map((toe): PropBox => ({
    at: [x + toe, -2.5, 0.9],
    size: [0.6, 1.4, 0.6],
    colors: [0xb9803f],
  })),
]);

const TRAY_SIZE = 15;
export const TRAY: PropModel = [
  { at: [0, 0, 0], size: [TRAY_SIZE, 0.8, TRAY_SIZE], colors: [0xf7a8c4] },
  ...[-1, 1].flatMap((side): PropBox[] => [
    {
      at: [(side * TRAY_SIZE) / 2, -0.2, 0],
      size: [1.2, 1.4, TRAY_SIZE + 1.2],
      colors: [0xd9527f],
    },
    {
      at: [0, -0.2, (side * TRAY_SIZE) / 2],
      size: [TRAY_SIZE, 1.4, 1.2],
      colors: [0xd9527f],
    },
  ]),
];

export const CUP_HEIGHT = 7;
const CUP_WIDTH = 9;
const CUP_FRONT = CUP_WIDTH / 2;
/** A pink heart, one row after the other: from its middle, and its width. */
const HEART_ROWS: readonly (readonly [x: number, y: number, width: number])[] =
  [
    [0, 1.2, 1],
    [0, 2.2, 3],
    [0, 3.2, 5],
    [-1.5, 4.2, 2],
    [1.5, 4.2, 2],
  ];
export const CUP: PropModel = [
  {
    at: [0, 0, 0],
    size: [CUP_WIDTH, CUP_HEIGHT, CUP_WIDTH],
    colors: [0xffffff],
  },
  { at: [0, CUP_HEIGHT - 0.1, 0], size: [7.6, 0.3, 7.6], colors: [0x8a5a3a] },
  { at: [-5.6, 1.4, 0], size: [2.4, 1.2, 1.6], colors: [0xffffff] },
  { at: [-5.6, 5, 0], size: [2.4, 1.2, 1.6], colors: [0xffffff] },
  { at: [-6.6, 1.4, 0], size: [1.2, 4.8, 1.6], colors: [0xffffff] },
  ...HEART_ROWS.map(([x, y, width]): PropBox => ({
    at: [x, y, CUP_FRONT],
    size: [width, 1.05, 0.5],
    colors: [0xff5c8a],
  })),
];

/** With a paw of cocoa: this is a « Catpucchino ». */
export const FOAM: PropModel = [
  { at: [0, 0, 0], size: [6.8, 1.2, 6.8], colors: [0xfff6e6] },
  { at: [0, 0.6, 1], size: [2.8, 0.9, 2], colors: [0x7a4a2a] },
  ...[-1, 1].flatMap((side): PropBox[] => [
    { at: [side * 0.8, 0.6, -1.6], size: [1, 0.9, 1.4], colors: [0x7a4a2a] },
    { at: [side * 2.3, 0.6, -0.5], size: [1, 0.9, 1.4], colors: [0x7a4a2a] },
  ]),
];
