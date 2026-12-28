import { CharacterAnimation } from '../../../../characters/animation/story';
import {
  alternate,
  Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { DrawnPose, mix } from '../../../../characters/animation/pose';
import { KEY } from './april-fool-props';

const SAD: DrawnPose = {
  head: [0.5, 0, 0.1],
  bend: 0.18,
  rightArm: [-0.1, -0.05],
  leftArm: [-0.1, 0.05],
};
const GOODBYE: DrawnPose = {
  ...SAD,
  rightArm: [0, -2.45],
  head: [0.3, 0, 0.15],
};
/** His back is turned: the visitor sees his cape. */
const GONE = 2.75;
const FOOLED = 2.25;
const LAUGHING: DrawnPose = {
  turn: 2 * Math.PI - 0.1,
  x: 2,
  rightArm: [-1.55, 0.1],
  leftArm: [-0.75, -0.55],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  bend: 0.28,
  head: [-0.1, 0, 0.15],
};
const LAUGHING_BACK: DrawnPose = {
  ...LAUGHING,
  bend: -0.28,
  head: [-0.4, 0, -0.12],
  y: 1,
};

const WALK_START = 1.15;
const KEY_DROPPED = 0.9;
/** From its bits to its ring. */
const KEY_HEIGHT = 12;
const STEP = 0.16;
const STEPS = 5;

function step(_: unknown, rank: number): Keyframe {
  const side = rank % 2 === 0 ? 1 : -1;
  return {
    at: WALK_START + (rank + 1) * STEP,
    pose: {
      turn: GONE,
      x: mix(0, 11, (rank + 1) / STEPS),
      y: 0.8,
      size: mix(1, 0.86, (rank + 1) / STEPS),
      rightLeg: [0.65 * side, 0],
      leftLeg: [-0.65 * side, 0],
      rightArm: [-0.55 * side, -0.05],
      leftArm: [0.55 * side, 0.05],
      head: [0.4, 0, 0],
      bend: 0.12,
    },
  };
}

/**
 * On 1 April 2021, he says that he leaves the server and gives his keys back; everyone says goodbye to him,
 * and it was a joke: fiche c215.
 */
export const APRIL_FOOL: CharacterAnimation = {
  caption: 'Le faux départ du 1ᵉʳ avril 2021',
  seconds: 3.9,
  zoom: 1,
  frames: [
    { at: 0, pose: {} },
    { at: 0.2, pose: SAD },
    ...alternate([GOODBYE, { ...GOODBYE, rightArm: [0, -2.0] }], {
      from: 0.36,
      step: 0.13,
      count: 5,
    }),
    { at: WALK_START, pose: { ...SAD, turn: GONE } },
    ...Array.from({ length: STEPS }, step),
    { at: 2.08, pose: { turn: GONE, x: 11, size: 0.86, head: [0.4, 0, 0] } },
    {
      at: 2.2,
      pose: { turn: GONE, x: 11, size: 0.86, head: [-0.1, 0, 0], bend: -0.05 },
    },
    {
      at: FOOLED + 0.17,
      pose: {
        turn: 2 * Math.PI - 0.1,
        x: 4,
        y: 6,
        size: 1.08,
        rightArm: [0, -2.5],
        leftArm: [0, 2.5],
        rightLeg: [0, -0.6],
        leftLeg: [0, 0.6],
        head: [-0.3, 0, 0],
      },
    },
    { at: 2.62, pose: LAUGHING, ease: 'drop' },
    ...alternate([LAUGHING_BACK, LAUGHING], {
      from: 2.75,
      step: 0.12,
      count: 8,
    }),
    { at: 3.9, pose: LAUGHING },
  ],
  props: [
    // He waves it, then drops it: it stays there, planted in front of him
    {
      model: KEY,
      on: 'right-hand',
      placeAt: (seconds) =>
        seconds > KEY_DROPPED
          ? null
          : {
              x: 0,
              y: 1,
              z: 0,
              roll: Math.PI,
              size: progress(seconds, 0.05, 0.22, 'snap'),
            },
    },
    {
      model: KEY,
      placeAt: (seconds) => {
        if (seconds <= KEY_DROPPED) {
          return null;
        }
        const landed = KEY_DROPPED + 0.3;
        return {
          x: mix(-11, -13, progress(seconds, KEY_DROPPED, landed, 'linear')),
          y: mix(
            29,
            KEY_HEIGHT,
            progress(seconds, KEY_DROPPED, landed, 'drop'),
          ),
          z: 2,
          turn: 0.3,
          roll: progress(seconds, KEY_DROPPED, landed, 'linear') * Math.PI,
          size: 1 - progress(seconds, 3.5, 3.7),
        };
      },
    },
  ],
  bursts: [
    // On both sides, behind him: his laugh is what matters
    { at: FOOLED + 0.1, kind: 'fish', count: 7, from: [-9, 16, -6], width: 8 },
    { at: FOOLED + 0.1, kind: 'fish', count: 7, from: [15, 16, -6], width: 8 },
    { at: 2.65, kind: 'laugh', count: 1, from: [-9, 31, 4] },
    { at: 2.95, kind: 'laugh', count: 1, from: [11.5, 32, 4] },
    { at: 3.25, kind: 'laugh', count: 1, from: [-9, 32, 4] },
  ],
};
