import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

const WHITE = 0xece8e1;
const RED = 0xb3262e;
const ROCK = 0x6e7075;
const SEA = 0x2f7fc4;
const FOAM = 0xbfe6f7;
const LIGHT = 0xffe06a;
const CORE = 0xfffbe0;
const RIM = 0xf08a1d;

const ROCK_HEIGHT = 3;
const FLOOR_HEIGHT = 6;
/** From the bottom to the top, as on his picture. */
const FLOORS = [
  { width: 10.5, color: WHITE },
  { width: 9.8, color: RED },
  { width: 9.1, color: WHITE },
  { width: 8.4, color: RED },
  { width: 7.7, color: WHITE },
] as const;
const GALLERY = ROCK_HEIGHT + FLOORS.length * FLOOR_HEIGHT;

/** Where the lamp stands in the lighthouse, and the middle of its light. */
export const LAMP_HEIGHT = GALLERY + 4.4;

const floors: PropBox[] = FLOORS.map(({ width, color }, rank) => ({
  at: [0, ROCK_HEIGHT + rank * FLOOR_HEIGHT, 0],
  size: [width, FLOOR_HEIGHT, width],
  colors: [color],
}));

export const LIGHTHOUSE: PropModel = [
  { at: [0, 0, 0], size: [15, ROCK_HEIGHT, 14], colors: [ROCK] },
  { at: [-6, 0, 5], size: [6, 1.8, 7], colors: [SEA] },
  { at: [6.5, 0, 4], size: [6, 1.4, 9], colors: [SEA] },
  { at: [-6, 1.8, 7], size: [4, 0.7, 2], colors: [FOAM] },
  { at: [6.5, 1.4, 6.5], size: [4, 0.7, 2], colors: [FOAM] },
  ...floors,
  // The door, then a window on each white floor
  { at: [0, ROCK_HEIGHT, 5], size: [3, 4.6, 1], colors: [0x5c3a1e] },
  { at: [0, 17, 4.2], size: [2, 2.6, 1], colors: [0x2a3340] },
  { at: [0, 29, 3.5], size: [2, 2.6, 1], colors: [0x2a3340] },
  { at: [0, GALLERY, 0], size: [11, 1.8, 11], colors: [WHITE] },
  // Four posts hold the roof: the lamp shines between them
  ...[-1, 1].flatMap((right) =>
    [-1, 1].map((front): PropBox => ({
      at: [right * 3.6, GALLERY + 1.8, front * 3.6],
      size: [0.9, 5.2, 0.9],
      colors: [WHITE],
    })),
  ),
  { at: [0, GALLERY + 7, 0], size: [9.6, 1.8, 9.6], colors: [RED] },
  { at: [0, GALLERY + 8.8, 0], size: [5.4, 1.6, 5.4], colors: [RED] },
];

/** Its middle is on the origin. Shade 0: off, 1: on. */
export const LAMP: PropModel = [
  {
    at: [0, -2.4, 0],
    size: [4.8, 4.8, 4.8],
    colors: [0x4a4d52, LIGHT],
    isLit: true,
  },
];

/** Leaves the lamp along +z, wider and wider: only its start, so that it never hides him. */
export const BEAM: PropModel = [0, 1, 2].map((rank): PropBox => {
  const width = 1.3 + rank * 0.6;
  return {
    at: [0, -width / 2, 7 + rank * 4.6],
    size: [width, width, 2.8],
    colors: [rank < 2 ? CORE : LIGHT],
    isLit: true,
  };
});

/** As round as boxes can be. */
function disc(width: number, bottom: number, color: number): PropBox[] {
  const short = width * 0.66;
  return [
    {
      at: [0, bottom, 0],
      size: [width, 0.3, short],
      colors: [color],
      isLit: true,
    },
    {
      at: [0, bottom, 0],
      size: [short, 0.31, width],
      colors: [color],
      isLit: true,
    },
  ];
}

/** The patch of light: its rim keeps it visible on a light background. */
export const LIGHT_SPOT: PropModel = [
  ...disc(12, 0, RIM),
  ...disc(10.6, 0.25, LIGHT),
  ...disc(5.6, 0.5, CORE),
];

/** The sea at the foot of the lighthouse. */
export const SPRAY: ParticleKind = {
  shapes: ['drop', 'pebble'],
  colors: [0x5cb8f5, 0xbfe6f7, 0x2f7fc4],
  size: [3, 5],
  life: [0.4, 0.75],
  speed: [34, 62],
  spread: 0.9,
  gravity: 130,
};

/** What his claws tear from the ground: no smoke near his face. */
export const SCRATCHES: ParticleKind = {
  shapes: ['pebble', 'shard'],
  colors: [0x6cae4a, 0x7d5635, 0x8ed06a],
  size: [3, 4.5],
  life: [0.3, 0.55],
  speed: [26, 46],
  spread: 1.2,
  gravity: 110,
};
