import {
  PARTICLE_KINDS,
  type ParticleKind,
} from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

/** From the ground to the soles of whoever stands on the island. */
export const ISLAND_HEIGHT = 5;
const CRUST = 1.8;

/** One after the other: the yellow stone of the End, snow, sand, mycelium. Two tones, so that blocks can be told apart. */
const GROUNDS: readonly PropBox['colors'][] = [
  [0xe6e6a4, 0xf6fbff, 0xeccf86, 0x94809c],
  [0xd6d58c, 0xdcebf7, 0xdcb968, 0x7b6885],
];

/** What the biomes are laid on: it stays yellow, this is still the End. */
export const ISLAND_ROCK: PropModel = [
  { at: [0, 1.6, 0], size: [28, 1.6, 14], colors: [0xcfcd84] },
  { at: [-1, 0, 0], size: [18, 1.6, 9], colors: [0xb5b26c] },
];

const TILE = 6.6;
/** From left to right: the edges are shorter, so that the island looks round. */
export const COLUMNS = [-2, -1, 0, 1, 2].map((rank) => ({
  x: rank * TILE,
  model: groundColumn(rank),
}));

function groundColumn(rank: number): PropModel {
  const tiles = Math.abs(rank) === 2 ? [-0.5, 0.5] : [-1, 0, 1];
  return tiles.map((place, index) => ({
    at: [0, ISLAND_HEIGHT - CRUST, place * TILE],
    size: [TILE, CRUST, TILE],
    colors: GROUNDS[Math.abs(rank + index) % 2],
  }));
}

const CHORUS = 0x8a5f96;
const CHORUS_FLOWER = 0xe6cdea;
export const CHORUS_PLANT: PropModel = [
  { at: [0, 0, 0], size: [2, 9, 2], colors: [CHORUS] },
  { at: [-2, 5, 0], size: [3, 1.8, 1.8], colors: [CHORUS] },
  { at: [-3.4, 5, 0], size: [1.8, 5, 1.8], colors: [CHORUS] },
  { at: [2, 3, 0], size: [3, 1.8, 1.8], colors: [CHORUS] },
  { at: [3, 3, 0], size: [1.8, 4, 1.8], colors: [CHORUS] },
  { at: [0, 9, 0], size: [3.2, 3, 3.2], colors: [CHORUS_FLOWER] },
  { at: [-3.4, 10, 0], size: [2.6, 2.4, 2.6], colors: [CHORUS_FLOWER] },
  { at: [3, 7, 0], size: [2.4, 2.2, 2.4], colors: [CHORUS_FLOWER] },
];

const NEEDLES = 0x2f6b45;
const SNOW = 0xf6fbff;
export const SNOWY_FIR: PropModel = [
  { at: [0, 0, 0], size: [2.4, 4, 2.4], colors: [0x5c3a1e] },
  ...firTier(3, 10.5),
  ...firTier(8, 8),
  ...firTier(13, 5),
  { at: [0, 18, 0], size: [2, 2.4, 2], colors: [SNOW] },
];

function firTier(up: number, width: number): PropModel {
  return [
    { at: [0, up, 0], size: [width, 3.4, width], colors: [NEEDLES] },
    {
      at: [0, up + 3.4, 0],
      size: [width - 1.2, 1.6, width - 1.2],
      colors: [SNOW],
    },
  ];
}

const CACTUS_GREEN = 0x4f9a3c;
const SPINE = 0xf0f4c8;
export const CACTUS: PropModel = [
  { at: [0, 0, 0], size: [4.6, 16, 4.6], colors: [CACTUS_GREEN] },
  { at: [3.6, 6, 0], size: [3.4, 2.6, 2.6], colors: [CACTUS_GREEN] },
  { at: [4.6, 8, 0], size: [2.6, 5, 2.6], colors: [CACTUS_GREEN] },
  { at: [0, 16, 0], size: [2.8, 1.8, 2.8], colors: [0xff6fa8] },
  ...(
    [
      [-1.2, 2.5],
      [1.2, 5],
      [-1.2, 7.5],
      [1.2, 10],
      [-1.2, 12.5],
    ] as const
  ).flatMap(([side, up]): PropModel => [
    { at: [side, up, 2.4], size: [0.8, 0.8, 0.8], colors: [SPINE] },
    { at: [-2.4, up, side], size: [0.8, 0.8, 0.8], colors: [SPINE] },
  ]),
];

const CREAM = 0xeee3cc;
export const STALK_HEIGHT = 36;
export const STALK: PropModel = [
  { at: [0, 0, 0], size: [5.5, STALK_HEIGHT, 5.5], colors: [CREAM] },
  { at: [0, 0, 0], size: [7.5, 3, 7.5], colors: [0xdccfb4] },
];

const RED = 0xcf2f2a;
const SPOT = 0xfff8ee;
/** The hat of the giant mushroom: it stands on its rim. */
export const RED_HAT: PropModel = [
  { at: [0, 0.4, 0], size: [24, 4.6, 20], colors: [RED] },
  { at: [0, 5, 0], size: [18.5, 3, 15], colors: [RED] },
  { at: [0, 0, 0], size: [22, 0.6, 18], colors: [CREAM] },
  { at: [-8, 1.6, 9.9], size: [4, 2.6, 0.8], colors: [SPOT] },
  { at: [0.5, 1, 9.9], size: [5, 3, 0.8], colors: [SPOT] },
  { at: [8.5, 2, 9.9], size: [3, 2.4, 0.8], colors: [SPOT] },
  { at: [-5, 5.6, 7.4], size: [4, 1.8, 0.8], colors: [SPOT] },
  { at: [6, 5.8, 7.4], size: [3.4, 1.6, 0.8], colors: [SPOT] },
  { at: [-5, 7.8, 1], size: [5, 0.6, 5], colors: [SPOT] },
  { at: [5, 7.8, -2], size: [4, 0.6, 4], colors: [SPOT] },
  { at: [-11.9, 1.6, 2], size: [0.8, 2.6, 4], colors: [SPOT] },
  { at: [11.9, 1.6, -3], size: [0.8, 2.6, 4], colors: [SPOT] },
];

export const BROWN_MUSHROOM: PropModel = [
  { at: [0, 0, 0], size: [2.2, 4, 2.2], colors: [CREAM] },
  { at: [0, 4, 0], size: [7, 2.4, 6], colors: [0x9a6b48] },
  { at: [0, 6.4, 0], size: [4.6, 1.2, 4], colors: [0xb38158] },
];

export const SAND: ParticleKind = {
  shapes: ['pebble', 'smoke'],
  colors: [0xecd08a, 0xcda95c, 0xf6e3ae],
  size: [3, 6],
  life: [0.35, 0.75],
  speed: [22, 46],
  spread: 1.4,
  gravity: 80,
};

/** They float up slowly from the mycelium. */
export const SPORES: ParticleKind = {
  shapes: ['bulb'],
  colors: [0xc79be0, 0xa77cc4, 0xeadcf2],
  size: [2.5, 4.5],
  life: [0.9, 1.5],
  speed: [10, 26],
  spread: 1,
  gravity: -3,
  wander: 4,
};

/** Gone before the desert comes. */
export const SNOWFLAKES: ParticleKind = {
  ...PARTICLE_KINDS.flake,
  life: [0.4, 0.7],
  speed: [20, 44],
  gravity: 70,
};
export const SNOWFALL: ParticleKind = {
  ...PARTICLE_KINDS.snow,
  life: [0.4, 0.55],
  speed: [-75, -50],
};

/** One does not lean on a cactus. */
export const STING: ParticleKind = {
  ...PARTICLE_KINDS.gold,
  shapes: ['spark'],
  colors: [0xff5a4a, 0xffd34d],
  life: [0.25, 0.42],
};
