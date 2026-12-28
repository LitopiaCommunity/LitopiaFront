import {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

export const MACHINE: PropModel = [
  { at: [0, 0, 0], size: [10, 14, 8], colors: [0x4b5563, 0xe2452c] },
  { at: [0, 0, 0], size: [11, 1, 9], colors: [0x2b313b] },
  { at: [0, 13.5, 0], size: [11, 1, 9], colors: [0x2b313b, 0x8f2418] },
  ...[2, 5.5, 9].flatMap((y): PropBox[] => [
    { at: [0, y, 3.8], size: [8, 2.5, 1], colors: [0x20252d] },
    {
      at: [-2.5, y + 0.75, 4.2],
      size: [1, 1, 1],
      colors: [0x5dff6e, 0xffe14d],
      isLit: true,
    },
    {
      at: [-0.5, y + 0.75, 4.2],
      size: [1, 1, 1],
      colors: [0x5dff6e, 0xff3b2f],
      isLit: true,
    },
    {
      at: [2.5, y + 0.75, 4.2],
      size: [1, 1, 1],
      colors: [0x4fc3ff, 0xff3b2f],
      isLit: true,
    },
  ]),
];

export const ICE: PropModel = [
  { at: [0, 0, 0], size: [7, 6, 7], colors: [0x8fd4fb] },
  { at: [-1, 1, 0.3], size: [2, 4, 7], colors: [0xd9f4ff], isLit: true },
  { at: [0.3, 3.4, 0], size: [7, 1.4, 5], colors: [0xc2ebff] },
];
