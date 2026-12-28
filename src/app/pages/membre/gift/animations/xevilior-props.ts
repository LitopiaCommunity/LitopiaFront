import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

type Spot = PropBox['at'];

/** An animal that shouts: its head and its mouth move on their own. */
export interface Animal {
  body: PropModel;
  /** It stands on the neck. From the first shade to the second one, the eyes squeeze shut. */
  head: PropModel;
  /** Wide open; it hangs from its top. */
  mouth: PropModel;
  /** From the ground under the animal. */
  neck: Spot;
  /** From the neck. */
  lips: Spot;
}

const DARK = 0x241a20;
const WHITE = 0xffffff;
const THROAT = 0x6b1626;
const TONGUE = 0xff6f86;
const PAW = 0xff5c8a;

/** The same box on the left and on the right. */
function pair({ at: [x, y, z], ...box }: PropBox): PropBox[] {
  return [
    { ...box, at: [-x, y, z] },
    { ...box, at: [x, y, z] },
  ];
}

function legs(
  color: number,
  {
    x,
    z,
    height,
    size,
  }: { x: number; z: number; height: number; size: number },
): PropBox[] {
  return [-z, z].flatMap((depth) =>
    pair({ at: [x, 0, depth], size: [size, height, size], colors: [color] }),
  );
}

/** Round and white; squeezed, only a dark line is left. */
function eyes(coat: number, [x, y, z]: Spot, size: number): PropBox[] {
  return [
    ...pair({
      at: [x, y, z],
      size: [size, size, 0.6],
      colors: [WHITE, coat],
    }),
    ...pair({
      at: [x - size * 0.16, y + size * 0.12, z + 0.2],
      size: [size * 0.56, size * 0.66, 0.6],
      colors: [DARK, coat],
    }),
    ...pair({
      at: [x, y + size * 0.36, z + 0.35],
      size: [size * 1.05, size * 0.3, 0.4],
      colors: [WHITE, DARK],
    }),
    ...pair({
      at: [x - size * 0.16, y + size * 0.34, z + 0.45],
      size: [size * 0.56, size * 0.34, 0.4],
      colors: [DARK, DARK],
    }),
  ];
}

/** `lip` goes around it. */
function mouth(lip: number, width: number, height: number): PropModel {
  return [
    {
      at: [0, -height - 0.8, -0.4],
      size: [width + 1.4, height + 0.8, 1],
      colors: [lip],
    },
    { at: [0, -height, 0], size: [width, height, 1], colors: [THROAT] },
    {
      at: [0, -height, 0.3],
      size: [width * 0.65, height * 0.4, 1],
      colors: [TONGUE],
    },
  ];
}

const BROWN = 0x8a5232;
const CREAM = 0xfff0d6;
const MUZZLE = 0xffb3b0;
const GOLD = 0xffc83d;
export const COW: Animal = {
  body: [
    ...legs(CREAM, { x: 2.8, z: 4, height: 4, size: 2.6 }),
    { at: [0, 3.4, -0.5], size: [9, 7.6, 12], colors: [BROWN] },
    { at: [-3.2, 6, -2.5], size: [3.2, 5.3, 4.4], colors: [CREAM] },
    { at: [3.2, 4.4, 1], size: [3.2, 4.4, 4], colors: [CREAM] },
    { at: [0, 8.6, 5], size: [5, 1.2, 2.6], colors: [0xd8402f] },
    { at: [0, 5.8, 6.2], size: [2.4, 2.6, 1.6], colors: [GOLD], isLit: true },
  ],
  head: [
    { at: [0, 0, 0], size: [8, 7.4, 6], colors: [BROWN] },
    { at: [0, 3, 0.2], size: [2.4, 4.6, 6.2], colors: [CREAM] },
    { at: [0, 0.4, 2.6], size: [6.6, 3.2, 2.6], colors: [MUZZLE] },
    ...pair({ at: [1.6, 1.8, 3.8], size: [1, 1, 0.5], colors: [0xc96b72] }),
    ...pair({ at: [5, 4.6, -0.6], size: [3, 1.8, 1.4], colors: [BROWN] }),
    ...pair({ at: [3, 7.2, -0.6], size: [1.5, 1.8, 1.5], colors: [CREAM] }),
    ...pair({ at: [3.5, 8.6, -0.6], size: [1.2, 1.4, 1.2], colors: [CREAM] }),
    ...eyes(BROWN, [2.5, 3.9, 3], 2.2),
  ],
  mouth: mouth(MUZZLE, 4.4, 3.4),
  neck: [0, 8, 4.6],
  lips: [0, 1.4, 3.7],
};

const PINK = 0xff9fb8;
const DEEP_PINK = 0xe8718f;
export const PIG: Animal = {
  body: [
    ...legs(DEEP_PINK, { x: 2.4, z: 3, height: 3, size: 2.4 }),
    { at: [0, 2.2, -0.5], size: [8.6, 7, 10], colors: [PINK] },
    { at: [0, 6.2, -6], size: [1.4, 1.4, 1.6], colors: [DEEP_PINK] },
    { at: [0.9, 7.3, -6.6], size: [1.4, 1.4, 1.4], colors: [DEEP_PINK] },
  ],
  head: [
    { at: [0, 0, 0], size: [8, 6.8, 6], colors: [PINK] },
    { at: [0, 1.5, 3], size: [4.4, 3, 1.8], colors: [DEEP_PINK] },
    ...pair({ at: [1, 2.3, 3.8], size: [0.9, 1.4, 0.5], colors: [0x9c3553] }),
    ...pair({ at: [3.1, 6, 1], size: [2.6, 1.8, 2], colors: [DEEP_PINK] }),
    ...pair({ at: [3.8, 4.6, 2.4], size: [2, 1.8, 1.6], colors: [DEEP_PINK] }),
    ...eyes(PINK, [2.6, 3.4, 3], 2),
  ],
  mouth: mouth(PINK, 3.8, 3),
  neck: [0, 4.6, 4],
  lips: [0, 1.5, 3.2],
};

const WOOL = 0xfbf7ee;
const SHADED_WOOL = 0xe6dfd2;
const FACE = 0xe0b394;
export const SHEEP: Animal = {
  body: [
    ...legs(FACE, { x: 2.6, z: 3, height: 5, size: 2.2 }),
    { at: [0, 3.4, -0.5], size: [10, 8, 11], colors: [WOOL] },
    { at: [0, 4.6, -0.5], size: [11.4, 5.4, 8], colors: [SHADED_WOOL] },
    { at: [0, 11, -1], size: [7, 1.4, 7], colors: [SHADED_WOOL] },
  ],
  head: [
    { at: [0, 0, 0], size: [6.4, 7, 5.4], colors: [FACE] },
    { at: [0, 5.8, -0.4], size: [8, 3, 6.6], colors: [WOOL] },
    { at: [0, 8.4, -0.2], size: [5.4, 1.6, 4.6], colors: [SHADED_WOOL] },
    ...pair({ at: [4.4, 3.8, -0.4], size: [2.8, 1.6, 1.4], colors: [FACE] }),
    { at: [0, 2.2, 2.6], size: [1.8, 1.2, 0.8], colors: [0xb87862] },
    ...eyes(FACE, [2, 3.3, 2.7], 2),
  ],
  mouth: mouth(FACE, 3.2, 2.8),
  neck: [0, 8.4, 4.2],
  lips: [0, 1.9, 2.8],
};

const BEAK = 0xff9a2e;
const COMB = 0xe5291f;
/** The star of the story: larger than life. */
export const HEN: Animal = {
  body: [
    ...pair({ at: [1.5, 0, 0.4], size: [1, 2, 1], colors: [BEAK] }),
    ...pair({ at: [1.5, 0, 1.2], size: [1.8, 0.6, 2.4], colors: [BEAK] }),
    { at: [0, 1.6, 0], size: [6.4, 5, 7], colors: [WHITE] },
    { at: [0, 4.4, -3.8], size: [4, 4, 2], colors: [WHITE] },
    { at: [0, 6.6, -4.8], size: [2.4, 2.6, 1.6], colors: [SHADED_WOOL] },
  ],
  head: [
    { at: [0, 0, 0], size: [4.8, 5.4, 4.4], colors: [WHITE] },
    { at: [0, 5, 0.9], size: [1.3, 1.6, 1.8], colors: [COMB] },
    { at: [0, 5, -0.8], size: [1.3, 2.4, 1.7], colors: [COMB] },
    { at: [0, 2.2, 2.8], size: [2.4, 1.1, 2.6], colors: [BEAK] },
    { at: [0, -0.4, 2.3], size: [1.4, 1.8, 0.8], colors: [COMB] },
    ...eyes(WHITE, [1.5, 2.9, 2.2], 1.6),
    // White on white: the squeezed eyes need nothing more, the open ones do
    ...pair({
      at: [2.42, 3, 1],
      size: [0.3, 1.3, 1.3],
      colors: [DARK, WHITE],
    }),
  ],
  mouth: [
    { at: [0, -1.6, 0], size: [2, 1.6, 1.8], colors: [THROAT] },
    { at: [0, -2.4, 0], size: [2.4, 0.9, 2.4], colors: [BEAK] },
  ],
  neck: [0, 5.8, 2.2],
  lips: [0, 2.3, 2.8],
};

/** It turns around the shoulder; for the left of the screen. */
export const HEN_WING: PropModel = [
  { at: [-0.5, -4, -0.3], size: [1.1, 4.2, 5], colors: [SHADED_WOOL] },
  { at: [-0.5, -4.8, -1.2], size: [1, 1.2, 3], colors: [WHITE] },
];

const GINGER = 0xf09a3e;
const STRIPE = 0xc9661f;
/** A regular of La Ronronnerie, sitting. */
export const CAT: Animal = {
  body: [
    { at: [0, 0, -1.5], size: [6.4, 5.4, 6.4], colors: [GINGER] },
    { at: [0, 3.4, 0], size: [5.2, 5, 4.6], colors: [GINGER] },
    { at: [0, 3, 2.2], size: [3, 4.4, 0.8], colors: [WHITE] },
    { at: [0, 4, -2], size: [6.7, 1.2, 4], colors: [STRIPE] },
    ...pair({ at: [1.6, 0, 2.2], size: [1.8, 4, 2], colors: [GINGER] }),
    ...pair({ at: [1.6, 0, 2.7], size: [2, 1.4, 2.4], colors: [WHITE] }),
  ],
  head: [
    { at: [0, 0, 0], size: [8, 6.6, 6], colors: [GINGER] },
    { at: [0, 0, 2.7], size: [4.2, 2.4, 1.4], colors: [WHITE] },
    { at: [0, 1.7, 3.3], size: [1.4, 0.9, 0.8], colors: [PAW] },
    { at: [0, 5, 0.2], size: [1.2, 1.9, 6.2], colors: [STRIPE] },
    ...pair({ at: [2.7, 6.4, 0], size: [2.4, 2, 1.8], colors: [GINGER] }),
    ...pair({ at: [2.9, 8.2, 0], size: [1.3, 1.2, 1.4], colors: [STRIPE] }),
    ...pair({ at: [2.7, 6.4, 0.8], size: [1.2, 1.4, 0.6], colors: [MUZZLE] }),
    ...eyes(GINGER, [2.3, 2.5, 3], 2.2),
  ],
  // Only its tongue: it licks its lips
  mouth: [{ at: [0, -1.6, 0], size: [1.7, 2, 0.8], colors: [TONGUE] }],
  neck: [0, 7.6, 0.8],
  lips: [0, 0.8, 3.4],
};

/** It stands up and waves. */
export const CAT_TAIL: PropModel = [
  { at: [0, 0, 0], size: [1.7, 6, 1.7], colors: [GINGER] },
  { at: [0.6, 5.4, 0], size: [1.7, 2.4, 1.7], colors: [STRIPE] },
  { at: [1.2, 7.4, 0], size: [1.7, 1.8, 1.7], colors: [WHITE] },
];

const STRAW = 0xdcae3a;
/** Under the sheep and the pig: nobody hides them. */
export const HAY: PropModel = [
  { at: [0, 0, 0], size: [13, 6, 11], colors: [STRAW] },
  ...pair({ at: [3.6, -0.1, 0], size: [1.2, 6.3, 11.4], colors: [0xa8481f] }),
];

/** One line of a shout, that goes upwards. */
export const SHOUT: PropModel = [
  {
    at: [0, 0, 0],
    size: [1.3, 4, 1.3],
    colors: [0xffb02e],
    isLit: true,
  },
];

/** Skin coloured, along the raised arm: hush. */
export const FINGER: PropModel = [
  { at: [0, -0.6, 2.8], size: [1.8, 1.8, 5], colors: [0xffe3c4], isLit: true },
  // Its shadow on his face, or else nobody would see it there
  { at: [0.5, 1.1, 2.8], size: [2.8, 0.3, 5.8], colors: [0xc08a68] },
];

const SPONGE = 0xc98544;
const ICING = 0xfff4e2;
const CAKE_FRONT = 6;
/** For the cats of La Ronronnerie: a paw on the front, and another one on the top. */
export const CAKE: PropModel = [
  { at: [0, -0.9, 0], size: [15, 0.9, 15], colors: [0xf7a8c4] },
  { at: [0, 0, 0], size: [12, 6.4, 12], colors: [SPONGE] },
  { at: [0, 2.6, 0], size: [12.2, 0.9, 12.2], colors: [PAW] },
  { at: [0, 5, 0], size: [12.8, 2.4, 12.8], colors: [ICING] },
  ...[
    [-5, 1.8],
    [-2.4, 1],
    [5, 1.4],
    [2.6, 2],
  ].map(([x, length]): PropBox => ({
    at: [x, 5 - length, CAKE_FRONT],
    size: [1.7, length + 0.2, 0.8],
    colors: [ICING],
  })),
  ...[-4.2, 0, 4.2].flatMap((x): PropBox[] => [
    { at: [x, 7.4, -3.6], size: [2.5, 2.3, 2.5], colors: [COMB] },
    { at: [x + 0.3, 9.6, -3.6], size: [0.6, 1.4, 0.6], colors: [0x4c9a3c] },
  ]),
  ...pair({ at: [4.8, 7.4, 3.8], size: [2.1, 2, 2.1], colors: [COMB] }),
  { at: [0, 7.3, 2.6], size: [3.6, 0.7, 2.8], colors: [PAW] },
  ...pair({ at: [1, 7.3, -0.3], size: [1.3, 0.7, 1.7], colors: [PAW] }),
  ...pair({ at: [2.9, 7.3, 0.9], size: [1.3, 0.7, 1.7], colors: [PAW] }),
];
