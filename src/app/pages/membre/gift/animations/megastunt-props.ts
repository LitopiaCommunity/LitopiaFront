import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

/** One cube of a letter, in pixels of a skin. */
const CUBE = 1.72;
const ROWS = 5;
const DEPTH = 2.4;
/** The word is off-white, then lights up in gold: the front gives light, the sides stay darker. */
const FRONT = [0xfaf6ea, 0xffd23f] as const;
const SIDES = [0x566074, 0xb8661b] as const;
/** Around each letter, so that it reads in front of a pale sky as well. */
const OUTLINE = 0x1f2430;
const OUTLINE_WIDTH = 0.6;

/** Drawn for this story, from top to bottom. */
const DRAWINGS = {
  L: ['#   ', '#   ', '#   ', '#   ', '### '],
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

/** « UTOPIA » takes 23 cubes; its U is an L, one cube to rub out, and an I. */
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
/** A little to the left: on a phone, the plaque is on the right. */
const MIDDLE = -6.5;

const across = (column: number) => MIDDLE + (column - COLUMNS / 2) * CUBE;

/** The letters of « LITOPIA », each one standing on the line. */
export const LETTERS: readonly Letter[] = WORD.map(([name, column]) => {
  const drawing = DRAWINGS[name];
  const width = drawing[0].length;
  return {
    x: across(column + width / 2),
    model: drawing.flatMap((row, rank) =>
      [...row].flatMap((sign, place) =>
        sign === '#'
          ? cubeAt((place + 0.5 - width / 2) * CUBE, (ROWS - 1 - rank) * CUBE)
          : [],
      ),
    ),
  };
});

/** The only cube between « UTOPIA » and « LITOPIA ». */
export const RUBBED_CUBE: Letter = { x: across(3.5), model: cubeAt(0, 0) };

function cubeAt(x: number, y: number): PropBox[] {
  const front = CUBE - 0.25;
  const outlined = CUBE + 2 * OUTLINE_WIDTH;
  return [
    {
      at: [x, y - OUTLINE_WIDTH, -DEPTH / 2],
      size: [outlined, outlined, 1],
      colors: [OUTLINE],
    },
    { at: [x, y, 0], size: [CUBE, CUBE, DEPTH], colors: SIDES },
    {
      at: [x, y + 0.125, DEPTH / 2],
      size: [front, front, 0.5],
      colors: FRONT,
      isLit: true,
    },
  ];
}

/** Pink and blue, at the end of his raised arm: bigger than his hand. */
export const ERASER: PropModel = [
  { at: [0, -7.5, 0], size: [6.4, 4.6, 4.6], colors: [0xff7fa8] },
  { at: [0, -2.9, 0], size: [6.6, 2.6, 4.8], colors: [0x3b6fe0] },
];

const TERRACOTTA = 0xc8683a;
const LEAF = 0x3fa648;
const PETAL = 0xe5203a;
const HEART = 0xa8122a;

/** The « potorose »: a pot, and a rose. */
export const POT_OF_ROSE: PropModel = [
  { at: [0, 0, 0], size: [5, 4, 5], colors: [TERRACOTTA] },
  { at: [0, 3.6, 0], size: [6.8, 1.8, 6.8], colors: [0xdd7d4b] },
  { at: [0, 5.2, 0], size: [5.4, 0.4, 5.4], colors: [0x4e3322] },
  { at: [0, 5.5, 0], size: [0.9, 4, 0.9], colors: [LEAF] },
  { at: [1.8, 6.6, 0], size: [2.8, 0.8, 1.6], colors: [LEAF] },
  { at: [-1.8, 7.5, 0], size: [2.8, 0.8, 1.6], colors: [LEAF] },
  { at: [0, 9, 0], size: [4.4, 3, 4.4], colors: [PETAL] },
  { at: [0, 9.7, 0], size: [6, 2.6, 2.8], colors: [PETAL] },
  { at: [0, 9.7, 0], size: [2.8, 2.6, 6], colors: [PETAL] },
  { at: [0, 11.2, 0], size: [2.6, 1.6, 2.6], colors: [HEART] },
];

export const CRUMBS: ParticleKind = {
  shapes: ['pebble'],
  colors: [0xff7fa8, 0xffa9c4, 0xe85f8c],
  size: [2.5, 4],
  life: [0.5, 0.9],
  speed: [6, 20],
  spread: 1.4,
  gravity: 95,
};

export const PETALS: ParticleKind = {
  shapes: [
    [
      '........',
      '..333...',
      '.34443..',
      '.344433.',
      '..33443.',
      '...3332.',
      '....22..',
      '........',
    ],
  ],
  colors: [0xf0324c, 0xd11a35, 0xff6a7c],
  size: [3.5, 5.5],
  life: [0.9, 1.5],
  speed: [0, 15],
  spread: 1.5,
  gravity: 30,
  wander: 5,
};
