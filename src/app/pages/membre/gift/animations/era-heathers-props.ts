import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS, lit } from '../../../../characters/animation/toolbox/models';

export const SYRUP = 0xffa22e;
const DARK_SYRUP = 0xd9571e;
const CANDY = 0xe5322f;
const CREAM = 0xfff3dc;

const STRIPES = 7;
const STRIPE = 2;

/** A stick of candy, held by one end: a big lump of syrup drips from the other one. */
export const SYRUP_WAND: PropModel = [
  ...Array.from({ length: STRIPES }, (_, rank): PropBox => ({
    at: [0, -0.8, -2 + rank * STRIPE],
    size: [1.6, 1.6, STRIPE],
    colors: [rank % 2 === 0 ? CREAM : CANDY],
  })),
  ...lit([
    { at: [0, -2, 13.4], size: [4, 4, 4], colors: [SYRUP] },
    { at: [0, -1.4, 13.4], size: [2.8, 2.8, 5.6], colors: [SYRUP] },
    { at: [-0.8, 1.2, 14.4], size: [1.3, 1.1, 1.3], colors: [CREAM] },
  ]),
  { at: [0.8, -1.8, 10], size: [1.4, 2.4, 2.6], colors: [DARK_SYRUP] },
];

const IRON = 0x56636e;
const DARK_IRON = 0x3a444e;
const RIM = 0x76848f;
/** Of what is in the cauldron. */
export const SURFACE = 10;
const BELLY = 14;

/** The death of « La mort en bouteille »: a small skull, on the front of the cauldron. */
const SKULL: PropModel = [
  { at: [0, 5.5, 7.1], size: [5.4, 3.4, 0.6], colors: [CREAM] },
  { at: [0, 4.1, 7.1], size: [3.4, 1.5, 0.6], colors: [CREAM] },
  { at: [-1.3, 6.2, 7.3], size: [1.4, 1.4, 0.5], colors: [DARK_IRON] },
  { at: [1.3, 6.2, 7.3], size: [1.4, 1.4, 0.5], colors: [DARK_IRON] },
];

export const CAULDRON: PropModel = [
  { at: [0, 1.4, 0], size: [BELLY - 2, 1.6, BELLY - 2], colors: [DARK_IRON] },
  { at: [0, 2.4, 0], size: [BELLY, 6, BELLY], colors: [IRON] },
  { at: [0, 8.2, 0], size: [BELLY - 1.6, 1.2, BELLY - 1.6], colors: [IRON] },
  ...[-1, 1].flatMap((side): PropBox[] => [
    { at: [side * 6.7, 9.2, 0], size: [1.8, 2, 15.2], colors: [RIM] },
    { at: [0, 9.2, side * 6.7], size: [11.6, 2, 1.8], colors: [RIM] },
    { at: [side * 8, 5.6, 0], size: [1.6, 1.4, 4.6], colors: [COLORS.gold] },
    { at: [side * 4.4, 0, 4.4], size: [2.4, 2.6, 2.4], colors: [DARK_IRON] },
    { at: [side * 4.4, 0, -4.4], size: [2.4, 2.6, 2.4], colors: [DARK_IRON] },
  ]),
  ...SKULL,
];

export const GREEN = 0x7ee04a;
export const VIOLET = 0xa95cff;
export const RED = 0xff3b46;

/** Moves with the cauldron: it turns green, violet, then red. */
export const BREW: PropModel = lit([
  {
    at: [0, SURFACE - 1.4, 0],
    size: [11.8, 1.4, 11.8],
    colors: [GREEN, VIOLET, RED],
  },
]);

/** With its cork, and a light on its glass. */
export function bottle(color: number): PropModel {
  return [
    { at: [0, 0, 0], size: [6, 5, 6], colors: [color], isLit: true },
    { at: [0, 5, 0], size: [4, 1, 4], colors: [color], isLit: true },
    { at: [0, 6, 0], size: [2.4, 2, 2.4], colors: [0xe6f4fa] },
    { at: [0, 7.8, 0], size: [3, 1.6, 3], colors: [COLORS.wood] },
    { at: [-1.7, 1.4, 3], size: [1.1, 2.7, 0.4], colors: [0xffffff] },
  ];
}

const COAT = 0x3b3648;
const LIGHTER_COAT = 0x5d5670;
const PINK = 0xff8fab;
const EYE = 0xa6f04f;
const LIDS = 0xb8afcc;

/** Sitting up in the cauldron, its paws on the rim. Its eyes close on the second colour. */
export const BLACK_CAT: PropModel = [
  { at: [0, 0, -0.5], size: [7, 7, 6], colors: [COAT] },
  { at: [0, 6, 0.6], size: [9.4, 7, 7], colors: [COAT] },
  { at: [0, 6.6, 4.2], size: [4, 2, 0.8], colors: [LIGHTER_COAT] },
  { at: [0, 8.4, 4.4], size: [1.3, 0.9, 0.8], colors: [PINK] },
  ...[-1, 1].flatMap((side): PropBox[] => [
    { at: [side * 3.2, 13, 0.6], size: [2.8, 1.6, 2], colors: [COAT] },
    { at: [side * 3.6, 14.6, 0.6], size: [1.5, 1.4, 1.8], colors: [COAT] },
    { at: [side * 3.2, 13, 1.5], size: [1.4, 1.4, 0.5], colors: [PINK] },
    {
      at: [side * 2.7, 9.2, 4.1],
      size: [2.5, 2.6, 0.5],
      colors: [EYE, COAT],
      isLit: true,
    },
    {
      at: [side * 2.7, 10, 4.2],
      size: [2.5, 0.7, 0.5],
      colors: [EYE, LIDS],
      isLit: true,
    },
    { at: [side * 2.4, 9.3, 4.3], size: [0.9, 2.4, 0.5], colors: [COAT] },
    { at: [side * 3, 3.6, 5], size: [2.4, 1.9, 4.4], colors: [LIGHTER_COAT] },
  ]),
  // A drop of the syrup that it comes out of
  { at: [0, 12.9, 1], size: [2.4, 0.8, 3], colors: [SYRUP], isLit: true },
];
/** Where the cat holds its diamond, from its paws. */
export const MOUTH = { up: 4, front: 5.2 };

/** The price of three potions. */
export const DIAMOND: PropModel = lit([
  { at: [0, 0, 0], size: [2, 1, 1.6], colors: [0x35b9c9] },
  { at: [0, 1, 0], size: [4.2, 1.5, 1.8], colors: [COLORS.diamond] },
  { at: [0, 2.5, 0], size: [3, 0.8, 1.7], colors: [0xc9fffb] },
]);

/** Turns around its root. */
export const CAT_TAIL: PropModel = [
  { at: [0, 0, 0], size: [1.8, 8, 1.8], colors: [COAT] },
  { at: [1, 7.4, 0], size: [3, 1.8, 1.7], colors: [COAT] },
  { at: [2.2, 8.4, 0], size: [1.8, 2.6, 1.8], colors: [LIGHTER_COAT] },
];
