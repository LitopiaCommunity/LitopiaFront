import {
  CharacterAnimation,
  PropTrack,
} from '../../../../characters/animation/story';
import { Keyframe, progress } from '../../../../characters/animation/keyframes';
import { DrawnPose } from '../../../../characters/animation/pose';
import { PropModel } from '../../../../characters/animation/prop-model';
import { WIDE_STONE, STONE, SNOW } from './mountain-props';

/** What he puts under his feet, from the bottom to the top. */
const LAYERS: readonly { model: PropModel; at: number; height: number }[] = [
  { model: WIDE_STONE, at: 0.32, height: 4 },
  { model: STONE, at: 0.68, height: 4 },
  { model: SNOW, at: 1.04, height: 3 },
];
const SINKING = 3.25;

const DOWN: DrawnPose = {
  rightArm: [-0.5, 0.15],
  leftArm: [-0.5, -0.15],
  rightLeg: [-0.7, -0.4],
  leftLeg: [-0.7, 0.4],
  bend: 0.5,
  head: [-0.4, 0, 0],
};
const UP: DrawnPose = {
  rightArm: [-2.6, -0.25],
  leftArm: [-2.6, 0.25],
  rightLeg: [-0.3, -0.15],
  leftLeg: [0.2, 0.15],
  head: [0.05, 0, 0],
};
/** « ayéééé » */
const HOORAY: DrawnPose = {
  rightArm: [0, -2.35],
  leftArm: [0, 2.35],
  rightLeg: [0, -0.6],
  leftLeg: [0, 0.6],
  head: [-0.35, 0, 0],
  bend: -0.12,
};
const STANDING: DrawnPose = {
  ...HOORAY,
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
};

const floorOf = (rank: number) =>
  LAYERS.slice(0, rank).reduce((sum, { height }) => sum + height, 0);
const TOP = floorOf(LAYERS.length);

/** He jumps, the block appears under him, he lands on it. */
function climb(rank: number): Keyframe[] {
  const { at } = LAYERS[rank];
  const above = floorOf(rank + 1);
  return [
    { at: at - 0.16, pose: { ...DOWN, y: floorOf(rank) } },
    { at, pose: { ...UP, y: above + 3.5 } },
    { at: at + 0.12, pose: { ...DOWN, y: above }, ease: 'drop' },
  ];
}

function layer(rank: number): PropTrack {
  const { model, at } = LAYERS[rank];
  return {
    model,
    placeAt: (seconds) =>
      seconds < at - 0.06
        ? null
        : {
            x: 0,
            y: floorOf(rank) * (1 - progress(seconds, SINKING, SINKING + 0.3)),
            z: -1,
            turn: rank % 2 === 0 ? 0.12 : -0.12,
            size:
              progress(seconds, at - 0.06, at + 0.1, 'snap') -
              progress(seconds, SINKING, SINKING + 0.32),
          },
  };
}

/** On 11 November 2020, he announces with one word that his Mountain is finished: fiche c170. */
export const MOUNTAIN: CharacterAnimation = {
  caption: '« ayéééé » : la Montagne est finie, 2020',
  seconds: 3.7,
  zoom: 1,
  frames: [
    { at: 0, pose: {} },
    ...LAYERS.flatMap((_, rank) => climb(rank)),
    { at: 1.34, pose: { ...DOWN, y: TOP } },
    { at: 1.6, pose: { ...HOORAY, y: TOP + 6 } },
    { at: 1.82, pose: { ...STANDING, y: TOP }, ease: 'drop' },
    {
      at: 1.92,
      pose: { ...DOWN, rightArm: [0.6, -0.6], leftArm: [0.6, 0.6], y: TOP },
    },
    { at: 2.16, pose: { ...HOORAY, y: TOP + 6 } },
    { at: 2.38, pose: { ...STANDING, y: TOP }, ease: 'drop' },
    {
      at: 2.55,
      pose: {
        ...STANDING,
        y: TOP,
        rightArm: [0, -2.8],
        leftArm: [0, 1.9],
        lean: 0.08,
      },
    },
    {
      at: 2.75,
      pose: {
        ...STANDING,
        y: TOP,
        rightArm: [0, -1.9],
        leftArm: [0, 2.8],
        lean: -0.08,
      },
    },
    {
      at: 2.95,
      pose: {
        ...STANDING,
        y: TOP,
        rightArm: [0, -2.8],
        leftArm: [0, 1.9],
        lean: 0.08,
      },
    },
    { at: SINKING, pose: { ...STANDING, y: TOP } },
    { at: SINKING + 0.3, pose: { ...DOWN }, ease: 'drop' },
    { at: 3.7, pose: {} },
  ],
  props: LAYERS.map((_, rank) => layer(rank)),
  bursts: [
    ...LAYERS.map(({ at }, rank) => ({
      at: at + 0.06,
      kind: 'dust' as const,
      count: 14,
      from: [0, floorOf(rank) + 1, 8] as const,
      width: 20,
    })),
    {
      at: 1.2,
      until: 2.7,
      kind: 'snow',
      count: 28,
      from: [0, TOP + 42, -6],
      width: 48,
    },
    {
      at: 1.2,
      until: 2.5,
      kind: 'snow',
      count: 8,
      from: [0, TOP + 42, 6],
      width: 48,
    },
    { at: SINKING + 0.1, kind: 'dust', count: 14, from: [0, 2, 8], width: 20 },
  ],
};
