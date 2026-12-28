import type { ParticleKind } from '../../../../characters/animation/particles';
import type { PropModel } from '../../../../characters/animation/prop-model';
import { COLORS } from '../../../../characters/animation/toolbox/models';

const DARK_IRON = 0x4a4c55;
const IRON = 0x5f626d;
// Those of his forge, on the pictures of its opening: fiche s4-forge-des-commeres
const PLANK = 0xa8763f;
const DARK_PLANK = 0x70482a;
const TRUNK = 0x4a3119;
const SAWN_LOG = 0xc08c4c;
const PALE_STONE = 0xa9a9ad;
const LEAF = 0x5fb84a;
const DARK_LEAF = 0x3f8f36;
const WHITE = 0xffffff;
const EMBER = 0xff8a1f;
const FLAME = 0xffd257;
const DARK_DIRT = 0x5d3f27;
const SOOT = 0x2b2826;
const ASH = 0x57524d;
const BLADE = 0x54dcd6;
const EDGE = 0xb5fbf3;
const GUARD = 0x1f7f8c;

/** The height of its table. */
export const ANVIL_HEIGHT = 9.5;

export const ANVIL: PropModel = [
  { at: [0, 0, 0], size: [10, 2.5, 7], colors: [DARK_IRON] },
  { at: [0, 2.5, 0], size: [5, 3, 4], colors: [DARK_IRON] },
  { at: [0, 5.5, 0], size: [13, 4, 7], colors: [IRON] },
  { at: [-8, 6.5, 0], size: [3.2, 2.6, 4], colors: [IRON] },
];

export const INGOT: PropModel = [
  { at: [0, 0, 0], size: [6, 2, 3], colors: [EMBER, 0xffe08a], isLit: true },
];

/** Held in one hand: much smaller than the mallet of the judge. */
export const HAMMER: PropModel = [
  { at: [0, -0.6, 3.5], size: [1.3, 1.3, 11], colors: [COLORS.wood] },
  { at: [0, -3.2, 9], size: [3.6, 6.4, 3.6], colors: [COLORS.iron] },
];

/** Drawn around its middle, along z: it turns on itself in the air. */
export const SWORD: PropModel = [
  { at: [0, -0.9, -9], size: [1.6, 1.8, 6], colors: [COLORS.darkWood] },
  { at: [0, -1.2, -12.4], size: [2, 2.4, 1.6], colors: [GUARD] },
  { at: [0, -4, -5.2], size: [2, 8, 2], colors: [GUARD] },
  { at: [0, -1.7, 2.5], size: [1.3, 3.4, 13.6], colors: [BLADE], isLit: true },
  { at: [0, -0.6, 2.8], size: [1.7, 1.2, 13], colors: [EDGE], isLit: true },
  { at: [0, -1, 10.2], size: [1.3, 2, 2], colors: [EDGE], isLit: true },
];

/** Our own prankster, in boxes: his second colour is the white of a fuse that burns. */
export const CREEPER: PropModel = [
  { at: [-2.1, 0, 2.6], size: [3.8, 4, 3.6], colors: [DARK_LEAF, WHITE] },
  { at: [2.1, 0, 2.6], size: [3.8, 4, 3.6], colors: [DARK_LEAF, WHITE] },
  { at: [-2.1, 0, -2.6], size: [3.8, 4, 3.6], colors: [DARK_LEAF, WHITE] },
  { at: [2.1, 0, -2.6], size: [3.8, 4, 3.6], colors: [DARK_LEAF, WHITE] },
  { at: [0, 3.5, 0], size: [7, 10, 4], colors: [LEAF, WHITE] },
  { at: [-1.6, 9, 0.2], size: [2.4, 2.4, 4], colors: [DARK_LEAF, WHITE] },
  { at: [1.8, 5.5, 0.2], size: [2.4, 2.4, 4], colors: [DARK_LEAF, WHITE] },
  { at: [0, 13.5, 0], size: [9, 9, 9], colors: [LEAF, WHITE] },
  { at: [3.2, 20, 0.2], size: [2.8, 2.7, 9], colors: [DARK_LEAF, WHITE] },
  { at: [-3.4, 14, 0.2], size: [2.4, 2.4, 9], colors: [DARK_LEAF, WHITE] },
  { at: [-2.2, 17.6, 4.4], size: [2.3, 2.3, 0.8], colors: [COLORS.coal] },
  { at: [2.2, 17.6, 4.4], size: [2.3, 2.3, 0.8], colors: [COLORS.coal] },
  { at: [0, 15.2, 4.4], size: [2.2, 2.6, 0.8], colors: [COLORS.coal] },
  { at: [-1.5, 14.2, 4.4], size: [1.3, 2.4, 0.8], colors: [COLORS.coal] },
  { at: [1.5, 14.2, 4.4], size: [1.3, 2.4, 0.8], colors: [COLORS.coal] },
];

/** The same one, for the only time he walks: two feet on the ground, two in the air. */
export const CREEPER_FEET: PropModel = [CREEPER[0], CREEPER[3]];
export const CREEPER_OTHER_FEET: PropModel = [CREEPER[1], CREEPER[2]];
export const CREEPER_BODY: PropModel = CREEPER.slice(4);

/** What a creeper leaves behind when he has not blown up. */
export const PUFF: PropModel = [
  { at: [0, -5, 0], size: [10, 10, 8], colors: [WHITE] },
  { at: [-6, -4, 1], size: [7, 7, 6], colors: [0xe9eef2] },
  { at: [6, -2, 1], size: [7, 7, 6], colors: [0xdfe6ea] },
  { at: [1, 2, -1], size: [8, 7, 6], colors: [0xf4f7f9] },
];

/** What a sword lifts when it lands on its point. */
export const CLOD: PropModel = [
  { at: [0, 0, 0], size: [6, 1.8, 4.6], colors: [COLORS.earth] },
  { at: [0.4, 1.6, 0], size: [3.6, 1.2, 3], colors: [DARK_DIRT] },
];

/** What swells in the middle of an explosion. */
export const FIREBALL: PropModel = [
  {
    at: [0, -5, 0],
    size: [10, 10, 10],
    colors: [0xffe04a, 0xff8412],
    isLit: true,
  },
  {
    at: [0, -3.5, 0],
    size: [14, 7, 7],
    colors: [0xffa01c, 0xf2500f],
    isLit: true,
  },
  {
    at: [0, -7, 0],
    size: [7, 14, 7],
    colors: [0xffa01c, 0xf2500f],
    isLit: true,
  },
];

const POST_HEIGHT = 36;
/** A trunk on a stone, and at its top the sawn log with a stone in its heart. */
const POST: PropModel = [
  {
    at: [0, -POST_HEIGHT / 2, 0],
    size: [3.4, POST_HEIGHT, 3.4],
    colors: [TRUNK],
  },
  { at: [0, -POST_HEIGHT / 2, 0], size: [5.4, 5, 5.4], colors: [PALE_STONE] },
  { at: [0, 7.5, 1.6], size: [6.4, 6.4, 3.4], colors: [SAWN_LOG] },
  { at: [0, 9.3, 2], size: [2.8, 2.8, 3.4], colors: [PALE_STONE] },
];

/** A strip of the roof: three steps of planks behind an edge of stone. */
function roof(front: number, middle: number, top: number): PropModel {
  return [
    { at: [0, -4, 6], size: [9, 3.4, 2], colors: [PALE_STONE] },
    { at: [0, -1, 4.4], size: [9, 2.6, 4.4], colors: [front] },
    { at: [0, 1.2, 0.4], size: [9, 2.6, 4.4], colors: [middle] },
    { at: [0, 3.4, -3.6], size: [9, 2.6, 4.4], colors: [top] },
  ];
}

/** At both ends, a trunk under a cap of stone goes higher than the roof. */
const ROOF_END: PropModel = [
  ...roof(DARK_PLANK, PLANK, PLANK),
  { at: [0, 3.4, 1.4], size: [5, 4, 5], colors: [TRUNK] },
  { at: [0, 7.4, 1.4], size: [6, 3, 6], colors: [PALE_STONE] },
];

const HEARTH: PropModel = [
  { at: [0, -7, 0], size: [12, 14, 8], colors: [COLORS.stone] },
  { at: [0, 6.5, 0], size: [13.4, 2, 9.4], colors: [PALE_STONE] },
  { at: [0, -4.5, 3.8], size: [7.4, 6.4, 1], colors: [COLORS.coal] },
  { at: [0, -4.4, 4.2], size: [5.6, 3.6, 0.8], colors: [EMBER], isLit: true },
  { at: [0, -4.4, 4.4], size: [2.8, 5, 0.8], colors: [FLAME], isLit: true },
];

/** A part of the forge: where its middle is, and which way an explosion sends it. */
export interface ForgePart {
  model: PropModel;
  home: readonly [x: number, y: number, z: number];
  /** To the right, then up, in pixels per second. */
  blown: readonly [right: number, up: number];
  /** Radians per second. */
  tumbles: number;
  /** How high its middle is, once it lies on the ground. */
  rests: number;
}

const ROOF = POST_HEIGHT + 1;
const BEHIND = -9;

export const FORGE: readonly ForgePart[] = [
  {
    model: POST,
    home: [-20, 18, BEHIND],
    blown: [15, 30],
    tumbles: 2.6,
    rests: 3,
  },
  {
    model: POST,
    home: [20, 18, BEHIND],
    blown: [2, 34],
    tumbles: -3.5,
    rests: 3,
  },
  {
    model: ROOF_END,
    home: [-18, ROOF, BEHIND],
    blown: [-8, 40],
    tumbles: 11,
    rests: 5,
  },
  {
    model: roof(PLANK, DARK_PLANK, PLANK),
    home: [-9, ROOF, BEHIND],
    blown: [-5, 52],
    tumbles: -9,
    rests: 5,
  },
  {
    model: roof(DARK_PLANK, PLANK, DARK_PLANK),
    home: [0, ROOF, BEHIND],
    blown: [2, 60],
    tumbles: 8,
    rests: 5,
  },
  {
    model: roof(PLANK, PLANK, DARK_PLANK),
    home: [9, ROOF, BEHIND],
    blown: [13, 50],
    tumbles: -12,
    rests: 5,
  },
  {
    model: ROOF_END,
    home: [18, ROOF, BEHIND],
    blown: [12, 42],
    tumbles: 10,
    rests: 5,
  },
  {
    model: HEARTH,
    home: [12, 7, BEHIND],
    blown: [20, 46],
    tumbles: 7,
    rests: 7,
  },
];

const spot = (
  at: readonly [number, number, number],
  width: number,
  height: number,
  color = SOOT,
) => ({ at, size: [width, height, 0.5] as const, colors: [color] as const });

/** On his chest: his sweater is white, it shows. */
export const CHEST_SOOT: PropModel = [
  spot([-1.6, 6.4, 2.35], 3, 2),
  spot([-0.8, 7.4, 2.3], 3, 2, ASH),
  spot([2.1, 2.2, 2.35], 2, 3),
];
/** From the top of his head. */
export const FACE_SOOT: PropModel = [
  spot([-2.6, -7.4, 4.5], 2, 1.6),
  spot([2.9, -3.2, 4.6], 2, 1.6, ASH),
];
export const MORE_CHEST_SOOT: PropModel = [
  spot([1.6, 8.6, 2.4], 3, 2),
  spot([0.4, 4.4, 2.4], 2, 2),
];
export const MORE_FACE_SOOT: PropModel = [
  spot([0.4, -1.8, 4.7], 3, 1.6),
  spot([2.8, -7.2, 4.5], 1.6, 1.4),
];

/** The big square cloud of an explosion, that opens in all directions. */
export const BLAST: ParticleKind = {
  shapes: ['smoke'],
  colors: [0xffffff, 0xe6e2dc, 0xbdb8b2],
  size: [10, 16],
  life: [0.4, 0.8],
  speed: [18, 58],
  spread: Math.PI,
  gravity: -14,
};

export const SPLINTERS: ParticleKind = {
  shapes: ['pebble', 'shard'],
  colors: [PLANK, DARK_PLANK, PALE_STONE],
  size: [3, 5],
  life: [0.5, 0.9],
  speed: [50, 95],
  spread: 1.3,
  gravity: 170,
};

export const SPARKS: ParticleKind = {
  shapes: ['spark', 'shard'],
  colors: [EMBER, FLAME, 0xfff0b0],
  size: [3, 6],
  life: [0.25, 0.5],
  speed: [40, 85],
  spread: 1.4,
  gravity: 150,
};

/** What a blade of diamond throws, enchanted as those he sold. */
export const BLUE_SPARKS: ParticleKind = {
  ...SPARKS,
  colors: [BLADE, EDGE, 0xc08bff],
  life: [0.35, 0.7],
};

/** What he had breathed in. */
export const COUGH: ParticleKind = {
  shapes: ['smoke'],
  colors: [ASH, SOOT],
  size: [3, 5],
  life: [0.3, 0.45],
  speed: [18, 30],
  spread: 0.7,
  gravity: 20,
};

export const SOOT_FALLING: ParticleKind = {
  shapes: ['pebble', 'smoke'],
  colors: [SOOT, ASH],
  size: [2.5, 5],
  life: [0.35, 0.6],
  speed: [6, 24],
  spread: 1.5,
  gravity: 90,
};

/** « Psssh »: a fuse that burns. */
export const HISS: ParticleKind = {
  shapes: ['smoke'],
  colors: [WHITE, 0xd9dde0],
  size: [2.5, 4],
  life: [0.35, 0.6],
  speed: [14, 24],
  spread: 0.7,
  gravity: -10,
};

/** Much smaller than an explosion: it opens, and there is nobody left. */
export const SMALL_CLOUD: ParticleKind = {
  ...BLAST,
  size: [5, 8],
  life: [0.3, 0.6],
  speed: [12, 34],
};
