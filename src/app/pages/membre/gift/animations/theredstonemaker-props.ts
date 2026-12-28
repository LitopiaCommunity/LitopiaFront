import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS } from '../../../../characters/animation/toolbox/models';

const CREAM = 0xf0dfb8;
const LACQUER = 0xb52b26;
const TILES = 0xec7a26;
const DARK_TILES = 0xb04a17;
const LANTERN = 0xffd98a;
const IRON = 0x5b6068;
const DARK_IRON = 0x3d4148;
const WOOL = 0xead8b6;
const MUZZLE = 0xfffaf0;

/** His lever: the stone stays, the handle tips over around its foot. */
export const LEVER_STONE: PropModel = [
  { at: [0, 0, 0], size: [7, 6, 7], colors: [COLORS.stone] },
  { at: [0, 6, 0], size: [4, 1, 5], colors: [COLORS.darkStone] },
];
export const LEVER_HANDLE: PropModel = [
  { at: [0, 0, 0], size: [1.9, 8, 1.9], colors: [COLORS.wood] },
  { at: [0, 8, 0], size: [3, 3, 3], colors: [COLORS.redstone], isLit: true },
];

/** Dark, then lit. */
export const REDSTONE_DUST: PropModel = [
  { at: [0, 0, 0], size: [3.6, 0.7, 2.4], colors: [0x5a1210, 0xff3a24] },
  {
    at: [0, 0.2, 0],
    size: [1.8, 0.8, 1.2],
    colors: [0x7a1a16, 0xffa07a],
    isLit: true,
  },
];

/** « Chaque cerisier est fait à la main avec de la laine ». */
export const CHERRY_TREE: PropModel = [
  { at: [0, 0, 0], size: [3, 15, 3], colors: [0x4a2c20] },
  { at: [3, 10, 0], size: [5, 2, 2], colors: [0x4a2c20] },
  { at: [-0.5, 14, 0], size: [12, 8, 11], colors: [0xf59ac4] },
  { at: [1, 21, 0.5], size: [8, 5, 8], colors: [0xffbcd9] },
  { at: [4, 12, 3], size: [6, 6, 6], colors: [0xffbcd9] },
  { at: [-4, 12.5, 3.5], size: [5, 5, 5], colors: [0xe879ad] },
];

/** Orange tiles, whose corners turn up. */
function roof(width: number, y: number): PropBox[] {
  const corner = width / 2 - 0.9;
  return [
    { at: [0, y, 0], size: [width, 1.5, width], colors: [DARK_TILES] },
    {
      at: [0, y + 1.5, 0],
      size: [width - 3, 1.6, width - 3],
      colors: [TILES],
    },
    {
      at: [0, y + 3.1, 0],
      size: [width - 7, 1.4, width - 7],
      colors: [TILES],
    },
    ...[-corner, corner].flatMap((x) =>
      [-corner, corner].map((z): PropBox => ({
        at: [x, y + 0.6, z],
        size: [2.8, 3, 2.8],
        colors: [TILES],
      })),
    ),
  ];
}

function storey(width: number, height: number, roofWidth: number): PropModel {
  const post = width / 2 - 0.4;
  return [
    { at: [0, 0, 0], size: [width, height, width], colors: [CREAM] },
    ...[-post, post].flatMap((x) =>
      [-post, post].map((z): PropBox => ({
        at: [x, 0, z],
        size: [2, height, 2],
        colors: [LACQUER],
      })),
    ),
    {
      at: [0, height - 1.6, 0],
      size: [width + 0.6, 1.6, width + 0.6],
      colors: [LACQUER],
    },
    ...roof(roofWidth, height),
  ];
}

const window = (x: number, y: number, z: number): PropBox => ({
  at: [x, y, z],
  size: [2.6, 3.4, 0.6],
  colors: [LANTERN],
  isLit: true,
});

/** How high each floor of the pagoda stands above the one below. */
export const STOREY_HEIGHTS = [12.5, 10.5, 8] as const;

export const PAGODA_STOREYS: readonly PropModel[] = [
  [
    ...storey(14.5, 8.5, 20),
    { at: [0, 0, 7.3], size: [5, 7.2, 0.8], colors: [LACQUER] },
    { at: [0, 0, 7.6], size: [3.2, 6.4, 0.8], colors: [0x3a1a14] },
    window(-4.7, 3, 7.3),
    window(4.7, 3, 7.3),
  ],
  [...storey(11.5, 6.5, 17), window(-2.7, 1.8, 5.8), window(2.7, 1.8, 5.8)],
  // Without a top: it is the hat of Pako
  [
    { at: [0, 0, 0], size: [9, 8, 9], colors: [CREAM] },
    { at: [0, 6.5, 0], size: [9.6, 1.6, 9.6], colors: [LACQUER] },
    window(0, 1.8, 4.6),
  ],
];

export const PAGODA_TOP: PropModel = [
  ...roof(14, 0),
  { at: [0, 4.4, 0], size: [2.4, 1.4, 2.4], colors: [COLORS.gold] },
  {
    at: [0, 5.8, 0],
    size: [1.2, 1.8, 1.2],
    colors: [COLORS.gold],
    isLit: true,
  },
];

/** Its ground is that of his bedroom, at the top of the temple. */
export const PAKO_HEIGHT = 12;
export const PAKO: PropModel = [
  { at: [0, 0, -0.6], size: [5, 6, 5], colors: [WOOL] },
  // The colours of his carpet
  { at: [0, 0.4, -0.6], size: [5.8, 1.2, 5.8], colors: [0x3f8fd6] },
  { at: [0, 1.6, -0.6], size: [5.8, 1.1, 5.8], colors: [COLORS.gold] },
  { at: [0, 2.7, -0.6], size: [5.8, 1.1, 5.8], colors: [0xe5492f] },
  { at: [0, 5, 0], size: [7, 7, 6.4], colors: [WOOL] },
  { at: [0, 4.6, 4], size: [3.4, 3.2, 3], colors: [MUZZLE] },
  { at: [0, 6.7, 5.4], size: [1.8, 1.1, 0.5], colors: [0x5a4236] },
  ...[-2.4, 2.4].flatMap((x): PropBox[] => [
    { at: [x, 7.9, 3.1], size: [1.6, 2, 0.5], colors: [COLORS.coal] },
    // The hat sends his ears to the sides
    { at: [x * 1.8, 9, -0.6], size: [2.6, 1.8, 2], colors: [0xe3d2b4] },
  ]),
];

/** Its front is where it goes. */
export const MINECART: PropModel = [
  { at: [0, 2, 0], size: [10, 1.4, 15], colors: [DARK_IRON] },
  ...[-4.6, 4.6].map((x): PropBox => ({
    at: [x, 2, 0],
    size: [1.4, 6.6, 15],
    colors: [IRON],
  })),
  ...[-7, 7].map((z): PropBox => ({
    at: [0, 2, z],
    size: [10.4, 6.6, 1.4],
    colors: [IRON],
  })),
  ...[-5, 5].map((x): PropBox => ({
    at: [x, 7.6, 0],
    size: [1.5, 1.2, 15.6],
    colors: [0x868c95],
  })),
  ...[-4.2, 4.2].flatMap((x) =>
    [-4.4, 4.4].map((z): PropBox => ({
      at: [x, 0.4, z],
      size: [1.6, 3, 3],
      colors: [COLORS.coal],
    })),
  ),
];

/** Between the rails: dark, then lit by the lever. */
const POWERED = {
  colors: [0x5a1210, 0xff3a24],
  isLit: true,
} as const;

/** The straight part of the track, in front of the temple. */
export const RAILS: PropModel = [
  ...Array.from({ length: 6 }, (_, rank): PropBox => ({
    at: [(rank - 2.5) * 5.6, 0, 0],
    size: [2.4, 0.5, 11],
    colors: [COLORS.wood],
  })),
  ...[-3.6, 3.6].map((z): PropBox => ({
    at: [0, 0.4, z],
    size: [32, 0.8, 1],
    colors: [0xa9aeb6],
  })),
  { at: [0, 0.3, 0], size: [32, 0.6, 1.8], ...POWERED },
];

/** A piece of the bends. */
export const BEND_RAIL: PropModel = [
  { at: [0, 0, 0], size: [11, 0.5, 2.4], colors: [COLORS.wood] },
  ...[-3.6, 3.6].map((x): PropBox => ({
    at: [x, 0.4, 0],
    size: [1, 0.8, x < 0 ? 5.6 : 8.6],
    colors: [0xa9aeb6],
  })),
  { at: [0, 0.3, 0], size: [1.8, 0.6, 7], ...POWERED },
];

const PETAL = ['........', '..33....', '.3443...', '.34443..', '..34432.'];
export const PETALS: ParticleKind = {
  shapes: [[...PETAL, '...332..', '........', '........']],
  colors: [0xffbcd9, 0xf59ac4, 0xe879ad],
  size: [3.5, 5],
  life: [0.9, 1.5],
  speed: [2, 10],
  spread: 1.4,
  gravity: 16,
  wander: 4,
};

export const REDSTONE_SPARKS: ParticleKind = {
  shapes: ['spark', 'pebble'],
  colors: [0xff3a24, 0xff7a5c, 0xc4160c],
  size: [3, 5.5],
  life: [0.3, 0.6],
  speed: [26, 58],
  spread: 1.3,
  gravity: 80,
};
