import {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

const GOLD = 0xffc83d;
const PIG_VIOLET = 0xa25bd6;
const PIG_DARK = 0x7b3fae;
const PIG_LIGHT = 0xd9a2f5;

export const CRYSTAL_BALL: PropModel = [
  {
    at: [0, 1, 0],
    size: [8, 6, 6],
    colors: [0x6b2fb3, 0xe08cff],
    isLit: true,
  },
  {
    at: [0, 1, 0],
    size: [6, 6, 8],
    colors: [0x7a3cc7, 0xeda6ff],
    isLit: true,
  },
  {
    at: [0, 0, 0],
    size: [6, 8, 6],
    colors: [0x8d4fe0, 0xffd9ff],
    isLit: true,
  },
  {
    at: [-1.6, 4.6, 3.3],
    size: [1.6, 1.6, 1],
    colors: [0xf3dcff],
    isLit: true,
  },
  { at: [0, -1.6, 0], size: [5, 1.6, 5], colors: [GOLD] },
];

/** The large violet pig that stands next to the cart; its eyes see the future. */
export const ORACLE_PIG: PropModel = [
  ...[-2, 2].flatMap((x): PropBox[] => [
    { at: [x, 0, 2], size: [2.6, 3, 2.6], colors: [PIG_DARK] },
    { at: [x, 0, -3.5], size: [2.6, 3, 2.6], colors: [PIG_DARK] },
    { at: [x * 1.1, 8.6, 4.6], size: [2.2, 2, 1.2], colors: [PIG_DARK] },
    {
      at: [x, 6.4, 6.2],
      size: [1.6, 1.8, 0.8],
      colors: [0xfff2a8],
      isLit: true,
    },
  ]),
  { at: [0, 2.6, -1], size: [7, 5.6, 9], colors: [PIG_VIOLET] },
  { at: [0, 3.2, 3.2], size: [6.6, 6, 6], colors: [PIG_VIOLET] },
  { at: [0, 4, 6.4], size: [3.4, 2.2, 1.4], colors: [PIG_LIGHT] },
];
