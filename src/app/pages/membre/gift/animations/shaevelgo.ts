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
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { CROUCHED } from '../../../../characters/animation/toolbox/poses';
import {
  asOnePiece,
  BRAKE,
  counter,
  CROSSINGS,
  GROUND,
  INTO_NETHER,
  map,
  MILLION,
  OUT_OF_NETHER,
  road,
  roadLeft,
  RUN_X,
  STOP_X,
  STOPPED,
} from './shaevelgo-journey';
import { pilgrims, snores } from './shaevelgo-pilgrims';
import { portal } from './shaevelgo-portal';
import {
  BOTH_FLAMES,
  EARTH_SPRAY,
  NETHER_SPRAY,
  OBSIDIAN,
  OBSIDIAN_SIZE,
  PORTAL_SPARKS,
  SAND_SPRAY,
  SIGN,
} from './shaevelgo-props';

const SECONDS = 4.5;
const GONE = SECONDS - 0.1;

const HOME_X = -14;
const BRAKING_TIME = STOPPED - BRAKE;

const FIRST_STRIDE = 0.11;
const STRIDE = 0.08;
const STRIDES = 15;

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
/** At the counter: the million. */
const YES: DrawnPose = {
  turn: 0.3,
  x: HOME_X,
  y: GROUND + 5,
  bend: -0.2,
  head: [-0.5, 0.1, 0],
  rightArm: [-0.3, -2.5],
  leftArm: [-0.3, 2.5],
  rightLeg: [-0.2, -0.35],
  leftLeg: [-0.2, 0.35],
};

const PLANTED = 2.94;
const PILGRIMS_UP = 3.32;
const WORK_X = -5;
/** Turned away, cape to the visitor: the post is in his hands, and the sign stays in sight behind him. */
const LIFTING_IT: DrawnPose = {
  turn: 1.75,
  x: -11.5,
  y: GROUND + 3,
  bend: -0.2,
  head: [-0.35, 0, 0],
  rightArm: [-1.75, 0.15],
  leftArm: [-1.75, -0.15],
  rightLeg: [0.55, -0.1],
  leftLeg: [-0.5, 0.1],
};
const PLANTING: DrawnPose = {
  turn: 1.75,
  x: WORK_X,
  y: GROUND,
  bend: 0.38,
  head: [-0.2, 0, 0],
  rightArm: [-1.45, 0.15],
  leftArm: [-1.45, -0.15],
  rightLeg: [-0.55, -0.12],
  leftLeg: [0.4, 0.12],
};
/** « And here it is »: chest out, one hand on the hip, the other one towards his sign. */
const SO_PROUD: DrawnPose = {
  turn: -0.2,
  x: HOME_X,
  y: GROUND,
  bend: -0.2,
  head: [-0.35, 0.05, 0.08],
  rightArm: [0.3, -0.8],
  leftArm: [-0.25, 1.75],
  rightLeg: [-0.05, -0.28],
  leftLeg: [-0.05, 0.28],
};
/** Somebody shouts behind his monument. */
const WHO: DrawnPose = {
  ...SO_PROUD,
  turn: 0.45,
  bend: 0,
  head: [-0.05, 0.6, 0.12],
  leftArm: [-0.2, 1.1],
};
const STARTLED: DrawnPose = {
  turn: 0.6,
  x: HOME_X - 2,
  y: GROUND + 8,
  bend: -0.25,
  head: [-0.1, 0.6, 0],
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

/** The golden million stays there until the sign takes its place. */
const COUNTED = 2.82;

const running: Keyframe[] = alternate([SPRINT, OTHER_FOOT], {
  from: FIRST_STRIDE,
  step: STRIDE,
  count: STRIDES,
});

const MONUMENT_X = 12.5;
const MONUMENT_Z = -5;
const BLOCK_FROM = 2.5;
const SIGN_FROM = 2.66;
const MONUMENT: PropTrack[] = [
  {
    model: OBSIDIAN,
    placeAt: (seconds) => ({
      x: MONUMENT_X,
      y:
        GROUND +
        26 * (1 - progress(seconds, BLOCK_FROM, BLOCK_FROM + 0.16, 'drop')),
      z: MONUMENT_Z,
      size: progress(seconds, BLOCK_FROM, BLOCK_FROM + 0.06, 'snap'),
    }),
  },
  {
    // It goes from his hands to the block
    model: SIGN,
    placeAt: (seconds) => {
      const down = progress(seconds, 2.82, PLANTED, 'drop');
      return {
        x: mix(-1.5, MONUMENT_X, down),
        y: mix(16.5, GROUND + OBSIDIAN_SIZE, down),
        z: MONUMENT_Z,
        spin: 0.12 * (1 - down),
        size: progress(seconds, SIGN_FROM, SIGN_FROM + 0.14, 'snap'),
      };
    },
  },
];

/** He runs as one runs, one can read the counter each time that it matters, and the fall waits for its moment. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'sets-off', until: FIRST_STRIDE },
    { name: 'meadow', until: INTO_NETHER, lasts: 0.95 },
    { name: 'nether', until: OUT_OF_NETHER, lasts: 1.05 },
    { name: 'desert', until: BRAKE, lasts: 0.5 },
    { name: 'brakes', until: STOPPED, lasts: 0.55 },
    { name: 'pants', until: 1.86, lasts: 0.85 },
    { name: 'one-is-missing', until: 1.95, lasts: 0.22, hold: 0.75 },
    { name: 'crouches', until: 2.1, lasts: 0.38, hold: 0.15 },
    { name: 'last-step', until: MILLION, lasts: 0.36 },
    { name: 'million', until: 2.36, lasts: 0.2 },
    { name: 'reads-it', until: 2.5, lasts: 0.24, hold: 0.65 },
    { name: 'monument', until: 2.72, lasts: 0.6 },
    { name: 'lifts-the-sign', until: 2.82, lasts: 0.2, hold: 0.35 },
    { name: 'plants-it', until: PLANTED, lasts: 0.2, hold: 0.12 },
    { name: 'so-proud', until: 3.14, lasts: 0.4, hold: 0.65 },
    { name: 'silence', until: PILGRIMS_UP, lasts: 0.15 },
    { name: 'behind-him', until: 3.42, lasts: 0.25 },
    { name: 'who-is-it', until: 3.68, lasts: 0.7 },
    { name: 'startled', until: 3.78, lasts: 0.2, hold: 0.1 },
    { name: 'falls-back', until: 3.88, lasts: 0.2 },
    { name: 'together', until: 4.12, lasts: 1.25 },
    { name: 'leaves', until: SECONDS, lasts: 0.5 },
  ],
};

/**
 * In autumn 2020, a trail of new chunks on the map of the server intrigues everybody: it is him, on his way south by
 * the roof of the Nether. In the night of 13 to 14 November 2020, he puts up a monument at Z = 1 000 003, a block of
 * obsidian and a sign, « 1 Millions de Blocks », and calls everybody to the pilgrimage. LeChatonSousCoke and Dreidro
 * are already there. Cards c150, c175 and s4-monument-du-million; the monument looks as on
 * the pictures of that night, and the pilgrims wear their own skins. The counter, the step that is missing, the nap, and
 * the pilgrims being there before the sign, are ours.
 */
export const STORY: CharacterStory = {
  aura: BOTH_FLAMES,
  animation: {
    caption: 'Le pèlerinage du million de blocs, novembre 2020',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: [
      { at: 0, pose: {} },
      ...running,
      ...[0.25, 0.5, 0.75, 1].map((part): Keyframe => {
        const at = BRAKE + part * BRAKING_TIME;
        const pose = { ...BRAKING, x: STOP_X + roadLeft(at) };
        return { at, pose, ease: 'linear' };
      }),
      { at: 1.68, pose: PANTING },
      { at: 1.77, pose: BREATHING_IN },
      { at: 1.86, pose: PANTING },
      { at: 1.95, pose: WHAT, ease: 'snap' },
      { at: 2.04, pose: WHAT },
      { at: 2.1, pose: READY },
      { at: 2.17, pose: LEAP },
      { at: MILLION, pose: LANDED, ease: 'drop' },
      { at: 2.36, pose: YES, ease: 'snap' },
      { at: 2.5, pose: { ...YES, y: GROUND } },
      { at: 2.58, pose: LANDED },
      { at: 2.72, pose: LIFTING_IT },
      { at: 2.82, pose: LIFTING_IT },
      { at: PLANTED, pose: PLANTING, ease: 'drop' },
      { at: 3, pose: PLANTING },
      { at: 3.14, pose: SO_PROUD, ease: 'snap' },
      { at: 3.42, pose: SO_PROUD },
      { at: 3.5, pose: WHO },
      { at: 3.68, pose: WHO },
      { at: 3.78, pose: STARTLED },
      { at: 3.88, pose: TOGETHER, ease: 'drop' },
      ...alternate([TOGETHER_UP, TOGETHER], {
        from: 3.94,
        step: 0.06,
        count: 4,
      }),
      { at: SECONDS, pose: { turn: 0 } },
    ],
    props: [
      ...map(),
      ...counter(COUNTED),
      ...asOnePiece(
        [
          ...road(),
          ...CROSSINGS.flatMap(portal),
          ...snores(STOPPED, PLANTED),
          ...MONUMENT,
        ],
        GONE,
      ),
    ],
    guests: pilgrims({
      thud: PLANTED + 0.02,
      up: PILGRIMS_UP,
      gone: GONE,
    }),
    bursts: [
      {
        at: 0.12,
        until: 0.42,
        kind: EARTH_SPRAY,
        count: 7,
        from: [-4, GROUND + 1, 4],
        width: 6,
      },
      {
        at: 0.6,
        until: 0.92,
        kind: NETHER_SPRAY,
        count: 7,
        from: [-4, GROUND + 1, 4],
        width: 6,
      },
      ...CROSSINGS.map((at) => ({
        at,
        until: at + 0.08,
        kind: PORTAL_SPARKS,
        count: 14,
        from: [2, 18, -7] as const,
        width: 20,
      })),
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
        until: 1.95,
        kind: 'sweat',
        count: 7,
        from: [-12, 27, 6],
        width: 7,
      },
      { at: MILLION, kind: 'gold', count: 18, from: [6, 38, -13], width: 40 },
      // On the side of the block: the pilgrims lift their faces at that moment
      { at: PLANTED, kind: 'dust', count: 14, from: [9, 14, 3], width: 10 },
      { at: 3.88, kind: 'confetti', count: 22, from: [10, 30, -6], width: 44 },
    ],
    shocks: [PLANTED],
  },
};
