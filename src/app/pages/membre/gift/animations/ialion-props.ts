import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { moved } from '../../../../characters/animation/toolbox/models';
import { bellyOf } from './ialion-burp-props';

/** The side of a block of the statue. */
const BLOCK = 8;
/** Darks close to each other: the statue must be one, not a chessboard. */
const STONES = [0x3a3842, 0x403e49, 0x35333d, 0x3d3b46, 0x44414d] as const;
const DARK_STONES = [0x26242c, 0x2a2831, 0x222027] as const;
/** The light behind it: without it, one would lose it in the night. */
const BACKLIGHT = 0x8f7fc4;
const VISOR = 0x4a0a14;
const VISOR_FRAME = 0x17090d;
const GLARE = 0xff8f88;
/** As black as an oven: only the teeth come out of it. */
const THROAT = 0x050305;
const GUM = 0x3a0d1c;
const TONGUE = 0xff7fa3;
const IVORY = 0xfff3d2;
const HAIR = 0x5b3a22;

const WIDTH = 3 * BLOCK;
const DEPTH = 2 * BLOCK;
const SHELL = 3;
/** The belly, from the feet of the statue: all of it is a mouth. */
export const BELLY = { from: 10, height: 2 * BLOCK };

/** Where the front of the belly turns, at its foot, and where the head turns, at its back. */
export const JAW_HINGE = { up: BELLY.from, front: DEPTH / 2 };
export const HEAD_HINGE = { up: BELLY.from + BELLY.height, front: -DEPTH / 2 };

/** A thin edge of light on its outline: it stands behind what it goes around, a little larger. */
function backlight(
  x: number,
  up: number,
  back: number,
  [width, height]: readonly [number, number],
): PropBox {
  return {
    at: [x, up, back - 0.3],
    size: [width + 1.4, height + 0.7, 0.6],
    colors: [BACKLIGHT],
    isLit: true,
  };
}

/** Block after block, never twice the same grey side by side. */
function wall(
  {
    columns = 1,
    rows = 1,
    depth,
  }: { columns?: number; rows?: number; depth: number },
  stones: readonly number[] = STONES,
): PropModel {
  return Array.from({ length: columns * rows }, (_, rank): PropBox => {
    const column = rank % columns;
    const row = Math.floor(rank / columns);
    return {
      at: [(column - (columns - 1) / 2) * BLOCK, row * BLOCK, 0],
      size: [BLOCK, BLOCK, depth],
      colors: [stones[(column * 2 + row * 3) % stones.length]],
    };
  });
}

/** Wide, narrower, then a point. */
const TOOTH = [
  { width: 4, share: 0.4 },
  { width: 2.6, share: 0.35 },
  { width: 1.2, share: 0.25 },
];

/** A pointed tooth that comes down from the palate. */
function upperTooth(x: number, front: number, length: number): PropModel {
  let low = 0;
  return TOOTH.map(({ width, share }): PropBox => {
    low -= length * share;
    return {
      at: [x, low, front],
      size: [width, length * share, width * 0.8],
      colors: [IVORY],
    };
  });
}

/** Inside the belly when it is shut, straight up when it is wide open. */
function lowerTooth(x: number, up: number, length: number): PropModel {
  let deep = -SHELL;
  return TOOTH.map(({ width, share }): PropBox => {
    deep -= length * share;
    return {
      at: [x, up - width * 0.4, deep + (length * share) / 2],
      size: [width, width * 0.8, length * share],
      colors: [IVORY],
    };
  });
}

/**
 * The one of the picture that Abeegillr took: all in dark stone, a red visor on one side of the face, the bag on the
 * other side. Shut, nothing tells that its belly opens. This part never moves: legs, back, sides and bag.
 */
export const STATUE: PropModel = [
  ...moved(wall({ depth: 11 }), [-BLOCK, 0, 0]),
  ...moved(wall({ depth: 11 }), [BLOCK, 0, 0]),
  {
    at: [0, 6, 0],
    size: [WIDTH - 0.4, 4, DEPTH - 0.4],
    colors: [DARK_STONES[2]],
  },
  {
    at: [0, BELLY.from, (SHELL - DEPTH) / 2],
    size: [WIDTH, BELLY.height, SHELL],
    colors: [STONES[1]],
  },
  {
    at: [0, BELLY.from, SHELL - DEPTH / 2 + 0.3],
    size: [WIDTH - 2 * SHELL, BELLY.height + 4, 0.6],
    colors: [THROAT],
  },
  {
    at: [0, BELLY.from, 0],
    size: [WIDTH - 2 * SHELL, 0.6, DEPTH - 2 * SHELL],
    colors: [THROAT],
  },
  ...[-1, 1].flatMap((side): PropBox[] => [
    {
      at: [(side * (WIDTH - SHELL)) / 2, BELLY.from, 0],
      size: [SHELL, BELLY.height, DEPTH - 2 * SHELL],
      colors: [STONES[side + 1]],
    },
    {
      at: [side * (WIDTH / 2 - SHELL - 0.2), BELLY.from, 0],
      size: [0.6, BELLY.height - 0.4, DEPTH - 2 * SHELL],
      colors: [GUM],
    },
  ]),
  ...moved(wall({ rows: 2, depth: 10 }, DARK_STONES), [2 * BLOCK - 1, 13, -1]),
  backlight(-BLOCK, 0, -5.5, [BLOCK, BLOCK]),
  backlight(BLOCK, 0, -5.5, [BLOCK, BLOCK]),
  backlight(0, BLOCK, -DEPTH / 2, [WIDTH, BELLY.from + BELLY.height - BLOCK]),
  backlight(2 * BLOCK - 1, 13, -6, [BLOCK, 2 * BLOCK]),
];

/** The whole front of its belly, from its hinge: it falls towards the visitor. */
export const STATUE_JAW: PropModel = [
  ...moved(wall({ columns: 3, rows: 2, depth: SHELL }), [0, 0, -SHELL / 2]),
  {
    at: [0, 0.6, -SHELL],
    size: [WIDTH - 2 * SHELL - 0.4, BELLY.height - 1.2, 0.8],
    colors: [GUM],
  },
  ...[-7, -2.4, 2.4, 7].flatMap((x) =>
    lowerTooth(x, 13, Math.abs(x) > 5 ? 9 : 6.5),
  ),
  ...[-7, 7].flatMap((x) => lowerTooth(x, 7.5, 6)),
];

/** From its hinge, at its back: it looks innocent, with the longest teeth under its chin. */
export const STATUE_HEAD: PropModel = [
  ...moved(wall({ columns: 3, rows: 1, depth: DEPTH }), [0, 0, DEPTH / 2]),
  ...moved(wall({ columns: 3, rows: 1, depth: DEPTH - 0.6 }), [
    0,
    BLOCK - 1,
    DEPTH / 2,
  ]),
  {
    at: [0, 2 * BLOCK - 1, DEPTH / 2],
    size: [WIDTH - 5, 2.6, DEPTH - 5],
    colors: [STONES[3]],
  },
  {
    at: [-3.6, 4, DEPTH - 0.4],
    size: [16.6, 8.4, 3],
    colors: [VISOR],
  },
  // Its edge, sunk in the shadow
  {
    at: [-3.6, 3.2, DEPTH - 0.6],
    size: [18.2, 10, 2.4],
    colors: [VISOR_FRAME],
  },
  {
    at: [-7.8, 9.4, DEPTH + 1],
    size: [5.2, 1.7, 0.6],
    colors: [GLARE],
    isLit: true,
  },
  backlight(0, 0, 0, [WIDTH, 2 * BLOCK - 1]),
  backlight(0, 2 * BLOCK - 1, 2.5, [WIDTH - 5, 2.6]),
  {
    at: [0, -0.4, DEPTH / 2],
    size: [WIDTH - 2 * SHELL - 0.6, 0.6, DEPTH - 2 * SHELL],
    colors: [GUM],
  },
  ...[-7.2, -2.5, 2.5, 7.2].flatMap((x) =>
    upperTooth(x, DEPTH - 5.2, Math.abs(x) > 5 ? 9 : 6.5),
  ),
];

/** Swollen with what it swallowed, around the middle of its belly. */
export const SWOLLEN_BELLY: PropModel = bellyOf(
  [STONES[0], 0x3e3c47, 0x43414d],
  BACKLIGHT,
);

/** One ring of the tongue, around its middle. */
export const TONGUE_RING: PropModel = [
  { at: [0, -2, 0], size: [4.6, 4, 4.6], colors: [TONGUE] },
];

/** Its tip, that comes out between the lips. */
export const LICKING_TONGUE: PropModel = [
  { at: [0, -2.4, 0], size: [6.4, 4.8, 5], colors: [TONGUE] },
  { at: [0, -1.4, 2.8], size: [4.4, 3, 1.4], colors: [TONGUE] },
];

/** The end of the tongue, all around his waist. */
export const TONGUE_LOOP: PropModel = [
  { at: [0, -2, 3.6], size: [11.5, 4, 2.2], colors: [TONGUE] },
  { at: [0, -2, -3.6], size: [11.5, 4, 2.2], colors: [TONGUE] },
  { at: [-5.6, -2, 0], size: [2.2, 4, 6], colors: [TONGUE] },
  { at: [5.6, -2, 0], size: [2.2, 4, 6], colors: [TONGUE] },
];

/** Licked from top to toe: his hair stands on end above the crown. */
export const MESSY_HAIR: PropModel = [
  { at: [-3, 0.2, 0], size: [1.6, 4, 1.6], colors: [HAIR] },
  { at: [-0.6, 0.2, 1.5], size: [1.8, 6, 1.8], colors: [HAIR] },
  { at: [0.6, 0.2, -1.8], size: [1.6, 4.6, 1.6], colors: [HAIR] },
  { at: [2.9, 0.2, 0.4], size: [1.7, 5, 1.7], colors: [HAIR] },
];

/** What comes to everybody's mind. */
export const QUESTION_MARKS: ParticleKind = {
  shapes: [
    [
      '..3333..',
      '.344443.',
      '.33..43.',
      '....443.',
      '...443..',
      '...33...',
      '........',
      '...33...',
    ],
  ],
  colors: [0xffd34d, 0xfff2b0],
  size: [8, 10],
  life: [0.5, 0.6],
  speed: [14, 22],
  spread: 0.7,
  gravity: -2,
  wander: 1.5,
};
