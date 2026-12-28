import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS } from '../../../../characters/animation/toolbox/models';

const SLIME = 0x7fcb6b;
const SLIME_CORE = 0x4e9a45;
const TOOTH = 0xf1f1e6;
const SAND = 0xe3d3a0;
const DARK_SAND = 0xd9bf7e;
const SANDSTONE = 0xc9b077;
const CACTUS = 0x4f8a3a;
const TNT_RED = 0xd63a2b;

/** A block of slime: its darker heart shows through on the sides. */
function slime(z: number): PropBox[] {
  return [
    { at: [0, 0, z], size: [7, 5.6, 5], colors: [SLIME] },
    { at: [0, 1.3, z], size: [7.4, 3, 2.6], colors: [SLIME_CORE] },
    { at: [0, 1.3, z], size: [4, 4.6, 2.6], colors: [SLIME_CORE] },
  ];
}

/** The back half of the flying machine: it looks towards +z, and its rod pushes the front half. */
export const MACHINE_BACK: PropModel = [
  ...slime(-4.4),
  { at: [0, 0.4, -0.4], size: [6, 4.8, 3], colors: [COLORS.darkStone] },
  { at: [0, 1.9, 2.6], size: [1.8, 1.8, 5], colors: [COLORS.wood] },
];

/** The front half, that eats: the teeth are a wink at its name, the real one has none. */
export const MACHINE_FRONT: PropModel = [
  { at: [0, 0.3, 1.7], size: [6.2, 5, 1.2], colors: [0xb08a54] },
  { at: [0, 0.2, 3.3], size: [6.6, 5.2, 2], colors: [0xc4261d] },
  ...slime(6.8),
  ...[-2.3, 0, 2.3].flatMap((x): PropBox[] => [
    { at: [x, 3.7, 9.9], size: [1.5, 1.7, 1.3], colors: [TOOTH] },
    { at: [x, 0.2, 9.9], size: [1.5, 1.7, 1.3], colors: [TOOTH] },
  ]),
];

/** From the deepest layer to the one at the top. */
const STRATA = [0xb98f55, SANDSTONE, DARK_SAND, SAND];

/** One piece of a layer of the desert. */
export function sandChunk(size: PropBox['size'], layer: number): PropModel {
  return [{ at: [0, 0, 0], size, colors: [STRATA[layer]] }];
}

export const LITTLE_CACTUS: PropModel = [
  { at: [0, 0, 0], size: [3, 9, 3], colors: [CACTUS] },
  { at: [2.6, 3, 0], size: [2.6, 1.8, 1.8], colors: [CACTUS] },
  { at: [3.4, 4.8, 0], size: [1.8, 2.6, 1.8], colors: [CACTUS] },
  { at: [-2.4, 4.4, 0], size: [2.2, 1.8, 1.8], colors: [CACTUS] },
  { at: [0, 9, 0], size: [1.8, 1, 1.8], colors: [0xe86aa6] },
];

export const TNT: PropModel = [
  { at: [0, 0, 0], size: [5, 5, 5], colors: [TNT_RED] },
  { at: [0, 1.6, 0], size: [5.4, 1.8, 5.4], colors: [0xf2f2f2] },
  { at: [0, 5, 0], size: [0.8, 1.4, 0.8], colors: [COLORS.coal] },
];

/** What is under every world, and that nothing eats. */
export function bedrock(
  width: number,
  height: number,
  depth: number,
): PropModel {
  const columns = 6;
  const step = width / columns;
  return [0, 1].flatMap((row) =>
    Array.from({ length: columns }, (_, column): PropBox => ({
      at: [(column + 0.5) * step - width / 2, 0, (row - 0.5) * (depth / 2)],
      size: [step, height, depth / 2],
      colors: [(column * 2 + row * 3) % 5 < 2 ? 0x8a8a94 : 0x55555c],
    })),
  );
}

/** Grains thrown behind the machine: they hang in the air while the server is stuck. */
export const HANGING_SAND: PropModel = (
  [
    [9, 12, 3, 1.8],
    [12, 17, -2, 1.4],
    [15, 9, 5, 1.6],
    [17, 14, 2, 1.9],
    [20, 19, -3, 1.3],
    [21, 8, 4, 1.7],
    [24, 13, 0, 1.4],
  ] as const
).map(([x, y, z, size], rank) => ({
  at: [x, y, z],
  size: [size, size, size],
  colors: [rank % 2 === 0 ? SAND : SANDSTONE],
}));

/** One bar of a connection: green, then as it is when the server is stuck. */
export function signalBar(height: number, stuck: number): PropModel {
  return [
    {
      at: [0, 0, 0],
      size: [2.6, height, 2],
      colors: [0x5fe04a, stuck],
      isLit: true,
    },
  ];
}

export const SAND_SPRAY: ParticleKind = {
  shapes: ['pebble', 'smoke'],
  colors: [SAND, SANDSTONE, 0xf0e4bc],
  size: [3.5, 6.5],
  life: [0.35, 0.65],
  speed: [26, 52],
  spread: 1.1,
  gravity: 110,
};

export const BLAST: ParticleKind = {
  shapes: ['spark', 'smoke'],
  colors: [0xffffff, 0xffb13d, 0xff7a2a],
  size: [6, 10],
  life: [0.3, 0.6],
  speed: [35, 75],
  spread: Math.PI,
  gravity: 0,
};

function sparks(...colors: number[]): ParticleKind {
  return {
    shapes: ['spark'],
    colors,
    size: [3, 5],
    life: [0.8, 1.4],
    speed: [7, 13],
    spread: 0.4,
    gravity: -3,
    wander: 1,
  };
}

/** The two flames of his skin: cyan on his right side, orange on his left one. */
export const CYAN_FLAME = sparks(0x4fe3f0, 0xb8f8ff);
export const ORANGE_FLAME = sparks(0xff9a3d, 0xffd08a);
export const BOTH_FLAMES = sparks(0x4fe3f0, 0xff9a3d);
