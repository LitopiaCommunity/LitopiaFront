import {
  alternate,
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  CROUCHED,
  PROUD,
} from '../../../../characters/animation/toolbox/poses';
import { sizeBetween } from '../../../../characters/animation/toolbox/timing';
import {
  BRAKE,
  counter,
  GROUND,
  map,
  MILLION,
  road,
  roadLeft,
  STOPPED,
} from './shaevelgo-journey';
import { pilgrims } from './shaevelgo-pilgrims';
import {
  BOTH_FLAMES,
  EARTH_SPRAY,
  NETHER_SPRAY,
  OBSIDIAN,
  OBSIDIAN_SIZE,
  SAND_SPRAY,
  SIGN,
  SNORE,
} from './shaevelgo-props';

const SECONDS = 4.5;
const GONE = SECONDS - 0.1;

const STOP_X = -15.9;
const HOME_X = -14;
/** As soon as he brakes, the road carries him away, up to where he stops. */
const RUN_X = STOP_X + roadLeft(BRAKE);
const BRAKING_TIME = STOPPED - BRAKE;

const FIRST_STRIDE = 0.11;
const STRIDE = 0.08;
const STRIDES = 18;

/** Head first, towards the right of the screen: his cape flies behind him. */
const SPRINT: DrawnPose = {
  turn: 0.95,
  x: RUN_X,
  y: GROUND + 2.4,
  bend: 0.42,
  head: [-0.4, -0.35, 0],
  rightArm: [-1.5, -0.15],
  leftArm: [1.35, 0.2],
  rightLeg: [1.15, 0],
  leftLeg: [-1.3, 0],
};
const OTHER_FOOT: DrawnPose = {
  ...SPRINT,
  y: GROUND + 1.4,
  rightArm: [1.35, -0.2],
  leftArm: [-1.5, 0.15],
  rightLeg: [-1.3, 0],
  leftLeg: [1.15, 0],
};
/** On his heels, thrown back. */
const BRAKING: DrawnPose = {
  turn: 0.95,
  x: STOP_X,
  y: GROUND,
  bend: -0.42,
  head: [0.3, -0.3, 0],
  rightArm: [-1.5, -0.7],
  leftArm: [-1.5, 0.7],
  rightLeg: [-0.95, -0.1],
  leftLeg: [-0.7, 0.1],
};
/** Out of breath, hands on his knees. */
const PANTING: DrawnPose = {
  turn: 0.45,
  x: STOP_X,
  y: GROUND,
  bend: 0.72,
  head: [-0.15, -0.3, 0],
  rightArm: [-0.85, -0.12],
  leftArm: [-0.85, 0.12],
  rightLeg: [-0.2, -0.2],
  leftLeg: [-0.2, 0.2],
};
const BREATHING_IN: DrawnPose = {
  ...PANTING,
  bend: 0.52,
  head: [-0.35, -0.3, 0],
};
/** At the counter: one block is missing. */
const WHAT: DrawnPose = {
  turn: 0.45,
  x: STOP_X,
  y: GROUND,
  bend: -0.16,
  head: [-0.55, 0.1, 0.12],
  rightArm: [0.1, -0.5],
  leftArm: [0.1, 0.5],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.1],
};
const READY: DrawnPose = { ...CROUCHED, turn: 0.6, x: STOP_X, y: GROUND };
const LEAP: DrawnPose = {
  turn: 0.6,
  x: (STOP_X + HOME_X) / 2,
  y: GROUND + 8,
  rightArm: [-2.6, -0.5],
  leftArm: [-2.6, 0.5],
  rightLeg: [-1.1, -0.25],
  leftLeg: [-1.1, 0.25],
  head: [0.1, 0, 0],
};
const LANDED: DrawnPose = { ...CROUCHED, turn: 0.4, x: HOME_X, y: GROUND };

const PLANTED = 2.98;
/** The sign is above his hands, then on the block. */
const RAISING: DrawnPose = {
  turn: 0.85,
  x: HOME_X,
  y: GROUND + 4,
  bend: -0.25,
  head: [-0.35, -0.2, 0],
  rightArm: [-2.5, 0.15],
  leftArm: [-2.5, -0.15],
  rightLeg: [0.5, -0.1],
  leftLeg: [-0.4, 0.1],
};
const PLANTING: DrawnPose = {
  turn: 0.85,
  x: HOME_X,
  y: GROUND,
  bend: 0.4,
  head: [-0.1, -0.3, 0],
  rightArm: [-1.35, 0.15],
  leftArm: [-1.35, -0.15],
  rightLeg: [-0.5, -0.15],
  leftLeg: [0.35, 0.15],
};
const SO_PROUD: DrawnPose = {
  ...PROUD,
  leftArm: [0.25, 0.6],
  turn: -0.15,
  x: HOME_X,
  y: GROUND,
};
/** Somebody shouts behind his monument. */
const WHO: DrawnPose = {
  ...SO_PROUD,
  turn: 0.35,
  head: [-0.05, 0.75, 0.1],
};
const STARTLED: DrawnPose = {
  turn: 0.5,
  x: HOME_X - 1,
  y: GROUND + 8,
  bend: -0.2,
  head: [-0.1, 0.5, 0],
  rightArm: [-0.5, -2],
  leftArm: [-0.5, 2],
  rightLeg: [-0.3, -0.6],
  leftLeg: [-0.3, 0.6],
};
const TOGETHER: DrawnPose = {
  turn: 0.1,
  x: HOME_X,
  y: GROUND,
  bend: -0.08,
  head: [-0.25, 0.1, 0.1],
  rightArm: [-0.1, -2.45],
  leftArm: [-0.1, 2.95],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
};
const TOGETHER_UP: DrawnPose = {
  ...TOGETHER,
  y: GROUND + 3.5,
  head: [-0.25, 0.1, -0.1],
  rightArm: [-0.1, -2.8],
  leftArm: [-0.1, 2.75],
};

const running: Keyframe[] = alternate([SPRINT, OTHER_FOOT], {
  from: FIRST_STRIDE,
  step: STRIDE,
  count: STRIDES,
});

const MONUMENT_X = 12.5;
const MONUMENT_Z = -5;
const BLOCK_FROM = 2.56;
const MONUMENT: PropTrack[] = [
  {
    model: OBSIDIAN,
    placeAt: (seconds) => ({
      x: MONUMENT_X,
      y:
        GROUND +
        26 * (1 - progress(seconds, BLOCK_FROM, BLOCK_FROM + 0.16, 'drop')),
      z: MONUMENT_Z,
      size: sizeBetween(seconds, BLOCK_FROM - 0.1, GONE),
    }),
  },
  {
    model: SIGN,
    placeAt: (seconds) => {
      const down = progress(seconds, 2.86, PLANTED, 'drop');
      const across = progress(seconds, 2.68, PLANTED);
      return {
        x: mix(2, MONUMENT_X, across),
        y: mix(20, GROUND + OBSIDIAN_SIZE, down),
        z: MONUMENT_Z,
        spin: 0.14 * (1 - down),
        size: sizeBetween(seconds, 2.66, GONE),
      };
    },
  },
];

/**
 * In autumn 2020, a trail of new chunks on the map of the server intrigues everybody: it is him, on his way south by
 * the roof of the Nether. In the night of 13 to 14 November 2020, he puts up a monument at Z = 1 000 003, a block of
 * obsidian and a sign, « 1 Millions de Blocks », and calls everybody to the pilgrimage. LeChatonSousCoke and Dreidro
 * are already there. Cards c150, c175 and s4-monument-du-million; the monument and the pilgrims look as on
 * the pictures of that night. The counter, the step that is missing and the nap are ours.
 */
export const STORY: CharacterStory = {
  aura: BOTH_FLAMES,
  animation: {
    caption: 'Le pèlerinage du million de blocs, novembre 2020',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      ...running,
      ...[0.25, 0.5, 0.75, 1].map((part): Keyframe => {
        const at = BRAKE + part * BRAKING_TIME;
        const pose = { ...BRAKING, x: STOP_X + roadLeft(at) };
        return { at, pose, ease: 'linear' };
      }),
      { at: 1.95, pose: PANTING },
      { at: 2.04, pose: BREATHING_IN },
      { at: 2.13, pose: PANTING },
      { at: 2.22, pose: WHAT, ease: 'snap' },
      { at: 2.3, pose: WHAT },
      { at: 2.37, pose: READY },
      { at: 2.45, pose: LEAP },
      { at: MILLION, pose: LANDED, ease: 'drop' },
      { at: 2.62, pose: LANDED },
      { at: 2.76, pose: RAISING },
      { at: 2.86, pose: RAISING },
      { at: PLANTED, pose: PLANTING, ease: 'drop' },
      { at: 3.06, pose: PLANTING },
      { at: 3.18, pose: SO_PROUD, ease: 'snap' },
      { at: 3.4, pose: SO_PROUD },
      { at: 3.47, pose: WHO },
      { at: 3.54, pose: WHO },
      { at: 3.66, pose: STARTLED },
      { at: 3.78, pose: TOGETHER, ease: 'drop' },
      ...alternate([TOGETHER_UP, TOGETHER], {
        from: 3.9,
        step: 0.12,
        count: 4,
      }),
      { at: SECONDS, pose: { turn: 0 } },
    ],
    props: [
      ...road(GONE),
      ...map(),
      ...counter(2.8),
      ...pilgrims({ awake: PLANTED + 0.02, gone: GONE }),
      ...MONUMENT,
    ],
    bursts: [
      {
        at: 0.12,
        until: 0.75,
        kind: EARTH_SPRAY,
        count: 14,
        from: [-4, GROUND + 1, 4],
        width: 6,
      },
      {
        at: 0.8,
        until: 1.3,
        kind: NETHER_SPRAY,
        count: 12,
        from: [-4, GROUND + 1, 4],
        width: 6,
      },
      {
        at: BRAKE,
        until: STOPPED,
        kind: SAND_SPRAY,
        count: 16,
        from: [-6, GROUND + 1, 6],
        width: 8,
      },
      {
        at: STOPPED,
        until: 2.2,
        kind: 'sweat',
        count: 7,
        from: [-12, 27, 6],
        width: 7,
      },
      {
        at: STOPPED - 0.1,
        until: 2.4,
        kind: SNORE,
        count: 5,
        from: [32, 23, 4],
        width: 14,
      },
      { at: MILLION, kind: 'gold', count: 18, from: [6, 38, -7], width: 40 },
      { at: PLANTED, kind: 'dust', count: 14, from: [12.5, 14, 3], width: 14 },
      { at: 3.78, kind: 'confetti', count: 22, from: [10, 30, -6], width: 44 },
    ],
    shocks: [PLANTED],
  },
};
