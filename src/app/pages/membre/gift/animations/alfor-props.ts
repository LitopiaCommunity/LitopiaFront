import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import {
  ball,
  COLORS,
  moved,
} from '../../../../characters/animation/toolbox/models';

const PEARL = { dark: 0x0f5c55, main: 0x2fa796, light: 0x9ff0dc } as const;
const VIOLET = { dark: 0x2a1d3d, main: 0x47306a, light: 0xe07cff } as const;
const BLACK = 0x15131c;
const END_STONE = 0xe4e3a0;
const RED = 0xb3122b;

/**
 * The factory comes in three parts that fall on one another. All of them are drawn from its bottom right
 * corner: this is where it stands when it rears up.
 */
export const FACTORY_BASE: PropModel = [
  { at: [-7, 0, 0], size: [16, 4, 12], colors: [VIOLET.main] },
  { at: [-7, 3.4, 0], size: [16.6, 1.2, 12.6], colors: [END_STONE] },
];

/** From its first colour to the second one, its eyes light up. */
export const FACTORY_CAGE: PropModel = [
  { at: [-7, 4.6, 0], size: [12, 9.4, 9], colors: [VIOLET.dark] },
  ...[-13, -1].flatMap((x) =>
    [-4.6, 4.6].map((z): PropBox => ({
      at: [x, 4.6, z],
      size: [2.2, 9.4, 2.2],
      colors: [BLACK],
    })),
  ),
  ...[-9.8, -4.2].map((x): PropBox => ({
    at: [x, 8, 4.6],
    size: [4, 3, 0.6],
    colors: [0x6b3596, VIOLET.light],
    isLit: true,
  })),
];

/** The funnel is hollow: someone lives inside. */
export const FACTORY_TOP: PropModel = [
  { at: [-7, 14, 0], size: [15, 1.4, 12], colors: [VIOLET.main] },
  { at: [-7, 15.4, 4.6], size: [11, 3, 1.4], colors: [COLORS.stone] },
  { at: [-7, 15.4, -4.6], size: [11, 3, 1.4], colors: [COLORS.darkStone] },
  { at: [-12.2, 15.4, 0], size: [1.4, 3, 9], colors: [COLORS.stone] },
  { at: [-1.8, 15.4, 0], size: [1.4, 3, 9], colors: [COLORS.darkStone] },
  // The fork of the handlebar
  { at: [-15.4, 11, 0], size: [4, 2, 2.4], colors: [COLORS.stone] },
  { at: [-17, 11, 0], size: [2, 8.4, 2.4], colors: [COLORS.stone] },
];

/** From its first colour to the second one, its end turns red-hot. */
export const EXHAUST: PropModel = [
  { at: [2.4, 5, 0], size: [5, 3.4, 3.4], colors: [COLORS.stone] },
  { at: [5.4, 5, 0], size: [3.6, 9, 3.6], colors: [COLORS.iron] },
  { at: [5.4, 14, 0], size: [4.6, 1.6, 4.6], colors: [COLORS.darkStone] },
  {
    at: [5.4, 15.6, 0],
    size: [3, 0.5, 3],
    colors: [0x4a2a20, 0xff8a2a],
    isLit: true,
  },
];

/** Drawn around the middle of its bar, where he holds it. */
export const HANDLEBAR: PropModel = [
  { at: [0, -0.6, 0], size: [9, 1.2, 1.2], colors: [COLORS.iron] },
  ...[-6.4, 6.4].map((x): PropBox => ({
    at: [x, -1.1, 0],
    size: [5.4, 2.2, 2.2],
    colors: [RED],
  })),
];

/** Black, with violet eyes: the one who works there. */
export const RESIDENT: PropModel = [
  { at: [0, 0, 0], size: [7, 7, 7], colors: [BLACK] },
  ...[-2, 2].flatMap((x): PropBox[] => [
    {
      at: [x, 2.6, 3.5],
      size: [2.4, 1.3, 0.4],
      colors: [VIOLET.light],
      isLit: true,
    },
    {
      at: [x, 2.7, 3.7],
      size: [0.8, 1.1, 0.4],
      colors: [0xffffff],
      isLit: true,
    },
  ]),
];

export const PEARL_BALL: PropModel = [
  ...ball(5, PEARL.main),
  {
    at: [-0.9, 2.7, 2.2],
    size: [1.4, 1.4, 1],
    colors: [PEARL.light],
    isLit: true,
  },
];

/** The bottom of an open chest. */
export const CHEST: PropModel = [
  { at: [0, 0, 0], size: [14, 1, 8], colors: [COLORS.darkWood] },
  { at: [0, 0, 3.6], size: [14, 6, 1], colors: [COLORS.wood] },
  { at: [0, 0, -3.6], size: [14, 6, 1], colors: [COLORS.wood] },
  { at: [-6.6, 0, 0], size: [1, 6, 7], colors: [COLORS.wood] },
  { at: [6.6, 0, 0], size: [1, 6, 7], colors: [COLORS.wood] },
  { at: [0, 5.2, 3.8], size: [14.6, 1.2, 1.2], colors: [COLORS.darkWood] },
  { at: [0, 3, 4.3], size: [2, 2.6, 0.8], colors: [COLORS.gold] },
];

/** A square of pearls side by side, none of them quite as high as the next. */
function layerOfPearls(
  columns: number,
  rows: number,
  { step, up }: { step: number; up: number },
): PropModel {
  return Array.from({ length: columns * rows }, (_, rank) => {
    const column = rank % columns;
    const row = Math.floor(rank / columns);
    const uneven = ((rank * 7) % 5) * 0.22;
    const size = step * 0.9;
    const colors = [PEARL.main, 0x3fbfa9, 0x1f8276, PEARL.dark];
    return {
      at: [
        (column - (columns - 1) / 2) * step,
        up + uneven,
        (row - (rows - 1) / 2) * step,
      ],
      size: [size, size, size],
      colors: [colors[(rank * 3 + row) % colors.length]],
    } satisfies PropBox;
  });
}

const shine = (x: number, y: number, z: number): PropBox => ({
  at: [x, y, z],
  size: [1.1, 1.1, 0.5],
  colors: [PEARL.light],
  isLit: true,
});

/** What fills the chest: it goes up and down inside. */
export const HARVEST: PropModel = [
  ...layerOfPearls(4, 2, { step: 3, up: 0 }),
  shine(-4, 1.6, 3),
  shine(2, 1.9, 3),
];

export const HEAP_HEIGHT = 7;
export const HEAP: PropModel = [
  ...layerOfPearls(6, 3, { step: 3.6, up: -0.8 }),
  ...moved(layerOfPearls(5, 2, { step: 3.5, up: 2.1 }), [0.3, 0, 0.2]),
  ...moved(layerOfPearls(4, 1, { step: 3.2, up: 4.4 }), [-0.2, 0, -0.6]),
  shine(-9.8, 1.4, 5.4),
  shine(-2.6, 1, 5.4),
  shine(4.6, 1.2, 5.4),
  shine(-6, 4.4, 3.8),
  shine(4.6, 4.4, 3.8),
];

const LETTERS = {
  V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'],
  R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
} as const;

/** A word in boxes, one for each run of pixels, around its middle, with a dark outline behind. */
function word(letters: readonly (keyof typeof LETTERS)[]): PropModel {
  const width = letters.length * 6 - 1;
  return letters.flatMap((letter, place) =>
    LETTERS[letter].flatMap((line, row) =>
      [...line.matchAll(/#+/g)].flatMap(({ 0: run, index }): PropBox[] => {
        const x = place * 6 + index + run.length / 2 - width / 2;
        const y = 1.5 - row;
        return [
          {
            at: [x, y, 0],
            size: [run.length, 1, 1],
            colors: [0xe58cff, 0xffffff],
            isLit: true,
          },
          {
            at: [x, y - 0.5, -0.8],
            size: [run.length + 1.1, 2.1, 0.6],
            colors: [0x4a1a75],
            isLit: true,
          },
        ];
      }),
    ),
  );
}

export const VRM = word(['V', 'R', 'M']);
export const VRRM = word(['V', 'R', 'R', 'M']);

/** Small pearls that jump out of the funnel and fall back. */
export const PEARLS: ParticleKind = {
  shapes: [
    [
      '........',
      '..2332..',
      '.234432.',
      '.344433.',
      '.334332.',
      '.223321.',
      '..1221..',
      '........',
    ],
  ],
  colors: [0x3fd0b8, 0x2fa796, 0x7fe8d2],
  size: [4, 6],
  life: [0.55, 0.85],
  speed: [48, 72],
  spread: 0.55,
  gravity: 190,
};

/** Ten times faster. */
export const PEARL_FOUNTAIN: ParticleKind = {
  ...PEARLS,
  life: [0.6, 1],
  speed: [60, 86],
  spread: 0.45,
};

export const VIOLET_SMOKE: ParticleKind = {
  shapes: ['smoke'],
  colors: [0xb98cff, 0x7d56b8, 0xd9c2f2],
  size: [5, 9],
  life: [0.4, 0.8],
  speed: [16, 32],
  spread: 0.6,
  gravity: -8,
  wander: 1.5,
};

/** What floats around him at rest. */
export const VIOLET_SPARKS: ParticleKind = {
  shapes: ['spark', 'pebble'],
  colors: [0xc86bff, 0x8b5cff],
  size: [2.5, 4],
  life: [0.9, 1.5],
  speed: [6, 12],
  spread: 0.4,
  gravity: -3,
  wander: 2,
};
