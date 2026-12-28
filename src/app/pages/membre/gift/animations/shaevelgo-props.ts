import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS, moved } from '../../../../characters/animation/toolbox/models';

const SAND = 0xe6d6a4;
const SANDSTONE = 0xc9b077;
const BEDROCK = 0x5a5a62;
const NETHERRACK = 0x8c2f2c;
const CACTUS = 0x4f8a3a;
const PLANK = 0xc79a5e;
const FRAME = 0x6b4322;
const INK = 0x2a180c;

// --- The road: one slab after the other, from the spawn to the desert of the million

export const SLAB = { width: 8, height: 2.5, depth: 17 } as const;

function slab(top: number, under: number): PropBox[] {
  const { width, height, depth } = SLAB;
  return [
    { at: [0, 0, 0], size: [width, height - 1, depth], colors: [under] },
    {
      at: [0, height - 1, 0],
      size: [width, 1, depth],
      colors: [top],
    },
  ];
}

/** On a slab, behind him. */
const onSlab = (model: PropModel): PropModel =>
  moved(model, [0, SLAB.height, -5.5]);

const TREE: PropModel = onSlab([
  { at: [0, 0, 0], size: [2.6, 9, 2.6], colors: [COLORS.wood] },
  { at: [0, 8, 0], size: [8, 6, 6], colors: [0x4f9a3c] },
  { at: [0, 14, 0], size: [5.4, 3.6, 5], colors: [0x63b04a] },
]);
const FLOWER: PropModel = onSlab([
  { at: [0, 0, 0], size: [0.9, 4, 0.9], colors: [CACTUS] },
  { at: [0, 4, 0], size: [2.8, 2.4, 2.4], colors: [0xe8473f] },
]);
/** What grows on the roof of the Nether. */
const MUSHROOM: PropModel = onSlab([
  { at: [0, 0, 0], size: [1.8, 4, 1.8], colors: [0xe6d8c2] },
  { at: [0, 4, 0], size: [6, 3, 5], colors: [0xc8342b] },
  { at: [-1.4, 5.4, 2.4], size: [1.4, 1.4, 0.6], colors: [0xffffff] },
]);
const CACTUS_PLANT: PropModel = onSlab([
  { at: [0, 0, 0], size: [3.4, 14, 3.4], colors: [CACTUS] },
  { at: [2.9, 5, 0], size: [2.6, 2, 2], colors: [CACTUS] },
  { at: [3.8, 7, 0], size: [1.9, 4, 1.9], colors: [CACTUS] },
  { at: [0, 14, 0], size: [2, 1.2, 2], colors: [0xe86aa6] },
]);

const GRASS_SLAB = slab(COLORS.grass, COLORS.earth);
const NETHER_SLAB = slab(BEDROCK, NETHERRACK);
const SAND_SLAB = slab(SAND, SANDSTONE);

type GrowsAt = (rank: number) => PropModel;

const land =
  (ground: PropModel, growsAt: GrowsAt) =>
  (rank: number | null): PropModel => [
    ...ground,
    ...(rank === null ? [] : growsAt(rank)),
  ];

/** The three lands of the road; the ranks go from the last slab, where he stops, to the first one. */
export const MEADOW = land(GRASS_SLAB, (rank) =>
  rank % 3 === 2 ? TREE : rank % 3 === 0 ? FLOWER : [],
);
export const NETHER_ROOF = land(NETHER_SLAB, (rank) =>
  rank % 2 === 0 ? MUSHROOM : [],
);
export const DESERT = land(SAND_SLAB, (rank) =>
  rank === 8 ? CACTUS_PLANT : [],
);

// --- The counter of blocks, above him

export const DIGIT = { width: 4.5, height: 7.4 } as const;
const STROKE = 1.2;
const HALF = (DIGIT.height - STROKE) / 2;
const SIDE = (DIGIT.width - STROKE) / 2;

/** From its first colour to the next ones: off, on, then the gold of the million. */
function stroke(at: PropBox['at'], size: PropBox['size']): PropModel {
  return [{ at, size, colors: [0x20252e, 0xffffff, 0xffc83d], isLit: true }];
}

/** The seven strokes of a digit, in the order of their letters in every digital clock: from A to G. */
export const STROKES: readonly PropModel[] = [
  stroke([0, 2 * HALF, 0], [DIGIT.width, STROKE, 0.8]),
  stroke([SIDE, HALF + 0.2, 0.1], [STROKE, HALF + STROKE - 0.4, 0.8]),
  stroke([SIDE, 0.2, 0.1], [STROKE, HALF + STROKE - 0.4, 0.8]),
  stroke([0, 0, 0], [DIGIT.width, STROKE, 0.8]),
  stroke([-SIDE, 0.2, 0.1], [STROKE, HALF + STROKE - 0.4, 0.8]),
  stroke([-SIDE, HALF + 0.2, 0.1], [STROKE, HALF + STROKE - 0.4, 0.8]),
  stroke([0, HALF, 0.2], [DIGIT.width, STROKE, 0.8]),
];

export const COUNTER = { width: 53, height: 11.4 } as const;
/** Drawn from the middle of its bottom, with the little block that it counts on its right. */
export const COUNTER_CASE: PropModel = [
  {
    at: [0, 0, -1.6],
    size: [COUNTER.width, COUNTER.height, 1.6],
    colors: [0x8b939e],
  },
  {
    at: [0, 0.9, -1.2],
    size: [COUNTER.width - 1.8, COUNTER.height - 1.8, 1.6],
    colors: [0x12151b],
  },
  { at: [21.4, 2.6, 0.6], size: [5.4, 4.4, 1.6], colors: [COLORS.earth] },
  { at: [21.4, 6.6, 0.6], size: [5.8, 1.9, 2], colors: [0x74c04e] },
];

// --- The map of the server, where his trail intrigues everybody

export const MAP: PropModel = [
  { at: [0, -1, -1.4], size: [21, 27, 1.2], colors: [FRAME] },
  { at: [0, 0, -0.8], size: [19, 25, 1.2], colors: [0x10141c] },
  // All that is known of the world: the surroundings of the spawn
  { at: [0, 19, 0], size: [13, 4.4, 0.8], colors: [COLORS.water] },
  { at: [-0.5, 19.8, 0.3], size: [8, 3.6, 0.8], colors: [COLORS.grass] },
  { at: [2.5, 18.4, 0.3], size: [5, 3, 0.8], colors: [COLORS.grass] },
];
export const CHUNK: PropModel = [
  { at: [0, 0, 0], size: [2.6, 2.6, 0.9], colors: [0xf0dfa6], isLit: true },
];
/** Him, on this map: his two halves, cyan and orange. */
export const MARKER: PropModel = [
  { at: [-1, -2, 0], size: [2, 4, 1.8], colors: [0x4fe3f0], isLit: true },
  { at: [1, -2, 0], size: [2, 4, 1.8], colors: [0xff8a2d], isLit: true },
];

// --- The monument, as on the pictures of that night

export const OBSIDIAN_SIZE = 12;
/** A block of obsidian, and the little frame that lies on it. */
export const OBSIDIAN: PropModel = [
  { at: [0, 0, 0], size: [12, 12, 12], colors: [0x1b1328] },
  ...(
    [
      [-3, 7.6, 4.6, 1.6],
      [2.6, 9.4, 3.4, 1.2],
      [3.2, 4.4, 4, 1.8],
      [-2.4, 2, 5, 1.4],
      [-4, 5, 2, 1],
    ] as const
  ).map(([x, y, width, height]): PropBox => ({
    at: [x, y, 0],
    size: [width, height, 12.3],
    colors: [0x432c66],
  })),
  { at: [0, 12, 0], size: [9.6, 0.9, 9.6], colors: [0xdcc794] },
  { at: [0, 12.2, 0], size: [7.4, 0.9, 7.4], colors: [0xa4492c] },
];

/** 7 rows of pixels of our own for each letter, from top to bottom. */
const LETTERS = {
  '1': ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#', '#...#', '#...#'],
  B: ['###.', '#..#', '#..#', '###.', '#..#', '#..#', '###.'],
  i: ['#', '.', '#', '#', '#', '#', '#'],
  l: ['#', '#', '#', '#', '#', '#', '#'],
  o: ['...', '...', '###', '#.#', '#.#', '#.#', '###'],
  n: ['...', '...', '###', '#.#', '#.#', '#.#', '#.#'],
  s: ['...', '...', '###', '#..', '###', '..#', '###'],
  d: ['..#', '..#', '###', '#.#', '#.#', '#.#', '###'],
  e: ['...', '...', '###', '#.#', '###', '#..', '###'],
  c: ['...', '...', '###', '#..', '#..', '#..', '###'],
  k: ['#..', '#..', '#.#', '#.#', '##.', '#.#', '#.#'],
  ' ': ['..', '..', '..', '..', '..', '..', '..'],
} as const;
const ROWS = 7;

/** Centred, on a line at the height 0: one box for each upright or lying run of pixels. */
function written(text: string, pixel: number): PropModel {
  const model: PropBox[] = [];
  let left = 0;
  for (const letter of text) {
    const lines: readonly string[] = LETTERS[letter as keyof typeof LETTERS];
    lines.forEach((line, row) => {
      for (const { index, 0: run } of line.matchAll(/#+/g)) {
        model.push({
          at: [
            (left + index + run.length / 2) * pixel,
            (ROWS - 1 - row) * pixel,
            0,
          ],
          size: [run.length * pixel, pixel, 0.6],
          colors: [INK],
        });
      }
    });
    left += lines[0].length + 1;
  }
  return moved(model, [(-(left - 1) * pixel) / 2, 0, 0]);
}

const BOARD = { width: 42, height: 18.6, foot: 13 } as const;
const PIXEL = 0.92;

/** « 1 Millions de Blocks »: the words, the capitals and the lines are those of his own sign. */
export const SIGN: PropModel = [
  { at: [0, 0, 0], size: [2.2, BOARD.foot + 1, 2], colors: [FRAME] },
  {
    at: [0, BOARD.foot, 0],
    size: [BOARD.width, BOARD.height, 1.6],
    colors: [FRAME],
  },
  {
    at: [0, BOARD.foot + 0.8, 0.3],
    size: [BOARD.width - 1.6, BOARD.height - 1.6, 1.6],
    colors: [PLANK],
  },
  ...moved(written('1 Millions de', PIXEL), [0, BOARD.foot + 10, 1.2]),
  ...moved(written('Blocks', PIXEL), [0, BOARD.foot + 2, 1.2]),
];

// --- « Z z »: those who wait for him sleep

export const SNORE: PropModel = (
  [
    [0, 5.2, 6],
    [1.7, 3.9, 2.4],
    [0, 2.6, 2.4],
    [-1.7, 1.3, 2.4],
    [0, 0, 6],
  ] as const
).map(([x, y, width]): PropBox => ({
  at: [x, y, 0],
  size: [width, 1.4, 1],
  colors: [0xffffff],
  isLit: true,
}));

// --- Particles

function pebbles(...colors: number[]): ParticleKind {
  return {
    shapes: ['pebble', 'smoke'],
    colors,
    size: [3.5, 6.5],
    life: [0.25, 0.45],
    speed: [24, 48],
    spread: 1.2,
    gravity: 100,
  };
}
/** What his feet throw up, from one land to the next. */
export const EARTH_SPRAY = pebbles(0x8a5f3c, 0x74b552);
export const NETHER_SPRAY = pebbles(0x8b8b93, 0xa83a34);
export const SAND_SPRAY = pebbles(SAND, 0xf5ebc8);

/** What comes out of a portal with him. */
export const PORTAL_SPARKS: ParticleKind = {
  shapes: ['swirl', 'spark', 'pebble'],
  colors: [0xb24bff, 0x8a2be8, 0xe3a6ff],
  size: [3.5, 6],
  life: [0.3, 0.5],
  speed: [34, 66],
  spread: 1.6,
  gravity: -10,
  wander: 2,
};

/** The two flames of his skin. */
export const BOTH_FLAMES: ParticleKind = {
  shapes: ['spark'],
  colors: [0x4fe3f0, 0xff9a3d],
  size: [3, 5],
  life: [0.8, 1.4],
  speed: [7, 13],
  spread: 0.4,
  gravity: -3,
  wander: 1,
};
