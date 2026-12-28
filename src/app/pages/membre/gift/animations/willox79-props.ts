import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS, moved } from '../../../../characters/animation/toolbox/models';

const STEEL = 0xaab2bc;
const DARK_STEEL = 0x5b636e;
const PALE_GLASS = 0xbfe6f5;
const WHITE = 0xf4f6f8;
const PLANK = 0xe3bd7c;
const BROWN = 0x6b4322;
const INK = 0x3a2010;
const CHEST_WOOD = 0xb5792f;

/** Where the works stand: their middle, from the feet of the player. */
export const WORKS_HEIGHT = 20;

/**
 * As on his picture of the prototype: glass walls around a white column, water at the top. The rest makes a factory of
 * it: a chimney, and a spout on the right.
 */
export const WORKS: PropModel = [
  { at: [0, 0, 0], size: [18, 3, 12], colors: [STEEL] },
  { at: [0, 3, 0], size: [16.6, 14, 10.6], colors: [PALE_GLASS] },
  { at: [0, 17, 0], size: [18, 3, 12], colors: [STEEL] },
  ...[-8, 8].flatMap((x): PropBox[] => [
    { at: [x, 3, 5], size: [2, 14, 2], colors: [STEEL] },
    { at: [x, 3, -5], size: [2, 14, 2], colors: [STEEL] },
  ]),
  // The column, then the water that falls on both sides of it
  { at: [0, 3, 5.4], size: [4, 14, 0.6], colors: [WHITE] },
  { at: [0, 13.6, 5.6], size: [14, 3.4, 0.6], colors: [COLORS.water] },
  { at: [-5.6, 9, 5.5], size: [2, 5, 0.6], colors: [COLORS.water] },
  { at: [5.6, 7, 5.5], size: [2, 7, 0.6], colors: [COLORS.water] },
  // The chimney
  { at: [-6, 20, -2], size: [4.4, 9, 4.4], colors: [0xb5523b] },
  { at: [-6, 29, -2], size: [5.6, 1.8, 5.6], colors: [DARK_STEEL] },
  // The spout
  { at: [10.5, 10, 1], size: [4, 4.6, 5], colors: [DARK_STEEL] },
  { at: [12.8, 11, 1], size: [2, 4.6, 6], colors: [0x3d444d] },
];

/** Red, then green once the lever is down. */
export const LAMP: PropModel = [
  {
    at: [0, 0, 0],
    size: [3, 2, 1],
    colors: [COLORS.redstone, 0x4cf07a],
    isLit: true,
  },
];

/** It turns around its middle. */
export const GEAR: PropModel = [
  { at: [0, -4.6, 0], size: [2.4, 9.2, 1], colors: [DARK_STEEL] },
  { at: [0, -1.2, 0.05], size: [9.2, 2.4, 1], colors: [DARK_STEEL] },
  { at: [0, -3.1, 0.1], size: [6.2, 6.2, 1.2], colors: [0x7f8995] },
  { at: [0, -1, 0.3], size: [2, 2, 1.4], colors: [COLORS.gold] },
];

/** It turns around its foot. */
export const LEVER: PropModel = [
  { at: [0, 0, 0], size: [1.8, 10, 1.8], colors: [COLORS.wood] },
  { at: [0, 9, 0], size: [4, 4, 4], colors: [COLORS.redstone] },
];
export const LEVER_FOOT: PropModel = [
  { at: [0, -2.5, 0], size: [3, 5, 5], colors: [COLORS.darkStone] },
];

/** Open, and hollow. */
export const CHEST: PropModel = [
  { at: [0, 0, 0], size: [14, 1, 10], colors: [BROWN] },
  { at: [0, 0, 4.5], size: [14, 8, 1], colors: [CHEST_WOOD] },
  { at: [0, 0, -4.5], size: [14, 8, 1], colors: [CHEST_WOOD] },
  { at: [-6.5, 0, 0], size: [1, 8, 8], colors: [CHEST_WOOD] },
  { at: [6.5, 0, 0], size: [1, 8, 8], colors: [CHEST_WOOD] },
  { at: [0, 6.6, 4.7], size: [14.4, 1.4, 1.2], colors: [BROWN] },
  { at: [0, 4.4, 5.4], size: [2.6, 3.4, 1], colors: [COLORS.iron] },
  { at: [0, 8, -5.6], size: [14, 8, 2], colors: [CHEST_WOOD] },
  { at: [0, 9, -4.5], size: [11.6, 6, 0.4], colors: [BROWN] },
];

export const INGOT: PropModel = [
  { at: [0, 0, 0], size: [6, 1.6, 3.4], colors: [0xb9c1ca] },
  { at: [0, 1.6, 0], size: [4.8, 1, 2.4], colors: [WHITE] },
];

/** What the chest holds: it rises as it fills up. */
export const PILE: PropModel = [
  { at: [0, 0, 0], size: [11.6, 4, 7.6], colors: [0x9aa4af] },
  ...[-2.9, 2.9].flatMap((x) => moved(INGOT, [x, 4, 2])),
  ...moved(INGOT, [0, 4, -2]),
  ...moved(INGOT, [0.4, 6.4, 0.6]),
];

/** 3 × 5 letters of our own, from top to bottom. */
const LETTERS = {
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  S: ['###', '#..', '###', '..#', '###'],
  I: ['#', '#', '#', '#', '#'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  A: ['###', '#.#', '###', '#.#', '#.#'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  À: ['#..', '.#.', '...', '###', '#.#', '###', '#.#', '#.#'],
  ' ': ['.'],
} as const;
type Letter = keyof typeof LETTERS;

/** Written from the left, on a line at the height 0: one box for each run of pixels. */
function written(
  text: readonly Letter[],
  pixel: number,
  colors: PropBox['colors'] = [INK],
): { model: PropModel; width: number } {
  const model: PropBox[] = [];
  let left = 0;
  for (const letter of text) {
    const lines: readonly string[] = LETTERS[letter];
    lines.forEach((line, rank) => {
      for (const { index, 0: run } of line.matchAll(/#+/g)) {
        model.push({
          at: [
            (left + index + run.length / 2) * pixel,
            (lines.length - 1 - rank) * pixel,
            0,
          ],
          size: [run.length * pixel, pixel, 0.8],
          colors,
        });
      }
    });
    left += lines[0].length + 1;
  }
  return { model, width: (left - 1) * pixel };
}

const SIGN = { width: 34, height: 22.4, foot: 3 };
const BIG = 1.5;
const SMALL = 1.3;
const FRONT = 1.4;
const LINE = SIGN.foot + 2.2;

const TOP_WORD = written(['U', 'S', 'I', 'N', 'E'], BIG);
const BEFORE = written(['À', ' ', 'F'], SMALL);
const SLIP = written(['A', 'I'], SMALL, [INK, 0xf08a00]);
const AFTER = written(['R', 'E'], SMALL);
const BOTTOM_WIDTH = BEFORE.width + SLIP.width + AFTER.width + 2 * SMALL;
const BOTTOM_LEFT = -BOTTOM_WIDTH / 2;
const SLIP_LEFT = BOTTOM_LEFT + BEFORE.width + SMALL;

/** « USINE À F  RE »: the two letters of the slip are apart. It stands on two feet. */
export const SIGNBOARD: PropModel = [
  { at: [-12.5, 0, 0], size: [2, SIGN.foot + 1, 1.6], colors: [BROWN] },
  { at: [-2, 0, 0], size: [2, SIGN.foot + 1, 1.6], colors: [BROWN] },
  {
    at: [0, SIGN.foot, 0],
    size: [SIGN.width, SIGN.height, 1.6],
    colors: [BROWN],
  },
  {
    at: [0, SIGN.foot + 1, 0.3],
    size: [SIGN.width - 2, SIGN.height - 2, 1.6],
    colors: [PLANK],
  },
  ...moved(TOP_WORD.model, [-TOP_WORD.width / 2, LINE + 11.4, FRONT]),
  ...moved(BEFORE.model, [BOTTOM_LEFT, LINE, FRONT]),
  ...moved(AFTER.model, [SLIP_LEFT + SLIP.width + SMALL, LINE, FRONT]),
];

/** « AI » instead of « fer »: it grows around its own middle. */
export const SLIP_LETTERS: PropModel = moved(SLIP.model, [
  -SLIP.width / 2,
  -2.5 * SMALL,
  0,
]);
/** Where these letters are on the signboard. */
export const SLIP_PLACE = {
  x: SLIP_LEFT + SLIP.width / 2,
  y: LINE + 2.5 * SMALL,
  z: FRONT,
};
