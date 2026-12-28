import { CharacterAnimation } from '../../../../characters/animation/story';
import { Keyframe, progress } from '../../../../characters/animation/keyframes';
import { DrawnPose, mirrored } from '../../../../characters/animation/pose';
import { DANCE_FLOOR, DANCING_PIGMAN } from './disco-props';

/** The poses of the hidden dance of Litopia Elytra. */
const POINT_UP: DrawnPose = {
  rightArm: [0, -2.5],
  leftArm: [-0.5, 0.45],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.12],
  head: [-0.15, -0.5, 0.12],
  lean: -0.07,
  turn: -0.35,
};
const POINT_DOWN: DrawnPose = {
  rightArm: [-0.75, 0.55],
  leftArm: [0.25, 0.8],
  rightLeg: [-0.35, -0.12],
  leftLeg: [0, 0.35],
  head: [0.3, 0.45, -0.12],
  lean: 0.08,
  turn: 0.3,
  bend: 0.2,
};
const ARM_WAVE: DrawnPose = {
  rightArm: [0, -1.75],
  leftArm: [-1.5, -0.5],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.35],
  head: [0, -0.7, -0.1],
  lean: 0.1,
  turn: -0.35,
};
const KICK: DrawnPose = {
  rightArm: [0, -1.7],
  leftArm: [0, 1.7],
  leftLeg: [-1.05, 0.15],
  head: [0.1, 0.2, -0.15],
  lean: 0.08,
};
const CROUCH: DrawnPose = {
  rightArm: [0.7, -0.3],
  leftArm: [0.7, 0.3],
  rightLeg: [0, -0.75],
  leftLeg: [0, 0.75],
  head: [0.4, 0, 0],
};
/** Like the zombified pigman of his gold farm, that turned on itself. */
const SPUN = 4 * Math.PI;
const FINALE: DrawnPose = {
  rightArm: [0, -2.35],
  leftArm: [0, 0.95],
  rightLeg: [0, -0.42],
  leftLeg: [0, 0.3],
  head: [-0.3, -0.6, 0.1],
  lean: 0.06,
  turn: SPUN,
};

const STEPS = [
  POINT_UP,
  POINT_DOWN,
  POINT_UP,
  POINT_DOWN,
  ARM_WAVE,
  mirrored(ARM_WAVE),
  KICK,
  mirrored(KICK),
];
const BEAT = 0.27;
const SPIN_START = STEPS.length * BEAT + 0.22;
const SPIN_END = SPIN_START + 0.85;

/** On each beat, he strikes the pose, up on his toes, then comes down. */
function danced(pose: DrawnPose, beat: number): Keyframe[] {
  return [
    { at: beat * BEAT + 0.13, pose: { ...pose, y: 1.6 }, ease: 'snap' },
    { at: (beat + 1) * BEAT, pose },
  ];
}

/**
 * On 19 February 2019, he makes a video of a zombified pigman that turns on itself in his gold farm, in a
 * whirl of lights, a sword in its hand: the « disco pigman », fiche c060.
 */
export const DISCO: CharacterAnimation = {
  caption: 'Le « disco pigman » de sa ferme à or, 2019',
  seconds: 4.4,
  frames: [
    { at: 0, pose: {} },
    ...STEPS.flatMap(danced),
    { at: SPIN_START, pose: CROUCH },
    {
      at: SPIN_START + 0.2,
      pose: {
        rightArm: [0, -1.9],
        leftArm: [0, 1.9],
        turn: SPUN * 0.2,
        y: 4,
        head: [-0.2, 0, 0],
      },
      ease: 'linear',
    },
    {
      at: SPIN_END,
      pose: {
        rightArm: [0, -1.7],
        leftArm: [0, 1.7],
        turn: SPUN,
        y: 2,
        head: [-0.2, 0, 0],
      },
      ease: 'linear',
    },
    { at: SPIN_END + 0.14, pose: FINALE, ease: 'snap' },
    { at: 4.4, pose: FINALE },
  ],
  props: [
    {
      model: DANCE_FLOOR,
      placeAt: (seconds) => ({
        x: 0,
        y: 0,
        z: 0,
        size: progress(seconds, 0, 0.2, 'snap') - progress(seconds, 4.05, 4.3),
        shade: Math.floor(seconds / BEAT),
      }),
    },
    // The star of the video: it never stops turning
    {
      model: DANCING_PIGMAN,
      placeAt: (seconds) => ({
        x: 13.5,
        y: 1 + Math.abs(Math.sin((seconds / BEAT) * Math.PI)) * 1.5,
        z: -1,
        turn: seconds * 7,
        size:
          progress(seconds, 0.05, 0.3, 'snap') - progress(seconds, 4.05, 4.3),
      }),
    },
  ],
  bursts: [
    {
      at: 0.1,
      until: 3.2,
      kind: 'note',
      count: 20,
      from: [0, 22, -5],
      width: 30,
    },
    {
      at: SPIN_START + 0.1,
      until: SPIN_END,
      kind: 'glint',
      count: 26,
      from: [0, 6, 6],
      width: 26,
    },
    {
      at: SPIN_END + 0.12,
      kind: 'confetti',
      count: 60,
      from: [0, 14, 2],
      width: 12,
    },
  ],
};
