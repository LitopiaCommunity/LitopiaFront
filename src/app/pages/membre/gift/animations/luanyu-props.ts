import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

const PURPLE = 0x5a2f96;
const GOLD = 0xffc83d;
const PAGE = 0xf6ecd0;
const NAVY = 0x1e2740;
const WHITE_STONE = 0xefe9dc;
const STONE = 0xb39c68;
const PALE_STONE = 0xe6d6a8;
const IRON = 0x23252e;
const AMBER = 0xf2b04e;
const DOOR = 0x6b4326;
const SLATE = 0x35303f;
/** Off, then on. */
const WINDOW = [0x5d7593, 0xffec94] as const;

/** What is under the pages, and the pages: the hinge is as high as their top. */
export const HINGE = 2;
const COVER_WIDTH = 13.5;

/** Half of the open book, on one side of the hinge. */
function half(side: 1 | -1): PropModel {
  return [
    {
      at: [(side * COVER_WIDTH) / 2, -HINGE, 0],
      size: [COVER_WIDTH, 1, 18],
      colors: [PURPLE],
    },
    {
      at: [side * 6.2, 1 - HINGE, 0],
      size: [12.4, 1, 16],
      colors: [PAGE],
    },
  ];
}

export const BACK_COVER: PropModel = half(-1);

/** Its outside is under it when the book is open. */
export const FRONT_COVER: PropModel = [
  ...half(1),
  { at: [6.7, -2.4, 0], size: [5, 0.5, 5], colors: [GOLD], isLit: true },
  ...[-7.6, 7.6].map((z): PropBox => ({
    at: [12, -2.3, z],
    size: [3.4, 0.5, 3.2],
    colors: [GOLD],
  })),
  { at: [13.6, -2.2, 0], size: [1, 2.6, 4], colors: [GOLD] },
];

export const SHOP_HEIGHT = 9;
/** Low, so that the roof stays under the plaque of a phone. */
export const STOREY_HEIGHT = 4.6;

const SPINES = [0x8a4fd6, 0xd8413a, 0x3f8fd6, 0x3fae5a];

/** The ground floor: dark shop windows, full of books. */
export const SHOP: PropModel = [
  { at: [0, 0, 0], size: [16, 6.4, 12], colors: [NAVY] },
  { at: [0, 6.4, 0], size: [16, 2.6, 12], colors: [WHITE_STONE] },
  { at: [0, 5.6, 0], size: [17.6, 0.9, 13.6], colors: [WHITE_STONE] },
  { at: [0, 0, 6], size: [3, 5, 0.6], colors: [DOOR] },
  { at: [0.8, 2.2, 6.3], size: [0.6, 0.6, 0.4], colors: [GOLD] },
  // An open book above the door
  { at: [-1.2, 6.9, 6.2], size: [2.2, 1.7, 0.6], colors: [PURPLE] },
  { at: [1.2, 6.9, 6.2], size: [2.2, 1.7, 0.6], colors: [PURPLE] },
  ...[-4.9, 4.9].flatMap((x): PropBox[] => [
    {
      at: [x, 1.2, 6],
      size: [4.8, 3.9, 0.4],
      colors: [AMBER],
      isLit: true,
    },
    ...SPINES.map((color, rank): PropBox => ({
      at: [x - 1.65 + rank * 1.1, 1.2, 6.2],
      size: [0.9, 2.1 + ((rank * 7) % 3) * 0.4, 0.4],
      colors: [color],
    })),
  ]),
  ...[-2.9, 2.9].map((z): PropBox => ({
    at: [8, 1.2, z],
    size: [0.4, 3.9, 4],
    colors: [AMBER],
    isLit: true,
  })),
];

/** Its balcony, three windows in front and two on the side that is seen. */
export const STOREY: PropModel = [
  { at: [0, -1.5, 0], size: [14.6, 2, 10.6], colors: [STONE] },
  { at: [0, 0, 0], size: [15, 4, 11], colors: [STONE] },
  { at: [0, 3.9, 0], size: [16.6, 0.7, 12.6], colors: [PALE_STONE] },
  { at: [0, 0.1, 0], size: [16, 0.9, 12], colors: [IRON] },
  ...[-4.8, 0, 4.8].map((x): PropBox => ({
    at: [x, 1, 5.5],
    size: [2.4, 2.7, 0.4],
    colors: [...WINDOW],
    isLit: true,
  })),
  ...[-2.7, 2.7].map((z): PropBox => ({
    at: [7.5, 1, z],
    size: [0.4, 2.7, 2.4],
    colors: [...WINDOW],
    isLit: true,
  })),
];

export const ROOF: PropModel = [
  { at: [0, -0.2, 0], size: [15.6, 1, 11.6], colors: [PALE_STONE] },
  { at: [0, 0.8, 0], size: [14.6, 3.4, 10.6], colors: [SLATE] },
  { at: [0, 4.2, 0], size: [11.6, 2, 7.6], colors: [SLATE] },
  ...[-4.6, 0, 4.6].flatMap((x): PropBox[] => [
    { at: [x, 0.9, 5], size: [2.8, 3.2, 1.6], colors: [PALE_STONE] },
    {
      at: [x, 1.3, 5.7],
      size: [1.5, 1.9, 0.5],
      colors: [...WINDOW],
      isLit: true,
    },
  ]),
  { at: [4, 6, -1], size: [2.4, 2, 2.4], colors: [0xa5573c] },
];

/** The name of the street, on its bracket: it goes to the right of where it is fixed. */
export const STREET_SIGN: PropModel = [
  { at: [4.6, 1.9, 0], size: [9.6, 0.8, 0.8], colors: [IRON] },
  { at: [5, -4.2, 0], size: [9, 6, 0.8], colors: [0x2f7d4a] },
  { at: [5, -3.5, 0.3], size: [7.6, 4.6, 0.8], colors: [0x2459b8] },
  { at: [5, -1.2, 0.6], size: [3, 0.9, 0.8], colors: [0xffffff], isLit: true },
  {
    at: [5, -2.8, 0.6],
    size: [5.6, 0.9, 0.8],
    colors: [0xffffff],
    isLit: true,
  },
];

/** Torn pages, that swing down. */
export const PAGES: ParticleKind = {
  shapes: [
    [
      '........',
      '.44444..',
      '.422243.',
      '.444443.',
      '.422243.',
      '.444443.',
      '..33333.',
      '........',
    ],
    [
      '........',
      '...444..',
      '.444244.',
      '.42244..',
      '.444224.',
      '..42444.',
      '..444...',
      '........',
    ],
  ],
  colors: [0xfaf0d6, 0xeadcb4],
  size: [4, 6.5],
  life: [0.8, 1.3],
  speed: [26, 50],
  spread: 1.2,
  gravity: 52,
  wander: 3,
};

/** What a tower of stone leaves in the air. */
export const STONE_DUST: ParticleKind = {
  shapes: ['smoke'],
  colors: [0xd9cba4, 0xb9aa86, 0xefe6cd],
  size: [7, 13],
  life: [0.7, 1.2],
  speed: [8, 26],
  spread: 1.3,
  gravity: -4,
  wander: 2,
};
