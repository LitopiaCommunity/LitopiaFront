import { CharacterAnimation } from '../../../../characters/animation/story';
import {
  alternate,
  progress,
} from '../../../../characters/animation/keyframes';
import { DrawnPose, mix } from '../../../../characters/animation/pose';
import { CRYSTAL_BALL, ORACLE_PIG } from './fortune-telling-props';

const HANDS_HIGH: DrawnPose = {
  turn: -0.2,
  rightArm: [-1.75, -0.1],
  leftArm: [-1.05, 0.35],
  head: [0.15, -0.25, 0.1],
  bend: 0.22,
};
const HANDS_LOW: DrawnPose = {
  ...HANDS_HIGH,
  turn: 0,
  rightArm: [-1.05, -0.35],
  leftArm: [-1.75, 0.1],
  head: [0.15, 0.25, -0.1],
};
const PEERING: DrawnPose = {
  rightArm: [-1.3, -0.5],
  leftArm: [-1.3, 0.5],
  bend: 0.4,
  head: [-0.1, 0, 0],
  z: -3,
};
const STUNNED: DrawnPose = {
  rightArm: [-0.9, -1.9],
  leftArm: [-0.9, 1.9],
  rightLeg: [-0.35, -0.25],
  leftLeg: [0.1, 0.25],
  bend: -0.35,
  head: [-0.3, 0, 0],
  z: -5,
};
/** From three quarters: an arm that points straight at the visitor cannot be seen. */
const POINTING: DrawnPose = {
  turn: -0.7,
  rightArm: [-1.6, -0.35],
  leftArm: [-0.95, 0.6],
  rightLeg: [-0.3, -0.1],
  leftLeg: [0.25, 0.1],
  bend: 0.1,
  head: [0.05, 0.6, 0.1],
};
/** On his left hand, while he points with the other one. */
const HELD_BALL = { x: 5.5, y: 17, z: 13 };

const VISION = 1.75;

/** The fortune teller's cart opens on 24 July 2023, with its crystal ball and its oracle pig: fiche c303. */
export const FORTUNE_TELLING: CharacterAnimation = {
  caption: 'La chariotte de voyance, 2023',
  seconds: 3.7,
  frames: [
    { at: 0, pose: {} },
    ...alternate([HANDS_HIGH, HANDS_LOW], { from: 0.16, step: 0.2, count: 6 }),
    { at: 1.4, pose: PEERING },
    {
      at: VISION - 0.05,
      pose: { ...PEERING, bend: 0.58, head: [0.2, 0, 0.1] },
    },
    { at: 1.92, pose: { ...STUNNED, y: 7 } },
    { at: 2.1, pose: STUNNED, ease: 'drop' },
    { at: 2.4, pose: { ...STUNNED, head: [-0.3, 0, 0.12] } },
    { at: 2.58, pose: POINTING, ease: 'snap' },
    { at: 2.8, pose: { ...POINTING, rightArm: [-1.2, -0.3] } },
    { at: 2.95, pose: POINTING },
    { at: 3.1, pose: { ...POINTING, rightArm: [-1.2, -0.3] } },
    { at: 3.25, pose: POINTING },
    { at: 3.7, pose: POINTING },
  ],
  props: [
    {
      model: CRYSTAL_BALL,
      placeAt: (seconds) => {
        const aside = progress(seconds, 2.35, 2.6);
        const glow = Math.max(0, 1 - Math.abs(seconds - VISION - 0.08) / 0.2);
        return {
          x: mix(0, HELD_BALL.x, aside),
          y: mix(16 + Math.sin(seconds * 4) * 0.8, HELD_BALL.y, aside),
          z: mix(12, HELD_BALL.z, aside),
          turn: seconds * 2.6,
          size:
            (0.85 - 0.2 * aside) *
              (progress(seconds, 0, 0.22, 'snap') -
                progress(seconds, 3.35, 3.6)) +
            0.35 * glow,
          shade:
            progress(seconds, 0.3, VISION) *
            (0.8 + 0.2 * Math.sin(seconds * 22)),
        };
      },
    },
    // It comes out of the vision, and hops at each word of the prediction
    {
      model: ORACLE_PIG,
      placeAt: (seconds) =>
        seconds < VISION
          ? null
          : {
              x: 13,
              y:
                Math.abs(Math.sin((seconds - VISION) * 8)) *
                (seconds < 3.3 ? 2.5 : 0),
              z: 0,
              turn: -0.35,
              size:
                progress(seconds, VISION, VISION + 0.25, 'snap') -
                progress(seconds, 3.35, 3.6),
            },
    },
  ],
  bursts: [
    {
      at: 0.2,
      until: 1.7,
      kind: 'rune',
      count: 30,
      from: [0, 20, 12],
      width: 22,
    },
    { at: VISION, kind: 'flash', count: 32, from: [0, 21, 14], width: 6 },
    {
      at: 2,
      until: 3.2,
      kind: 'rune',
      count: 14,
      from: [13, 12, -4],
      width: 16,
    },
  ],
  shocks: [VISION],
};
