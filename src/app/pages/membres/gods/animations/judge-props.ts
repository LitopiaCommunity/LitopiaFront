import { PropModel } from '../../../../characters/animation/prop-model';

const WOOD = 0x8a5a2f;
const DARK_WOOD = 0x5c3a1e;
const GOLD = 0xffc83d;

/** Held by its handle, that comes out of the fist. */
export const MALLET: PropModel = [
  { at: [0, -1, 3], size: [2, 2, 10], colors: [WOOD] },
  { at: [0, -5, 9], size: [6, 10, 6], colors: [DARK_WOOD] },
  { at: [0, -4, 9], size: [6.6, 1.4, 6.6], colors: [GOLD] },
  { at: [0, 2.6, 9], size: [6.6, 1.4, 6.6], colors: [GOLD] },
];

export const SOUNDING_BLOCK: PropModel = [
  { at: [0, 0, 0], size: [9, 2, 8], colors: [DARK_WOOD] },
  { at: [0, 2, 0], size: [7.5, 2.5, 6.5], colors: [WOOD] },
  { at: [0, 1.6, 0], size: [8, 0.8, 7], colors: [GOLD] },
];
