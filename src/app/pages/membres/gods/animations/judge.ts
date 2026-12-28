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
/** Was that a whisper? He leans towards it, a hand behind his ear. */
const LISTENING: DrawnPose = {
  ...GLARING_LEFT,
  leftArm: [-2.6, 0.1],
  bend: 0.22,
  lean: 0.12,
  head: [0.02, -0.55, 0.28],
};
/** What did he say? */
const LISTENING_CLOSER: DrawnPose = {
  ...LISTENING,
  bend: 0.42,
  lean: 0.22,
  head: [-0.06, -0.72, 0.36],
};
/** He turns to the other side: a foot leaves the ground, it does not slide. */
const TURNING: DrawnPose = {
  ...GLARING_LEFT,
  turn: -0.08,
  leftLeg: [-0.4, 0.14],
  lean: 0.03,
  head: [0.02, 0.2, 0],
};
/** Then at the other one. */
const GLARING_RIGHT: DrawnPose = {
  ...GLARING_LEFT,
  turn: 0.2,
  bend: 0.08,
  lean: -0.06,
  head: [0.06, 0.6, -0.1],
};
/** He loses patience: his mallet taps on the block beside him, and his eyes stay on those who talk. */
const TAPPED: DrawnPose = {
  ...GLARING_RIGHT,
  turn: -0.3,
  rightArm: [0.28, -0.4],
  bend: 0.1,
  lean: 0.06,
  head: [0.2, 0.9, -0.1],
};
const TAPPING: DrawnPose = {
  ...TAPPED,
  rightArm: [-0.4, -0.42],
  bend: 0.02,
  lean: 0.03,
  head: [-0.02, 0.9, -0.02],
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
/** He takes his stance with a small hop. */
const STANCE: DrawnPose = {
  ...GATHERED,
  turn: -0.6,
  rightArm: [-0.8, -0.1],
  leftArm: [-0.6, 0.1],
  rightLeg: [-0.3, -0.2],
  leftLeg: [-0.3, 0.2],
  bend: 0.1,
  y: 1.6,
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
  lean: 0.05,
  head: [-0.22, -0.5, 0],
};
const PROUD_RIGHT: DrawnPose = {
  ...PROUD,
  turn: 0.4,
  lean: -0.05,
  head: [-0.22, 0.5, 0],
};
/** The court is in session. */
const NODDING: DrawnPose = {
  ...PROUD,
  rightArm: [-2.05, -0.1],
  head: [0.25, -0.1, 0],
  bend: 0.14,
};

/** He knocks twice, for silence, then once more, for good. */
export const KNOCKS = [0.36, 0.86, 3.73] as const;
/** In between, three small taps, faster and faster. */
export const TAPS = [2.37, 2.62, 2.83] as const;
const SECONDS = 6.43;
const BLOCK = { x: -10.5, z: 0.5 };

const TIMING: StoryTiming = {
  beats: [
    { name: 'raises-the-mallet', until: 0.26, lasts: 0.24, hold: 0.16 },
    { name: 'first-knock', until: 0.53 },
    { name: 'second-knock', until: 0.94, hold: 0.22 },
    { name: 'glares-left', until: 1.3, lasts: 0.4, hold: 0.22 },
    { name: 'listens', until: 1.5, lasts: 0.36, hold: 0.12 },
    { name: 'strains-his-ear', until: 1.7, lasts: 0.28, hold: 0.34 },
    { name: 'glares-right', until: 2.08, lasts: 0.44, hold: 0.3 },
    { name: 'loses-patience', until: 2.83, lasts: 0.84 },
    { name: 'very-well', until: 3.13, lasts: 0.34, hold: 0.5 },
    { name: 'gathers', until: 3.38, lasts: 0.28, hold: 0.12 },
    { name: 'leaps-and-smashes', until: 4.09, hold: 0.3 },
    { name: 'peeks', until: 4.36, lasts: 0.24, hold: 0.32 },
    { name: 'peeks-again', until: 4.54, lasts: 0.22, hold: 0.38 },
    { name: 'order-reigns', until: 4.82, hold: 0.35 },
    { name: 'not-a-word-left', until: 5.16, lasts: 0.36, hold: 0.1 },
    { name: 'not-a-word-right', until: 5.56, lasts: 0.36, hold: 0.12 },
    { name: 'nods', until: 5.82, hold: 0.15 },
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

/** The block gives way under a blow, then comes back: in seconds left. */
function dip(seconds: number, blows: readonly number[]): number {
  const last = Math.max(-1, ...blows.filter((at) => at <= seconds));
  return Math.max(0, 0.12 - (seconds - last));
}

/** He signs « Juge de Litopia » on 22 December 2020, and opens its first trial: fiche c193. */
export const JUDGE: CharacterAnimation = {
  caption: '« Juge de Litopia » : le premier procès, 2020',
  seconds: SECONDS,
  timing: TIMING,
  frames: [
    { at: 0, pose: {} },
    // A step aside
    {
      at: 0.13,
      pose: {
        turn: TURN / 2,
        x: ASIDE / 2,
        y: 1,
        leftLeg: [-0.35, 0.1],
        rightArm: [-1.2, -0.15],
        leftArm: [-0.1, 0.3],
        bend: 0.06,
      },
    },
    ...knock(KNOCKS[0]),
    {
      at: 0.53,
      pose: { ...STRUCK, rightArm: [-0.6, 0.1], bend: 0.35, y: 1.5 },
    },
    ...knock(KNOCKS[1]),
    { at: 1.3, pose: GLARING_LEFT },
    { at: 1.5, pose: LISTENING },
    { at: 1.7, pose: LISTENING_CLOSER },
    { at: 1.88, pose: TURNING },
    { at: 2.08, pose: GLARING_RIGHT },
    { at: 2.27, pose: TAPPING },
    { at: TAPS[0], pose: TAPPED, ease: 'drop' },
    { at: 2.53, pose: TAPPING },
    { at: TAPS[1], pose: TAPPED, ease: 'drop' },
    { at: 2.75, pose: TAPPING },
    { at: TAPS[2], pose: TAPPED, ease: 'drop' },
    { at: 3.13, pose: FED_UP },
    { at: 3.26, pose: STANCE },
    { at: 3.38, pose: GATHERED },
    { at: 3.56, pose: { ...BOTH_HANDS, y: 8.2 }, ease: 'snap' },
    { at: 3.61, pose: { ...BOTH_HANDS, y: 7.9, bend: -0.3 } },
    { at: KNOCKS[2], pose: SMASHED, ease: 'drop' },
    { at: 3.77, pose: SMASHED },
    { at: 3.87, pose: { ...SMASHED, bend: 0.5, y: 3 } },
    { at: 3.98, pose: SMASHED, ease: 'drop' },
    { at: 4.09, pose: { ...SMASHED, bend: 0.58 } },
    { at: 4.36, pose: PEEKING },
    { at: 4.54, pose: PEEKING_AGAIN },
    // He springs up, back to the middle
    { at: 4.7, pose: { ...PROUD, x: 0.8, y: 2.6 }, ease: 'snap' },
    { at: 4.82, pose: PROUD, ease: 'drop' },
    { at: 5.16, pose: PROUD_LEFT },
    { at: 5.56, pose: PROUD_RIGHT },
    { at: 5.72, pose: PROUD },
    { at: 5.82, pose: NODDING },
    { at: 5.99, pose: PROUD },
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
        size:
          progress(seconds, 0, 0.18, 'snap') - progress(seconds, 6.03, 6.28),
      }),
    },
    {
      model: SOUNDING_BLOCK,
      placeAt: (seconds) => ({
        ...BLOCK,
        y: -dip(seconds, KNOCKS) * 14 - dip(seconds, TAPS) * 5,
        turn: TURN,
        size: progress(seconds, 0, 0.2, 'snap') - progress(seconds, 6.03, 6.28),
      }),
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
