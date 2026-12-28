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
const FLOOR_HEIGHT = 5;
/** From the bottom to the top, as on his picture. */
const FLOORS = [
  { width: 10.5, color: WHITE },
  { width: 9.8, color: RED },
  { width: 9.1, color: WHITE },
  { width: 8.4, color: RED },
  { width: 7.7, color: WHITE },
] as const;
const floorAt = (rank: number) => ROCK_HEIGHT + rank * FLOOR_HEIGHT;
/** Where the floors end, under the crown. */
const CROWN = floorAt(FLOORS.length);
const CROWN_HEIGHT = 4.2;
const LAMP_SIZE = 5.4;

/** The middle of its light: the lamp stands on the crown. */
export const LAMP_HEIGHT = CROWN + CROWN_HEIGHT + LAMP_SIZE / 2;

const floors: PropBox[] = FLOORS.map(({ width, color }, rank) => ({
  at: [0, floorAt(rank), 0],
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
  // The door, then a window on each of the other white floors
  { at: [0, ROCK_HEIGHT, 5], size: [3, 4, 1], colors: [0x5c3a1e] },
  { at: [0, floorAt(2) + 1.2, 4.2], size: [2, 2.6, 1], colors: [0x2a3340] },
  { at: [0, floorAt(4) + 1.2, 3.5], size: [2, 2.6, 1], colors: [0x2a3340] },
  // The wide white crown of his picture, and its edge around the lamp
  { at: [0, CROWN, 0], size: [13, 1.2, 13], colors: [WHITE] },
  { at: [0, CROWN + 1.2, 0], size: [12, 3, 12], colors: [WHITE] },
  ...[-1, 1].flatMap((side): PropBox[] => [
    {
      at: [side * 5.5, CROWN + CROWN_HEIGHT, 0],
      size: [1.2, 1.2, 12.2],
      colors: [WHITE],
    },
    {
      at: [0, CROWN + CROWN_HEIGHT, side * 5.5],
      size: [9.8, 1.2, 1.2],
      colors: [WHITE],
    },
  ]),
];

/** Its middle is on the origin. Shade 0: off, 1: on. */
export const LAMP: PropModel = [
  {
    at: [0, -LAMP_SIZE / 2, 0],
    size: [LAMP_SIZE, LAMP_SIZE, LAMP_SIZE],
    colors: [0x7d93a3, LIGHT],
    isLit: true,
  },
  { at: [0, LAMP_SIZE / 2, 0], size: [6.8, 1.1, 6.8], colors: [WHITE] },
];

/** As round as boxes can be. */
function disc(width: number, bottom: number, color: number): PropBox[] {
  return [
    [1, 0.4],
    [0.88, 0.72],
    [0.72, 0.88],
    [0.4, 1],
  ].map(([across, deep], rank) => ({
    // Not quite on the same level: they would flicker
    at: [0, bottom, 0],
    size: [width * across, 0.3 + rank * 0.01, width * deep],
    colors: [color],
    isLit: true,
  }));
}

export const SPOT_RADIUS = 6.5;
const HALO_RADIUS = 8.4;
const HALO_STROKES = 14;

/** The patch of light: a sharp rim, that keeps it visible on a light background, and a halo in small strokes. */
export const LIGHT_SPOT: PropModel = [
  ...disc(SPOT_RADIUS * 2, 0, RIM),
  ...disc(SPOT_RADIUS * 2 - 1.3, 0.25, LIGHT),
  ...disc(6.4, 0.5, CORE),
];
export const SPOT_HALO: PropModel = Array.from(
  { length: HALO_STROKES },
  (_unused, rank) => {
    const angle = (rank / HALO_STROKES) * 2 * Math.PI;
    return {
      at: [Math.sin(angle) * HALO_RADIUS, 0, Math.cos(angle) * HALO_RADIUS],
      size: [1.1, 0.2, 1.1],
      colors: [LIGHT],
      isLit: true,
    };
  },
);

/** One of his eyes, the pupil wide open: only a line is left of his own blue. Its middle is on the origin. */
export const WIDE_EYE: PropModel = [
  { at: [0, -1.2, 0], size: [2.3, 0.6, 0.3], colors: [0x4fd2ff] },
  { at: [0, -0.6, 0], size: [2.3, 1.9, 0.3], colors: [0x07062a] },
  {
    at: [0.45, 0.3, 0.15],
    size: [0.8, 0.8, 0.3],
    colors: [0xffffff],
    isLit: true,
  },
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

/** The lamp lights up. All around it, and not high: on a phone, the plaque is just above. */
export const SPARKLES: ParticleKind = {
  shapes: ['spark', 'shard'],
  colors: [0xffd34d, 0xffef9f, 0xf5a623],
  size: [4, 7],
  life: [0.4, 0.75],
  speed: [30, 56],
  spread: 2.4,
  gravity: 110,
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
