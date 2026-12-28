import type { CharacterAnimation } from '../../../../characters/animation/story';
import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { DrawnPose } from '../../../../characters/animation/pose';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { MALLET, SOUNDING_BLOCK } from './judge-props';

/** From the side: the blow is easier to see. */
const TURN = -0.95;
/** Room for the block, on the edge of the pedestal. */
const ASIDE = 3;
const RAISED: DrawnPose = {
  turn: TURN,
  x: ASIDE,
  rightArm: [-2.75, -0.15],
  leftArm: [-0.2, 0.6],
  bend: -0.22,
  head: [-0.1, 0, 0],
};
const STRUCK: DrawnPose = {
  turn: TURN,
  x: ASIDE,
  rightArm: [-0.3, 0.1],
  leftArm: [0.5, 0.5],
  leftLeg: [0.3, 0.1],
  rightLeg: [-0.3, -0.1],
  bend: 0.45,
  head: [0.1, 0, 0],
};
/** He has called for silence: he listens, a hand on his hip, frowning at one side of the court. */
const GLARING_LEFT: DrawnPose = {
  turn: -0.35,
  x: ASIDE,
  rightArm: [-0.5, -0.3],
  leftArm: [0.3, 0.7],
  rightLeg: [-0.05, -0.14],
  leftLeg: [0.05, 0.14],
  bend: 0.02,
  lean: 0.06,
  head: [0.06, -0.5, 0.1],
};
/** Then at the other one. */
const GLARING_RIGHT: DrawnPose = {
  ...GLARING_LEFT,
  turn: 0.2,
  bend: 0.08,
  lean: -0.06,
  head: [0.06, 0.6, -0.1],
};
/** He loses patience: the mallet beats time. */
const TAPPING: DrawnPose = {
  ...GLARING_RIGHT,
  rightArm: [-1.1, -0.3],
  bend: 0.02,
};
/** To the visitor: they did not hear him? Very well. */
const FED_UP: DrawnPose = {
  ...GLARING_LEFT,
  turn: -0.2,
  rightArm: [-0.2, -0.15],
  leftArm: [0.1, 0.2],
  bend: 0.05,
  lean: 0,
  head: [0.16, 0.15, 0.3],
};
const GATHERED: DrawnPose = {
  turn: TURN,
  x: ASIDE,
  rightArm: [-1.6, 0],
  leftArm: [-1.6, 0],
  rightLeg: [-0.7, -0.35],
  leftLeg: [-0.7, 0.35],
  bend: 0.4,
  head: [-0.1, 0, 0],
};
const BOTH_HANDS: DrawnPose = {
  turn: TURN,
  x: ASIDE,
  rightArm: [-2.95, 0.05],
  leftArm: [-2.95, -0.2],
  rightLeg: [0.45, -0.1],
  leftLeg: [0.7, 0.1],
  bend: -0.35,
  head: [-0.25, 0, 0],
};
const SMASHED: DrawnPose = {
  ...STRUCK,
  leftArm: [-0.4, -0.3],
  rightLeg: [-0.5, -0.4],
  leftLeg: [-0.1, 0.4],
  bend: 0.62,
};
/** Still bent over his mallet, only his head comes back up: is it quiet, now? */
const PEEKING: DrawnPose = {
  ...SMASHED,
  turn: -0.8,
  bend: 0.48,
  head: [-0.3, 0.1, 0],
};
/** And on the visitor's side? */
const PEEKING_AGAIN: DrawnPose = {
  ...PEEKING,
  bend: 0.42,
  head: [-0.32, 0.85, -0.1],
};
const PROUD: DrawnPose = {
  turn: 0.2,
  rightArm: [-2.35, -0.1],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  head: [-0.28, 0.1, 0],
  bend: -0.1,
};
const PROUD_LEFT: DrawnPose = {
  ...PROUD,
  turn: -0.1,
  head: [-0.22, -0.5, 0],
};
const PROUD_RIGHT: DrawnPose = { ...PROUD, turn: 0.4, head: [-0.22, 0.5, 0] };
/** The court is in session. */
const NODDING: DrawnPose = {
  ...PROUD,
  rightArm: [-2.05, -0.1],
  head: [0.25, -0.1, 0],
  bend: 0.14,
};

/** He knocks twice, for silence, then once more, for good. */
export const KNOCKS = [0.36, 0.86, 3.05] as const;
const SECONDS = 5.75;
const BLOCK = { x: -10.5, z: 0.5 };

const TIMING: StoryTiming = {
  beats: [
    { name: 'raises-the-mallet', until: 0.26, lasts: 0.24, hold: 0.16 },
    { name: 'first-knock', until: 0.53 },
    { name: 'second-knock', until: 0.94, hold: 0.22 },
    { name: 'glares-left', until: 1.3, lasts: 0.4, hold: 0.34 },
    { name: 'glares-right', until: 1.65, lasts: 0.42, hold: 0.25 },
    { name: 'loses-patience', until: 2.15, lasts: 0.56 },
    { name: 'very-well', until: 2.45, lasts: 0.34, hold: 0.46 },
    { name: 'gathers', until: 2.7, lasts: 0.28, hold: 0.12 },
    { name: 'leaps-and-smashes', until: 3.41, hold: 0.26 },
    { name: 'peeks', until: 3.68, lasts: 0.2, hold: 0.28 },
    { name: 'peeks-again', until: 3.86, hold: 0.3 },
    { name: 'order-reigns', until: 4.14, hold: 0.5 },
    { name: 'not-a-word-left', until: 4.48, lasts: 0.36, hold: 0.2 },
    { name: 'not-a-word-right', until: 4.88, lasts: 0.44, hold: 0.1 },
    { name: 'nods', until: 5.14, hold: 0.15 },
  ],
};

/** The mallet falls, and all his body bounces. */
function knock(at: number): Keyframe[] {
  return [
    { at: at - 0.1, pose: RAISED },
    { at, pose: STRUCK, ease: 'drop' },
    { at: at + 0.08, pose: STRUCK },
  ];
}

/** He signs « Juge de Litopia » on 22 December 2020, and opens its first trial: fiche c193. */
export const JUDGE: CharacterAnimation = {
  caption: '« Juge de Litopia » : le premier procès, 2020',
  seconds: SECONDS,
  timing: TIMING,
  frames: [
    { at: 0, pose: {} },
    ...knock(KNOCKS[0]),
    {
      at: 0.53,
      pose: { ...STRUCK, rightArm: [-0.6, 0.1], bend: 0.35, y: 1.5 },
    },
    ...knock(KNOCKS[1]),
    { at: 1.3, pose: GLARING_LEFT },
    { at: 1.65, pose: GLARING_RIGHT },
    { at: 1.8, pose: TAPPING },
    { at: 1.9, pose: GLARING_RIGHT, ease: 'drop' },
    { at: 2.05, pose: TAPPING },
    { at: 2.15, pose: GLARING_RIGHT, ease: 'drop' },
    { at: 2.45, pose: FED_UP },
    { at: 2.7, pose: GATHERED },
    { at: 2.88, pose: { ...BOTH_HANDS, y: 8.2 }, ease: 'snap' },
    { at: 2.93, pose: { ...BOTH_HANDS, y: 8.5 } },
    { at: KNOCKS[2], pose: SMASHED, ease: 'drop' },
    { at: 3.09, pose: SMASHED },
    { at: 3.19, pose: { ...SMASHED, bend: 0.5, y: 3 } },
    { at: 3.3, pose: SMASHED, ease: 'drop' },
    { at: 3.41, pose: { ...SMASHED, bend: 0.58 } },
    { at: 3.68, pose: PEEKING },
    { at: 3.86, pose: PEEKING_AGAIN },
    { at: 4.14, pose: PROUD, ease: 'snap' },
    { at: 4.48, pose: PROUD_LEFT },
    { at: 4.88, pose: PROUD_RIGHT },
    { at: 5.04, pose: PROUD },
    { at: 5.14, pose: NODDING },
    { at: 5.31, pose: PROUD },
    { at: SECONDS, pose: {} },
  ],
  props: [
    {
      model: MALLET,
      on: 'right-hand',
      placeAt: (seconds) => ({
        x: 0,
        y: 0,
        z: 0,
        size: progress(seconds, 0, 0.18, 'snap') - progress(seconds, 5.35, 5.6),
      }),
    },
    {
      model: SOUNDING_BLOCK,
      placeAt: (seconds) => {
        const last = Math.max(-1, ...KNOCKS.filter((at) => at <= seconds));
        return {
          ...BLOCK,
          y: -Math.max(0, 0.12 - (seconds - last)) * 14,
          turn: TURN,
          size:
            progress(seconds, 0, 0.2, 'snap') - progress(seconds, 5.35, 5.6),
        };
      },
    },
  ],
  bursts: KNOCKS.map((at, rank) => ({
    at,
    kind: 'gold' as const,
    count: rank === 2 ? 46 : 16,
    from: [BLOCK.x, 5, BLOCK.z + 3] as const,
    width: 8,
  })),
  shocks: [KNOCKS[2]],
};
