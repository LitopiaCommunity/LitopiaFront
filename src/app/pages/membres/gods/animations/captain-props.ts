import {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

const DARK_WOOD = 0x5c3a1e;
const GOLD = 0xffc83d;
const NAVY = 0x22345c;
const PLANE_RED = 0xe5492f;
const PLANE_WHITE = 0xfaf6ea;
const PORTHOLE = 0x7fe3f2;

/** Its ground is the top of the head: it goes down over the hat of the skin. */
export const CAPTAIN_CAP: PropModel = [
  { at: [0, -1.4, 0], size: [9.8, 2.6, 9.8], colors: [NAVY] },
  { at: [0, -0.6, 0], size: [10.1, 0.8, 10.1], colors: [GOLD] },
  { at: [0, -1.6, 5.8], size: [8.4, 0.9, 3.4], colors: [0x14161c] },
  { at: [0, 1.2, 0], size: [12, 2.4, 12], colors: [PLANE_WHITE] },
  { at: [0, 0, 5.6], size: [2.8, 2.8, 1.2], colors: [GOLD], isLit: true },
];

/** Worn around the waist, its nose in front: its ground is the height of his hips. */
export const PLANE: PropModel = [
  { at: [0, -2, 0], size: [11, 6, 12], colors: [PLANE_RED] },
  { at: [0, 0, 0], size: [11.4, 1.4, 12.2], colors: [PLANE_WHITE] },
  { at: [0, -1.5, 7.5], size: [8.6, 5, 4], colors: [PLANE_WHITE] },
  { at: [0, -0.4, 10], size: [2.6, 2.6, 1.6], colors: [GOLD] },
  { at: [0, -1, -8], size: [6.6, 4.4, 5], colors: [PLANE_RED] },
  { at: [0, 0.6, -11], size: [14, 1.2, 3.6], colors: [GOLD] },
  { at: [0, 1.4, -11.2], size: [1.6, 6.6, 3.6], colors: [PLANE_RED] },
  { at: [0, 5.4, -11.4], size: [1.9, 2, 3.4], colors: [GOLD] },
  { at: [0, 1.6, 1], size: [32, 1.4, 6], colors: [GOLD] },
  ...[-13.4, 13.4].map((x): PropBox => ({
    at: [x, 1.5, 1],
    size: [3, 1.7, 6.3],
    colors: [PLANE_RED],
  })),
  ...[-5.6, 5.6].flatMap((x) =>
    [-4, 4.6].map((z): PropBox => ({
      at: [x, 1.7, z],
      size: [0.6, 1.7, 1.7],
      colors: [PORTHOLE],
      isLit: true,
    })),
  ),
];

/** Around its middle. */
export const PROPELLER: PropModel = [
  { at: [0, -7, 0], size: [2, 14, 0.8], colors: [DARK_WOOD] },
  { at: [0, 5.4, 0], size: [2.1, 1.7, 0.9], colors: [GOLD] },
  { at: [0, -7.1, 0], size: [2.1, 1.7, 0.9], colors: [GOLD] },
];
