import {
  CharacterAnimation,
  PropTrack,
} from '../../../../characters/animation/story';
import { StoryTiming } from '../../../../characters/animation/story-clock';
import { Keyframe, progress } from '../../../../characters/animation/keyframes';
import { DrawnPose } from '../../../../characters/animation/pose';
import { PropModel } from '../../../../characters/animation/prop-model';
import { WIDE_STONE, STONE, SNOW } from './mountain-props';

/** What he puts under his feet, from the bottom to the top. `at`: when he is above it, at the top of his jump. */
export const LAYERS: readonly {
  model: PropModel;
  at: number;
  height: number;
}[] = [
  { model: WIDE_STONE, at: 0.32, height: 4 },
  { model: STONE, at: 1.16, height: 4 },
  { model: SNOW, at: 2.62, height: 3 },
];
const TAKE_OFF = 0.16;
const LANDING = 0.12;
/** When he shouts « ayéééé ». */
export const SHOUT = 3.38;
/** The mountain trembles under him. */
export const MOVES = 5.45;
/** The mountain goes first; he only falls afterwards. */
export const SINKING = 5.7;
const SUNK = SINKING + 0.18;
export const FALLING = SINKING + 0.24;
const LANDED = FALLING + 0.18;
const SECONDS = LANDED + 0.4;

const DOWN: DrawnPose = {
  rightArm: [-0.5, 0.15],
  leftArm: [-0.5, -0.15],
  rightLeg: [-0.7, -0.4],
  leftLeg: [-0.7, 0.4],
  bend: 0.5,
  head: [-0.4, 0, 0],
};
/** Arms behind him: he is about to jump. */
const READY: DrawnPose = {
  ...DOWN,
  rightArm: [0.7, -0.25],
  leftArm: [0.7, 0.25],
};
const UP: DrawnPose = {
  rightArm: [-2.6, -0.25],
  leftArm: [-2.6, 0.25],
  rightLeg: [-0.3, -0.15],
  leftLeg: [0.2, 0.15],
  head: [0.05, 0, 0],
};
const EASY: DrawnPose = {
  rightArm: [0.1, -0.2],
  leftArm: [0.1, 0.2],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
};
/** He tries the stone with his heel. */
const FOOT_UP: DrawnPose = {
  rightArm: [0.15, -0.6],
  leftArm: [-0.15, 0.6],
  rightLeg: [-0.95, -0.1],
  leftLeg: [0.05, 0.14],
  head: [0.45, 0.15, 0],
  bend: 0.05,
  lean: -0.05,
  turn: -0.8,
};
const FOOT_DOWN: DrawnPose = {
  ...FOOT_UP,
  rightLeg: [-0.1, -0.14],
  bend: 0.24,
  lean: 0.03,
};
/** Hand on his chin: something is missing. */
const PONDERING: DrawnPose = {
  rightArm: [-1.95, 0.5],
  leftArm: [-0.55, -0.5],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
  head: [0.4, -0.25, 0.18],
  bend: 0.08,
  turn: -0.35,
};
/** He strokes it, nodding: he is really thinking. */
const STROKING_HIS_CHIN: DrawnPose = {
  ...PONDERING,
  rightArm: [-1.68, 0.44],
  head: [0.54, -0.2, 0.1],
  bend: 0.14,
};
/** Then he looks for it up there, from one side to the other: his whole body follows. */
const LOOKING_HIGHER: DrawnPose = {
  ...PONDERING,
  head: [-0.4, -0.4, 0.12],
  bend: -0.05,
  lean: 0.06,
  turn: -0.6,
};
const LOOKING_THERE_TOO: DrawnPose = {
  ...PONDERING,
  head: [-0.45, 0.5, -0.16],
  bend: -0.08,
  lean: -0.08,
  turn: 0.15,
};
/** One finger up: snow! */
const IDEA: DrawnPose = {
  ...EASY,
  rightArm: [-2.8, -0.15],
  leftArm: [0.3, 0.75],
  head: [-0.3, 0, 0],
  bend: -0.12,
  turn: -0.1,
};
const SEES_THE_SNOW: DrawnPose = {
  ...EASY,
  rightArm: [-0.1, -0.5],
  leftArm: [-0.1, 0.5],
  head: [0.6, 0, 0],
  bend: 0.22,
};
/** Nothing left to put: he looks at the visitor. */
const FINISHED: DrawnPose = {
  ...EASY,
  head: [-0.05, 0, 0.14],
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
const WAVING_LEFT: DrawnPose = {
  ...STANDING,
  rightArm: [0, -2.8],
  leftArm: [0, 1.9],
  lean: 0.08,
};
const WAVING_RIGHT: DrawnPose = {
  ...STANDING,
  rightArm: [0, -1.9],
  leftArm: [0, 2.8],
  lean: -0.08,
};
/** Fists on his hips: what a view. */
const ADMIRING: DrawnPose = {
  rightArm: [0.35, -0.55],
  leftArm: [0.35, 0.55],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
  head: [-0.2, -0.35, 0],
  bend: -0.1,
  turn: -0.3,
};
const ADMIRING_THE_OTHER_SIDE: DrawnPose = {
  ...ADMIRING,
  head: [-0.3, 0.45, 0],
  bend: -0.16,
  turn: 0.2,
};
const FEELS_IT_MOVE: DrawnPose = {
  ...EASY,
  rightArm: [-0.2, -0.95],
  leftArm: [-0.2, 0.95],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
  head: [0.65, 0, 0],
  bend: 0.2,
};
const IN_THE_AIR: DrawnPose = {
  rightArm: [0, -1.7],
  leftArm: [0, 1.7],
  rightLeg: [-0.3, -0.3],
  leftLeg: [0.3, 0.3],
  head: [-0.1, 0, 0],
};

const floorOf = (rank: number) =>
  LAYERS.slice(0, rank).reduce((sum, { height }) => sum + height, 0);
export const TOP = floorOf(LAYERS.length);
const onFloor = (rank: number, pose: DrawnPose): DrawnPose => ({
  ...pose,
  y: floorOf(rank),
});
const onTop = (pose: DrawnPose) => onFloor(LAYERS.length, pose);

/** He jumps, the block appears under him, he lands on it. */
function climb(rank: number): Keyframe[] {
  const { at } = LAYERS[rank];
  const above = floorOf(rank + 1);
  return [
    { at: at - TAKE_OFF, pose: onFloor(rank, READY) },
    { at, pose: { ...UP, y: above + 3.5 }, ease: 'snap' },
    { at: at + LANDING, pose: { ...DOWN, y: above }, ease: 'drop' },
    { at: at + LANDING + 0.14, pose: { ...EASY, y: above } },
  ];
}

function trembling(seconds: number, onScreen: number): number {
  return seconds > MOVES && seconds < SUNK ? 0.6 * Math.sin(onScreen * 55) : 0;
}

function layer(rank: number): PropTrack {
  const { model, at } = LAYERS[rank];
  return {
    model,
    placeAt: (seconds, onScreen = seconds) =>
      seconds < at - 0.06
        ? null
        : {
            x: trembling(seconds, onScreen + rank / 20),
            y: floorOf(rank) * (1 - progress(seconds, SINKING, SUNK)),
            z: -1,
            turn: rank % 2 === 0 ? 0.12 : -0.12,
            size:
              progress(seconds, at - 0.06, at + 0.1, 'snap') -
              progress(seconds, SINKING, SUNK),
          },
  };
}

const TIMING: StoryTiming = {
  beats: [
    { name: 'crouches', until: 0.16, lasts: 0.2, hold: 0.1 },
    { name: 'first-stone', until: 0.44 },
    { name: 'gets-up', until: 0.58, lasts: 0.18 },
    { name: 'tries-it', until: 0.9, lasts: 0.55, hold: 0.12 },
    { name: 'crouches-again', until: 1, lasts: 0.18, hold: 0.1 },
    { name: 'second-stone', until: 1.28 },
    { name: 'gets-up-again', until: 1.42, lasts: 0.18 },
    { name: 'ponders', until: 1.5, lasts: 0.3, hold: 0.25 },
    { name: 'strokes-his-chin', until: 1.62, lasts: 0.72, hold: 0.12 },
    { name: 'looks-higher', until: 1.72, lasts: 0.3, hold: 0.35 },
    { name: 'and-there', until: 1.84, lasts: 0.36, hold: 0.3 },
    { name: 'idea', until: 2.02, lasts: 0.18, hold: 0.3 },
    { name: 'last-crouch', until: 2.46, lasts: 0.24, hold: 0.1 },
    { name: 'snow', until: 2.74 },
    { name: 'sees-the-snow', until: 3.02, lasts: 0.36, hold: 0.2 },
    { name: 'silence', until: 3.14, lasts: 0.16, hold: 0.4 },
    { name: 'gathers', until: 3.24, lasts: 0.2, hold: 0.12 },
    { name: 'hooray', until: 4.16 },
    { name: 'dances', until: 5 },
    { name: 'admires', until: 5.2, lasts: 0.28, hold: 0.25 },
    { name: 'the-other-side', until: MOVES, lasts: 0.36, hold: 0.25 },
    { name: 'feels-it-move', until: SINKING, lasts: 0.16, hold: 0.32 },
    { name: 'nothing-below', until: FALLING, hold: 0.09 },
    { name: 'falls', until: LANDED, hold: 0.3 },
    { name: 'leaves', until: SECONDS },
  ],
};

/** On 11 November 2020, he announces with one word that his Mountain is finished: fiche c170. */
export const MOUNTAIN: CharacterAnimation = {
  caption: '« ayéééé » : la Montagne est finie, 2020',
  seconds: SECONDS,
  zoom: 1,
  timing: TIMING,
  frames: [
    { at: 0, pose: {} },
    ...climb(0),
    { at: 0.72, pose: onFloor(1, FOOT_UP) },
    { at: 0.76, pose: onFloor(1, FOOT_DOWN), ease: 'drop' },
    { at: 0.84, pose: onFloor(1, FOOT_UP) },
    { at: 0.9, pose: onFloor(1, FOOT_DOWN), ease: 'drop' },
    ...climb(1),
    { at: 1.5, pose: onFloor(2, PONDERING) },
    { at: 1.53, pose: onFloor(2, STROKING_HIS_CHIN) },
    { at: 1.56, pose: onFloor(2, PONDERING) },
    { at: 1.59, pose: onFloor(2, STROKING_HIS_CHIN) },
    { at: 1.62, pose: onFloor(2, PONDERING) },
    { at: 1.72, pose: onFloor(2, LOOKING_HIGHER) },
    { at: 1.84, pose: onFloor(2, LOOKING_THERE_TOO) },
    { at: 2.02, pose: onFloor(2, IDEA), ease: 'snap' },
    ...climb(2),
    { at: 3.02, pose: onTop(SEES_THE_SNOW) },
    { at: 3.14, pose: onTop(FINISHED) },
    { at: 3.24, pose: onTop(READY) },
    { at: SHOUT, pose: { ...HOORAY, y: TOP + 6 }, ease: 'snap' },
    { at: 3.56, pose: onTop(STANDING), ease: 'drop' },
    { at: 3.68, pose: onTop(READY) },
    { at: 3.84, pose: { ...HOORAY, y: TOP + 6 }, ease: 'snap' },
    { at: 4.02, pose: onTop(STANDING), ease: 'drop' },
    { at: 4.16, pose: onTop(WAVING_LEFT) },
    { at: 4.36, pose: onTop(WAVING_RIGHT) },
    { at: 4.56, pose: onTop(WAVING_LEFT) },
    { at: 4.76, pose: onTop(WAVING_RIGHT) },
    { at: 5, pose: onTop(STANDING) },
    { at: 5.2, pose: onTop(ADMIRING) },
    { at: MOVES, pose: onTop(ADMIRING_THE_OTHER_SIDE) },
    { at: SINKING, pose: onTop(FEELS_IT_MOVE), ease: 'snap' },
    { at: FALLING, pose: { ...IN_THE_AIR, y: TOP + 1 }, ease: 'snap' },
    { at: LANDED, pose: DOWN, ease: 'drop' },
    { at: SECONDS, pose: {} },
  ],
  props: LAYERS.map((_, rank) => layer(rank)),
  bursts: [
    ...LAYERS.map(({ at }, rank) => ({
      at: at + 0.06,
      kind: 'dust' as const,
      count: 12,
      from: [0, floorOf(rank) + 1, 8] as const,
      width: 20,
    })),
    {
      at: 0.76,
      kind: 'dust',
      count: 3,
      from: [-8, floorOf(1) + 1, 8],
      width: 4,
    },
    {
      at: 0.9,
      kind: 'dust',
      count: 3,
      from: [-8, floorOf(1) + 1, 8],
      width: 4,
    },
    {
      at: LAYERS[2].at,
      until: 5.4,
      kind: 'snow',
      count: 48,
      from: [0, TOP + 42, -6],
      width: 48,
    },
    {
      at: LAYERS[2].at,
      until: 5.2,
      kind: 'snow',
      count: 12,
      from: [0, TOP + 42, 6],
      width: 48,
    },
    { at: SINKING + 0.04, kind: 'dust', count: 8, from: [0, 4, 8], width: 20 },
    { at: LANDED, kind: 'dust', count: 9, from: [0, 1, 8], width: 20 },
  ],
};
