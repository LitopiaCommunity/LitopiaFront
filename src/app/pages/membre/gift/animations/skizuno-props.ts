import type { ParticleKind } from '../../../../characters/animation/particles';
import type { PropModel } from '../../../../characters/animation/prop-model';
import { COLORS, lit } from '../../../../characters/animation/toolbox/models';

const PLANK = 0xc79a5b;
const PALE_PLANK = 0xdcb476;
const GRENADINE = 0xf0304a;
const EMPTY_GLASS = 0xcfe3ea;
const GREY_SKIN = 0x9ba3a3;
const DARK_HAIR = 0x2b3030;

/** Twice as long as a guest: the two of them only just fit in. */
export const BOAT: PropModel = [
  { at: [0, 0.4, 0], size: [27, 1.2, 10], colors: [COLORS.darkWood] },
  { at: [0, 0.6, 5.4], size: [28, 5, 1.4], colors: [PLANK] },
  { at: [0, 0.6, -5.4], size: [28, 5, 1.4], colors: [PLANK] },
  { at: [-14.4, 0.8, 0], size: [1.6, 6.4, 11], colors: [PALE_PLANK] },
  { at: [14.4, 0.8, 0], size: [1.6, 6.4, 11], colors: [PALE_PLANK] },
  { at: [0, 5.5, 5.4], size: [28.4, 0.9, 1.9], colors: [PALE_PLANK] },
  { at: [0, 5.5, -5.4], size: [28.4, 0.9, 1.9], colors: [PALE_PLANK] },
  { at: [0, 2.6, -1.5], size: [27, 1, 4.5], colors: [COLORS.wood] },
];

/** Its blade is in the water. */
export const OAR: PropModel = [
  { at: [0, -7, 0], size: [1.2, 13, 1.2], colors: [COLORS.wood] },
  { at: [0, -9, 0], size: [3.4, 4.6, 0.9], colors: [PALE_PLANK] },
];

export const WATER: PropModel = [
  { at: [0, 0, 0], size: [35, 0.7, 17], colors: [COLORS.water] },
  { at: [0, 0.1, 0], size: [31, 0.9, 19], colors: [COLORS.water] },
  { at: [-12, 0.9, 7.8], size: [7, 0.4, 0.9], colors: [0xbfe6ff] },
  { at: [9, 0.9, 8.4], size: [9, 0.4, 0.9], colors: [0xbfe6ff] },
];

/** Sat down, without his arms nor his head. The bow tie is for the occasion. */
export function guestBody(bowTie: number): PropModel {
  return [
    { at: [0, 0, 0], size: [7, 8.6, 4.4], colors: [0x4d4038] },
    { at: [0, 0, 0.1], size: [3, 8.4, 4.8], colors: [0x6e7f86] },
    { at: [0, 0, 2.8], size: [6.6, 2.4, 5], colors: [0x35404a] },
    { at: [-1.5, 6.4, 2.7], size: [2, 2, 1], colors: [bowTie] },
    { at: [1.5, 6.4, 2.7], size: [2, 2, 1], colors: [bowTie] },
    { at: [0, 6.8, 2.8], size: [1.1, 1.2, 1.2], colors: [COLORS.paper] },
  ];
}

/** Around the neck. A single eyebrow, and he never smiles. */
export const GUEST_HEAD: PropModel = [
  { at: [0, 0, 0], size: [7.4, 9, 7.4], colors: [GREY_SKIN] },
  { at: [0, 5.4, 3.7], size: [6.4, 1.3, 0.8], colors: [DARK_HAIR] },
  { at: [-2, 3.9, 3.6], size: [2.2, 1.5, 0.5], colors: [COLORS.paper] },
  { at: [2, 3.9, 3.6], size: [2.2, 1.5, 0.5], colors: [COLORS.paper] },
  { at: [-1.5, 3.9, 3.7], size: [1, 1.5, 0.6], colors: [0x256b4a] },
  { at: [1.5, 3.9, 3.7], size: [1, 1.5, 0.6], colors: [0x256b4a] },
  { at: [0, 1.1, 4.4], size: [1.9, 4, 1.9], colors: [0x858d8e] },
];

/** From the shoulder to the hand. */
export const GUEST_ARM_LENGTH = 7.4;
export const GUEST_ARM: PropModel = [
  { at: [0, -5.4, 0], size: [2.6, 6, 2.6], colors: [0x4d4038] },
  {
    at: [0, -GUEST_ARM_LENGTH, 0],
    size: [2.4, 2.2, 2.4],
    colors: [GREY_SKIN],
  },
];

/** Grenadine, with a straw. Its second shade: most of it is drunk. */
export const GLASS: PropModel = [
  { at: [0, -0.6, 0], size: [3.6, 0.9, 3.6], colors: [COLORS.paper] },
  { at: [0, 0.3, 0], size: [3.4, 1.3, 3.4], colors: [GRENADINE], isLit: true },
  {
    at: [0, 1.6, 0],
    size: [3.4, 2.7, 3.4],
    colors: [GRENADINE, EMPTY_GLASS],
    isLit: true,
  },
  { at: [0, 4.3, 0], size: [3.7, 0.8, 3.7], colors: [COLORS.paper] },
  { at: [0.7, 4.6, 0], size: [0.8, 3.6, 0.8], colors: [COLORS.gold] },
];

export const TRAY: PropModel = [
  { at: [0, 0, 0], size: [14, 0.8, 8], colors: [COLORS.gold] },
  { at: [0, 0.5, 0], size: [12.6, 0.5, 6.6], colors: [0xffe08a] },
];

export const EXCLAMATION: PropModel = lit([
  { at: [0, 0, 0], size: [3.4, 3.2, 3.4], colors: [0xff3b30] },
  { at: [0, 6, 0], size: [3.4, 4, 3.4], colors: [0xff3b30] },
  { at: [0, 9.6, 0], size: [5, 5, 4.2], colors: [0xff3b30] },
]);

export const GRENADINE_DROPS: ParticleKind = {
  shapes: ['drop'],
  colors: [GRENADINE, 0xff6f80],
  size: [3.5, 5],
  life: [0.4, 0.65],
  speed: [34, 56],
  spread: 1.1,
  gravity: 130,
};
