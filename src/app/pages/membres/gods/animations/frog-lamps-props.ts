import {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

const FROG_SKIN = 0x6cbf3f;
export const FROG: PropModel = [
  { at: [0, 0.5, 0], size: [8, 4, 7], colors: [FROG_SKIN] },
  { at: [0, 0.8, 0.3], size: [6.4, 2, 7], colors: [0xe9e2a2] },
  { at: [0, 2.8, 3.3], size: [5, 0.5, 0.6], colors: [0x2f5a1d] },
  ...[-2.6, 2.6].flatMap((x): PropBox[] => [
    { at: [x, 4, 1.5], size: [2.6, 2.2, 2.6], colors: [FROG_SKIN] },
    { at: [x, 4.5, 2.7], size: [1.3, 1.3, 0.5], colors: [0x1b1b1b] },
    { at: [x * 1.5, 0, 2], size: [2.4, 1, 4], colors: [0x4f9a2c] },
    { at: [x * 1.6, 0, -2], size: [2.4, 2.4, 3.4], colors: [0x4f9a2c] },
  ]),
];

function lamp(frame: number, light: number, glow: number): PropModel {
  return [
    { at: [0, 0.4, 0], size: [5.2, 5.2, 5.2], colors: [light], isLit: true },
    { at: [0, 0, 0], size: [6, 1, 6], colors: [frame] },
    { at: [0, 5, 0], size: [6, 1, 6], colors: [frame] },
    { at: [0, 1.6, 0], size: [2.4, 2.8, 5.6], colors: [glow], isLit: true },
    { at: [0, 1.6, 0], size: [5.6, 2.8, 2.4], colors: [glow], isLit: true },
  ];
}

export const OCHRE_LAMP: PropModel = lamp(0xb9843c, 0xffd98a, 0xfff3cf);
export const GREEN_LAMP: PropModel = lamp(0x5a9a58, 0xb5f5a4, 0xe9ffe0);
export const VIOLET_LAMP: PropModel = lamp(0x9a63a8, 0xf0b5f2, 0xffe6ff);
