import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

/** One brick of a letter, in pixels of a skin: a little higher than wide, so that the word reads from afar. */
export const CUBE = 1.74;
export const BRICK_HEIGHT = 2.2;
const ROWS = 5;
const DEPTH = 2.4;
/** The word is off-white, then lights up in gold: the front gives light, the sides stay darker. */
const WHITE = 0xfaf6ea;
const GOLD = 0xffd23f;
const FRONT = [WHITE, GOLD] as const;
const SIDES = [0x566074, 0xb8661b] as const;
/** Around each letter, so that it reads in front of a pale sky as well. */
const OUTLINE = 0x1f2430;
const OUTLINE_WIDTH = 0.6;
/** What he draws, and the pencil he draws it with. */
const INK = 0xff4b2b;

/** Drawn for this story, from top to bottom. */
const DRAWINGS = {
  L: ['#  ', '#  ', '#  ', '#  ', '## '],
  I: ['#', '#', '#', '#', '#'],
  T: ['###', ' # ', ' # ', ' # ', ' # '],
  O: ['###', '# #', '# #', '# #', '###'],
  P: ['###', '# #', '###', '#  ', '#  '],
  A: ['###', '# #', '###', '# #', '# #'],
} as const;

interface Letter {
  model: PropModel;
  /** From the middle of the character, in pixels of a skin. */
  x: number;
}

/** « LITOPIA » takes 23 cubes; with two more between its L and its I, they are a U. */
const WORD: readonly (readonly [keyof typeof DRAWINGS, column: number])[] = [
  ['L', 0],
  ['I', 4],
  ['T', 6],
  ['O', 10],
  ['P', 14],
  ['I', 18],
  ['A', 20],
];
const COLUMNS = 23;
/** To the left: on a phone 360 pixels wide, the screen stops at -29.5 and the plaque starts at 12.4. */
export const WORD_MIDDLE = -8.45;

const across = (column: number) => WORD_MIDDLE + (column - COLUMNS / 2) * CUBE;

/** The letters of « LITOPIA », each one standing on the line. */
export const LETTERS: readonly Letter[] = WORD.map(([name, column]) => {
  const drawing = DRAWINGS[name];
  const width = drawing[0].length;
  return {
    x: across(column + width / 2),
    model: drawing.flatMap((row, rank) =>
      [...row].flatMap((sign, place) =>
        sign === '#'
          ? cubeAt(
              (place + 0.5 - width / 2) * CUBE,
              (ROWS - 1 - rank) * BRICK_HEIGHT,
            )
          : [],
      ),
    ),
  };
});

/** All that « LITOPIA » lacks to be « UTOPIA »: it takes the place of the line that he draws. */
export const MISSING_CUBES: Letter = {
  x: across(3),
  model: [...cubeAt(-CUBE / 2, 0), ...cubeAt(CUBE / 2, 0)],
};

function cubeAt(x: number, y: number): PropBox[] {
  return [
    {
      at: [x, y - OUTLINE_WIDTH, -DEPTH / 2],
      size: [CUBE + 2 * OUTLINE_WIDTH, BRICK_HEIGHT + 2 * OUTLINE_WIDTH, 1],
      colors: [OUTLINE],
    },
    { at: [x, y, 0], size: [CUBE, BRICK_HEIGHT, DEPTH], colors: SIDES },
    {
      at: [x, y + 0.125, DEPTH / 2],
      size: [CUBE - 0.25, BRICK_HEIGHT - 0.25, 0.5],
      colors: FRONT,
      isLit: true,
    },
  ];
}

const DASHES = 15;
/** From the corner of the L to the foot of the I. */
const LINE = { from: across(0), to: across(5) };
const DASH_WIDTH = (LINE.to - LINE.from) / DASHES;

/** The line, dash after dash: each one comes when the pencil goes over it. */
export const LINE_DASHES: readonly number[] = Array.from(
  { length: DASHES },
  (_, rank) => LINE.from + (rank + 0.5) * DASH_WIDTH,
);

/** Thicker than the letters, and in front of them; then as golden as they are. */
export const DASH: PropModel = [
  {
    at: [0, -0.45, 0],
    size: [DASH_WIDTH + 0.02, BRICK_HEIGHT + 0.9, 1],
    colors: [INK, GOLD],
    isLit: true,
  },
];

/** In his raised hand: it goes on from his arm. */
export const PENCIL: PropModel = [
  { at: [0, -1.5, 0], size: [2.6, 2, 2.6], colors: [0xff8fb0] },
  { at: [0, -2.5, 0], size: [2.8, 1, 2.8], colors: [0xd5d8dc] },
  { at: [0, -8, 0], size: [2.6, 5.5, 2.6], colors: [0xffc02e] },
  { at: [0, -9.2, 0], size: [1.8, 1.2, 1.8], colors: [0xf3d3a2] },
  { at: [0, -10.4, 0], size: [1, 1.2, 1], colors: [INK], isLit: true },
];

/** One of the three dots of someone who thinks. */
export const DOT: PropModel = [
  { at: [0, -0.6, -1], size: [3.8, 3.8, 1], colors: [OUTLINE] },
  { at: [0, 0, 0], size: [2.6, 2.6, 1.6], colors: [WHITE], isLit: true },
];

const QUESTION = ['###', '  #', ' ##', '   ', ' # '];
const BRICK = 1.7;

/** When he does not understand at all. */
export const QUESTION_MARK: PropModel = QUESTION.flatMap((row, rank) =>
  [...row].flatMap((sign, place): PropBox[] => {
    const [x, y] = [(place - 1) * BRICK, (ROWS - 1 - rank) * BRICK];
    return sign === '#'
      ? [
          {
            at: [x, y - 0.5, -1],
            size: [BRICK + 1, BRICK + 1, 1],
            colors: [OUTLINE],
          },
          {
            at: [x, y, 0],
            size: [BRICK, BRICK, 1.6],
            colors: [GOLD],
            isLit: true,
          },
        ]
      : [];
  }),
);

const GLASS = [0x7d7a66, 0xffe14a] as const;
const SHINE = [0xa8a58e, 0xfffbd6] as const;
const METAL = 0x9aa0a8;

/** Dull, then alight. */
export const LIGHT_BULB: PropModel = [
  { at: [0, 0, 0], size: [2.2, 0.8, 2.2], colors: [0x4b4f57] },
  { at: [0, 0.8, 0], size: [3.4, 0.9, 3.4], colors: [METAL] },
  { at: [0, 1.7, 0], size: [3, 0.5, 3], colors: [0x5d636c] },
  { at: [0, 2.2, 0], size: [3.4, 0.9, 3.4], colors: [METAL] },
  { at: [0, 3.1, 0], size: [4.2, 6.4, 4.2], colors: GLASS, isLit: true },
  { at: [0, 4.3, 0], size: [6.8, 4, 4.4], colors: GLASS, isLit: true },
  { at: [0, 3.7, 0], size: [5.6, 5.2, 4.3], colors: GLASS, isLit: true },
  { at: [-1.5, 6, 2.2], size: [1.6, 1.6, 0.4], colors: SHINE, isLit: true },
];

const RAY = { colors: [0xffe14a], isLit: true } as const;

/** Around the bulb, from its middle: they shoot out when it lights up. */
export const RAYS: PropModel = [
  { at: [-7.4, -0.6, 0], size: [3.6, 1.2, 1], ...RAY },
  { at: [7.4, -0.6, 0], size: [3.6, 1.2, 1], ...RAY },
  ...[-1, 1].flatMap((side) =>
    [-1, 1].flatMap((up): PropBox[] => [
      {
        at: [side * 5.6, up * 3.6 - 0.7, 0],
        size: [1.4, 1.4, 1],
        ...RAY,
      },
      {
        at: [side * 6.8, up * 4.8 - 0.7, 0],
        size: [1.4, 1.4, 1],
        ...RAY,
      },
    ]),
  ),
];

/** What the pencil leaves behind it. */
export const INK_DROPS: ParticleKind = {
  shapes: ['pebble'],
  colors: [INK, 0xff8a5c, 0xffc02e],
  size: [2.5, 4],
  life: [0.35, 0.7],
  speed: [8, 26],
  spread: 1.4,
  gravity: 95,
};
