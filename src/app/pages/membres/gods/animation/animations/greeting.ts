import { GodAnimation } from '../god-animation';
import { alternate } from '../keyframes';
import { DrawnPose } from '../pose';

const WAVING: DrawnPose = {
  rightArm: [0, -2.6],
  leftArm: [0.2, 0.5],
  head: [-0.1, 0, 0.15],
  lean: -0.05,
};
const FINAL: DrawnPose = {
  turn: 2 * Math.PI,
  rightArm: [0, -2.8],
  leftArm: [0.25, 0.75],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.2],
  head: [-0.25, 0, 0],
};

/** For a god whose story is not told here yet: he says hello, jumps, and shows himself from all sides. */
export const GREETING: GodAnimation = {
  caption: 'Un dieu de Litopia vous salue',
  seconds: 2.9,
  frames: [
    { at: 0, pose: {} },
    ...alternate([WAVING, { ...WAVING, rightArm: [0, -2.05], lean: 0.05 }], {
      from: 0.16,
      step: 0.15,
      count: 6,
    }),
    {
      at: 1.1,
      pose: {
        bend: 0.5,
        rightLeg: [-0.7, -0.3],
        leftLeg: [-0.7, 0.3],
        rightArm: [0.8, -0.3],
        leftArm: [0.8, 0.3],
      },
    },
    {
      at: 1.4,
      pose: { turn: Math.PI, y: 9, rightArm: [0, -2.4], leftArm: [0, 2.4] },
    },
    {
      at: 1.72,
      pose: {
        ...FINAL,
        bend: 0.3,
        rightLeg: [-0.4, -0.4],
        leftLeg: [-0.4, 0.4],
      },
      ease: 'drop',
    },
    { at: 1.95, pose: FINAL, ease: 'snap' },
    { at: 2.9, pose: FINAL },
  ],
  bursts: [
    {
      at: 0.2,
      until: 1.1,
      kind: 'glint',
      count: 12,
      from: [0, 10, 4],
      width: 24,
    },
    { at: 1.72, kind: 'gold', count: 34, from: [0, 3, 6], width: 14 },
  ],
};
