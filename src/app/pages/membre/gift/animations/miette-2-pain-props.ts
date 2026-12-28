import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS } from '../../../../characters/animation/toolbox/models';

const SAND = 0xe8d49a;
const SHADED_SAND = 0xd4bc7b;
const DEEP_SAND = 0xbfa060;
const DARK = 0x4a3520;
const ABYSS = 0x0d0906;

/**
 * The piece of desert that he digs. Nothing can be drawn under the feet of a character: he stands on top of it,
 * and really goes down into it.
 */
export const GROUND = 11;
/** The middle of each hole, to the left and to the right of him. */
export const HOLE = 12.5;
export const HOLE_DEPTH_MIDDLE = -2.25;
const HOLE_WIDTH = 17;
const EDGE = 26;
const BACK = -13.5;
const HOLE_BACK = -10;
const HOLE_FRONT = 5.5;
const FRONT = 8;

type Span = readonly [from: number, to: number];

function box(
  [left, right]: Span,
  [bottom, top]: Span,
  [back, front]: Span,
  color: number,
): PropBox {
  return {
    at: [(left + right) / 2, bottom, (back + front) / 2],
    size: [right - left, top - bottom, front - back],
    colors: [color],
  };
}

/** All around the two holes. */
function layer(height: Span, color: number): PropModel {
  const near = HOLE - HOLE_WIDTH / 2;
  const far = HOLE + HOLE_WIDTH / 2;
  const middle: Span = [HOLE_BACK, HOLE_FRONT];
  return [
    box([-EDGE, EDGE], height, [BACK, HOLE_BACK], color),
    box([-EDGE, EDGE], height, [HOLE_FRONT, FRONT], color),
    box([-EDGE, -far], height, middle, color),
    box([-near, near], height, middle, color),
    box([far, EDGE], height, middle, color),
  ];
}

/** The back of a hole, darker and darker: it seems to have no bottom. */
function abyss(middle: number): PropModel {
  const width: Span = [
    middle - HOLE_WIDTH / 2 + 0.05,
    middle + HOLE_WIDTH / 2 - 0.05,
  ];
  const wall: Span = [HOLE_BACK - 0.5, HOLE_BACK + 0.2];
  return [
    box(width, [10.2, GROUND - 0.3], wall, DEEP_SAND),
    { ...box(width, [9, 10.2], wall, DARK), isLit: true },
    { ...box(width, [0, 9], wall, ABYSS), isLit: true },
  ];
}

const CACTUS: PropModel = [
  { at: [-23.6, GROUND, -11], size: [3.6, 13, 3.6], colors: [0x4f9a3d] },
  { at: [-23.6, GROUND + 13, -11], size: [2.6, 0.6, 2.6], colors: [0x8fce5e] },
  { at: [-20.4, GROUND + 5, -11], size: [3, 2.4, 2.4], colors: [0x468a37] },
  { at: [-19.6, GROUND + 7.4, -11], size: [2.4, 3.6, 2.4], colors: [0x4f9a3d] },
  {
    at: [-23.6, GROUND + 13.6, -11],
    size: [1.6, 1.4, 1.6],
    colors: [0xff7fae],
  },
];

/** Dry twigs and stones, on the half where nothing happens yet. */
const DRY_BUSH: PropModel = [
  { at: [11, GROUND, -12], size: [0.9, 4.4, 0.9], colors: [0x8a5a2b] },
  { at: [9.4, GROUND + 1.6, -12], size: [2.4, 0.8, 0.8], colors: [0x7a4e24] },
  { at: [8.4, GROUND + 2.2, -12], size: [0.8, 3, 0.8], colors: [0x9c6b36] },
  { at: [12.5, GROUND + 2.6, -12], size: [2.4, 0.8, 0.8], colors: [0x7a4e24] },
  { at: [13.6, GROUND + 3.2, -12], size: [0.8, 2.8, 0.8], colors: [0x9c6b36] },
];
const STONES: PropModel = [
  { at: [23.4, GROUND, -4], size: [3, 1.8, 2.6], colors: [0xb08d57] },
  { at: [24.4, GROUND, -0.6], size: [1.6, 1, 1.6], colors: [0x9a7a4a] },
  { at: [15.5, 4.6, FRONT], size: [4, 1.8, 0.5], colors: [0xb08d57] },
  { at: [6, 1.4, FRONT], size: [2.6, 1.4, 0.5], colors: [0x9a7a4a] },
  { at: [-17, 5.4, FRONT], size: [2.8, 1.5, 0.5], colors: [0xb08d57] },
];

export const DESERT: PropModel = [
  ...layer([0, 3.5], DEEP_SAND),
  ...layer([3.5, 8], SHADED_SAND),
  ...layer([8, GROUND], SAND),
  ...abyss(-HOLE),
  ...abyss(HOLE),
  ...CACTUS,
  ...DRY_BUSH,
  ...STONES,
];

/** What closes a hole before he opens it: three by two pieces, that fly away. */
export const CLODS = [0, 1, 2, 3, 4, 5].map((rank) => {
  const width = HOLE_WIDTH / 3;
  const depth = (HOLE_FRONT - HOLE_BACK) / 2;
  const column = (rank % 3) - 1;
  const row = rank < 3 ? -1 : 1;
  const model: PropModel = [
    {
      at: [0, -3, 0],
      size: [width, 3, depth],
      colors: [SAND],
    },
  ];
  return {
    model,
    column,
    row,
    x: column * width,
    z: HOLE_DEPTH_MIDDLE + (row * depth) / 2,
  };
});

/** The sand thrown out, on the edge of a hole; lower in front, to let the hole be seen. */
export const RIM: PropModel = [
  { at: [-6, 0, -8.9], size: [6, 2.4, 3], colors: [SHADED_SAND] },
  { at: [0.5, 0, -9.2], size: [7, 3.4, 3], colors: [SAND] },
  { at: [6.4, 0, -8.9], size: [4.6, 1.8, 3], colors: [DEEP_SAND] },
  { at: [-5.5, 0, 8.6], size: [5, 1.2, 2.2], colors: [SAND] },
  { at: [1.2, 0, 8.8], size: [3.4, 0.8, 2], colors: [SHADED_SAND] },
  { at: [6.2, 0, 8.6], size: [4, 1.4, 2.2], colors: [SAND] },
];

/** From the middle of its handle, the blade towards +z. */
export const SHOVEL: PropModel = [
  { at: [0, -0.7, 1.5], size: [1.4, 1.4, 14], colors: [COLORS.wood] },
  { at: [0, -0.8, -6], size: [4.6, 1.6, 1.6], colors: [COLORS.darkWood] },
  { at: [0, -0.9, 9], size: [2.6, 1.8, 2], colors: [COLORS.darkStone] },
  { at: [0, -0.6, 12.6], size: [6.4, 1.2, 6], colors: [COLORS.iron] },
  { at: [0, -0.6, 16.2], size: [4, 1.2, 1.6], colors: [0xf4f7fa] },
];

/** A cube of jelly, more or less squashed, with a heart that shows through: what the hole was dug for. */
function jelly(width: number, height: number): PropModel {
  const front = width / 2;
  const eyes = [-1, 1].flatMap((side): PropBox[] => [
    {
      at: [side * width * 0.27, height * 0.42, front],
      size: [2.5, height * 0.36, 0.6],
      colors: [0xffffff],
    },
    {
      at: [side * width * 0.2, height * 0.44, front + 0.2],
      size: [1.2, height * 0.24, 0.7],
      colors: [0x1d3b2a],
    },
  ]);
  return [
    { at: [0, 0, 0], size: [width, height * 0.8, width], colors: [0x5fd38a] },
    {
      at: [0, height * 0.8, 0],
      size: [width - 1.6, height * 0.2, width - 1.6],
      colors: [0xa9f5c0],
    },
    {
      at: [0, height * 0.14, front],
      size: [3.4, height * 0.13, 0.7],
      colors: [0x1d7a4c],
    },
    ...eyes,
  ];
}

export const JELLY = jelly(9, 7);
export const FLAT_JELLY = jelly(11.4, 4.2);
export const TALL_JELLY = jelly(7.4, 9);

const GRAIN = [
  '........',
  '..333...',
  '.34443..',
  '.344432.',
  '.334322.',
  '..3222..',
  '........',
  '........',
];
const CRUMB = [
  '........',
  '.2333...',
  '234443..',
  '2344433.',
  '.234443.',
  '..22332.',
  '....22..',
  '........',
];

export const SAND_GRAINS: ParticleKind = {
  shapes: ['pebble', GRAIN],
  colors: [SAND, SHADED_SAND, DEEP_SAND],
  size: [4, 7],
  life: [0.4, 0.75],
  speed: [40, 72],
  spread: 0.9,
  gravity: 170,
};

/** Thick enough to hide him while he disappears. */
export const SAND_SPLASH: ParticleKind = {
  ...SAND_GRAINS,
  size: [7, 10],
  life: [0.18, 0.32],
  speed: [42, 80],
  spread: 0.6,
  gravity: 230,
};

export const BREADCRUMBS: ParticleKind = {
  shapes: [CRUMB],
  colors: [0xc98a3a, 0xe8b66a, 0xa8692a],
  size: [4, 6],
  life: [0.6, 1],
  speed: [22, 46],
  spread: 1.3,
  gravity: 90,
};

/** Around him at rest: they fall slowly. */
export const FALLING_CRUMBS: ParticleKind = {
  ...BREADCRUMBS,
  size: [4, 5],
  life: [1.4, 1.8],
  speed: [-24, -16],
  spread: 0.15,
  gravity: 0,
  wander: 2,
};

export const JELLY_DROPS: ParticleKind = {
  shapes: ['drop'],
  colors: [0x5fd38a, 0xa9f5c0],
  size: [4, 5],
  life: [0.3, 0.5],
  speed: [24, 40],
  spread: 1.3,
  gravity: 130,
};
