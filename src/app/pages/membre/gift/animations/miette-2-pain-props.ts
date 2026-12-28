import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { mix } from '../../../../characters/animation/pose';

type Point = readonly [x: number, y: number, z: number];

/** A metal, as « 1 » (shadow), « 2 » and « 3 » (light) in a drawing. */
type Metal = readonly [shadow: number, base: number, light: number];

/** From the first armour to the last one. */
export const METALS = {
  iron: [0x7d848c, 0xb4bbc2, 0xeef1f4],
  diamond: [0x1f9f9b, 0x3fd6cd, 0xb4fff6],
  // Nearly black: only its edges say where it stops
  netherite: [0x09080b, 0x121014, 0x201d24],
} satisfies Record<string, Metal>;

/** How violet each box is while the glint of the enchantment goes over it. */
const GLINT = [0, 0, 0, 0, 0, 0, 0.2, 0.75, 0.35];
const GLINTS: Record<keyof typeof METALS, number> = {
  iron: 0xb566ff,
  diamond: 0xa04dff,
  netherite: 0x7a35e6,
};
/** On black, the same veil would be all that is seen. */
const VEILS: Record<keyof typeof METALS, number> = {
  iron: 1,
  diamond: 1,
  netherite: 0.45,
};
/** How many colours a box goes through: a `shade` that rises makes the glint slide. */
export const GLINT_STEPS = GLINT.length;

function blended(from: number, to: number, part: number): number {
  return [16, 8, 0].reduce((color, shift) => {
    const channel = mix((from >> shift) & 255, (to >> shift) & 255, part);
    return color | (Math.round(channel) << shift);
  }, 0);
}

type Enchant = (tone: string, phase: number) => PropBox['colors'];

/** The veil is made of the boxes themselves: each one is a little late on the one before, in a slanted line. */
function enchanted(metal: keyof typeof METALS): Enchant {
  return (tone, phase) => {
    const color = METALS[metal][Number(tone) - 1];
    const [first, ...others] = GLINT.map((_, step) => {
      const part =
        VEILS[metal] * GLINT[(step + GLINT_STEPS * 4 - phase) % GLINT_STEPS];
      return blended(color, GLINTS[metal], part);
    });
    return [first, ...others];
  };
}

/** Which way a plate looks: its drawing is seen from the front, from a side, or from above. */
type Side = 'front' | 'side' | 'top';

/** A plate cut into boxes, as it is drawn: its first line is the highest one, or the farthest one. */
function plate(
  drawing: readonly string[],
  middle: Point,
  size: Point,
  colorsOf: Enchant,
  { side = 'front' as Side, late = 0 } = {},
): PropModel {
  const [width, height, depth] = size;
  const [x, bottom, z] = middle;
  const rows = drawing.length;
  const columns = drawing[0].length;
  return drawing.flatMap((line, row) =>
    [...line].flatMap((tone, column): PropBox[] => {
      if (tone === '.') {
        return [];
      }
      const across = (column + 0.5) / columns - 0.5;
      const down = (row + 0.5) / rows - 0.5;
      const colors = colorsOf(tone, row + column + late);
      if (side === 'top') {
        return [
          {
            at: [x + across * width, bottom, z + down * depth],
            size: [width / columns, height, depth / rows],
            colors,
          },
        ];
      }
      const up = bottom + height * (1 - (row + 1) / rows);
      return side === 'front'
        ? [
            {
              at: [x + across * width, up, z],
              size: [width / columns, height / rows, depth],
              colors,
            },
          ]
        : [
            {
              at: [x, up, z - across * depth],
              size: [width, height / rows, depth / columns],
              colors,
            },
          ];
    }),
  );
}

/** Around what shines on the chest: the experience feeds the armour. */
const CORE = 0x9dff3c;

/** A thin edge that catches the light, for black to stand out from a dark page. */
export const EDGE = 0x6a6276;
const EDGES: ArmourModels = {
  leg: [
    { at: [0, -8, 0], size: [5.6, 0.45, 5.9], colors: [EDGE] },
    { at: [0, -12.3, 0], size: [5.6, 0.4, 5.9], colors: [EDGE] },
  ],
  torso: [
    { at: [0, 11.7, 0.1], size: [9.6, 0.45, 5.7], colors: [EDGE] },
    { at: [0, 0.5, 0.1], size: [9.6, 0.45, 5.7], colors: [EDGE] },
  ],
  arm: [
    { at: [0, -3, 0], size: [6.1, 0.45, 6.1], colors: [EDGE] },
    { at: [0, -4.3, 0], size: [5.3, 0.4, 5.3], colors: [EDGE] },
  ],
  helmet: [
    { at: [0, 8.8, 0], size: [11.1, 0.45, 11.1], colors: [EDGE] },
    { at: [0, 6.2, 5.2], size: [7.8, 0.4, 0.8], colors: [EDGE] },
  ],
};

export interface ArmourModels {
  leg: PropModel;
  torso: PropModel;
  arm: PropModel;
  helmet: PropModel;
}

/**
 * A whole armour, a little larger than his limbs. Each piece is drawn from the joint of its limb (hip, shoulder,
 * neck), so that it turns with it. His hands stay bare, and the helmet is open: he is made of bread.
 */
function armour(metal: keyof typeof METALS): ArmourModels {
  const colors = enchanted(metal);
  const [shadow, , light] = METALS[metal];
  return {
    leg: [
      ...plate(['33', '22', '12'], [0, -7.4, 0], [4.7, 6.6, 4.8], colors),
      ...plate(['33', '21'], [0, -12.3, 0], [5.3, 4.4, 5.6], colors, {
        late: 4,
      }),
    ],
    torso: [
      ...plate(
        ['2332', '3223', '2222', '1221', '1331'],
        [0, 0.6, 0.1],
        [9.3, 11.8, 5.4],
        colors,
      ),
      { at: [0, 6.6, 2.9], size: [3.4, 3.4, 0.6], colors: [shadow] },
      { at: [0, 7.2, 3.2], size: [2.2, 2.2, 0.6], colors: [CORE], isLit: true },
    ],
    arm: [
      ...plate(['33', '21'], [0, -2.8, 0], [5.8, 5.6, 5.8], colors),
      { at: [0, 2.8, 0], size: [3.8, 0.8, 4.2], colors: [light] },
      ...plate(['33', '22'], [0, -8.4, 0], [5, 4.4, 5], colors, { late: 4 }),
    ],
    helmet: [
      ...plate(['2222', '2332', '3333'], [0, 8.5, 0], [10.8, 1, 10.8], colors, {
        side: 'top',
      }),
      ...plate(['3333'], [0, 6.4, 5], [10.8, 2.1, 0.8], colors, { late: 3 }),
      ...[-1, 1].flatMap((side) => [
        ...plate(['2', '2', '1'], [side * 4.6, 0.4, 5], [1.6, 6, 0.8], colors, {
          late: 4 + side,
        }),
        ...plate(
          ['222', '221'],
          [side * 5, 0.4, -0.4],
          [0.8, 8.1, 10],
          colors,
          { side: 'side', late: 5 },
        ),
      ]),
      { at: [0, 0.4, -5], size: [9.2, 8.1, 0.8], colors: [shadow] },
    ],
  };
}

const netherite = armour('netherite');

export const ARMOURS = [
  armour('iron'),
  armour('diamond'),
  {
    leg: [...netherite.leg, ...EDGES.leg],
    torso: [...netherite.torso, ...EDGES.torso],
    arm: [...netherite.arm, ...EDGES.arm],
    helmet: [...netherite.helmet, ...EDGES.helmet],
  },
] as const;

/**
 * Of experience: green, then yellow, then green again. Two crossed boxes that face the visitor make a round orb of
 * large pixels, as those of the particles.
 */
export const ORB: PropModel = [
  {
    at: [0, -1.1, 0],
    size: [3.6, 2.2, 1],
    colors: [0x3fb515, 0xc3e52c],
    isLit: true,
  },
  {
    at: [0, -1.8, 0],
    size: [2.2, 3.6, 1.6],
    colors: [0x6fe024, 0xf0ff62],
    isLit: true,
  },
];

const LETTERS: Record<string, readonly string[]> = {
  L: ['#..', '#..', '#..', '#..', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['###', '..#', '###', '#..', '###'],
  '3': ['###', '..#', '.##', '..#', '###'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '###', '..#', '###'],
  '6': ['###', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '>': ['.#..', '..#.', '####', '..#.', '.#..'],
};
const OUTLINE = 0x16260c;

/** Letters of light with a dark edge, readable on a dark page as on a light one. Middle of its bottom at zero. */
export function written(
  text: string,
  cell: number,
  colors: PropBox['colors'],
): PropModel {
  const letters = [...text].map((letter) => LETTERS[letter]);
  const lines = [0, 1, 2, 3, 4].map((row) =>
    letters.map((letter) => letter[row]).join('.'),
  );
  return lines.flatMap((line, row) =>
    [...line.matchAll(/#+/g)].flatMap(({ index, 0: { length } }): PropBox[] => {
      const x = (index + length / 2 - line.length / 2) * cell;
      const y = (4 - row) * cell;
      const edge = cell * 0.45;
      return [
        {
          at: [x, y - edge, -0.7],
          size: [length * cell + edge * 2, cell + edge * 2, 0.6],
          colors: [OUTLINE],
          isLit: true,
        },
        {
          at: [x, y, 0],
          size: [length * cell, cell, 0.8],
          colors,
          isLit: true,
        },
      ];
    }),
  );
}

export const LEVEL_GREEN = 0x7dfb2a;
export const BAR_STEPS = 12;
const BAR_WIDTH = 28.8;

/** The bar of experience: at a `shade` of 3, its first three pieces are lit. */
export const BAR: PropModel = [
  {
    at: [0, -0.6, -0.7],
    size: [BAR_WIDTH + 1.2, 3.3, 0.6],
    colors: [OUTLINE],
    isLit: true,
  },
  ...Array.from({ length: BAR_STEPS }, (_, rank): PropBox => {
    const [first, ...others] = Array.from(
      { length: BAR_STEPS + 1 },
      (_unused, lit) => (lit > rank ? LEVEL_GREEN : 0x35502a),
    );
    const width = BAR_WIDTH / BAR_STEPS;
    return {
      at: [(rank + 0.5) * width - BAR_WIDTH / 2, 0, 0],
      size: [width - 0.4, 2.1, 0.8],
      colors: [first, ...others],
      isLit: true,
    };
  }),
];

/** Metal against metal. */
export function sparks(metal: keyof typeof METALS): ParticleKind {
  return {
    shapes: ['spark'],
    colors: [0xffffff, METALS[metal][2], GLINTS[metal]],
    size: [4, 7],
    life: [0.18, 0.34],
    speed: [28, 60],
    spread: Math.PI,
    gravity: 40,
  };
}

const ORB_COLORS = [0x7dfb2a, 0xe4ff5a, 0x46bd18, 0xb6f52e];

/** In front of him, all gone at the same moment. */
export function orbsFor(
  life: number,
  size: ParticleKind['size'] = [5, 9],
  wander = 7,
): ParticleKind {
  return {
    shapes: ['bulb'],
    colors: ORB_COLORS,
    size,
    life: [life, life],
    speed: [-3, 3],
    spread: 0,
    gravity: 0,
    wander,
  };
}

/** Four rays that get thinner in steps, as a spark of large pixels: white, then the green of experience. */
export const BURST_OF_LIGHT: PropModel = [
  [9, 9],
  [18, 4.5],
  [4.5, 18],
  [31, 2],
  [2, 31],
].map(([width, height], rank) => ({
  at: [0, -height / 2, rank * 0.25],
  size: [width, height, 0.6],
  colors: [0xf6ffc4, 0xb6f52e],
  isLit: true,
}));

/** What he could not hold, thrown all around when he takes the others. */
export const EXPERIENCE: ParticleKind = {
  shapes: ['bulb', 'spark'],
  colors: [...ORB_COLORS, 0xffffff],
  size: [4, 8],
  life: [0.3, 0.55],
  speed: [60, 120],
  spread: Math.PI,
  gravity: 30,
};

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

/** Around him at rest: they fall slowly. */
export const FALLING_CRUMBS: ParticleKind = {
  shapes: [CRUMB],
  colors: [0xc98a3a, 0xe8b66a, 0xa8692a],
  size: [4, 5],
  life: [1.4, 1.8],
  speed: [-24, -16],
  spread: 0.15,
  gravity: 0,
  wander: 2,
};
