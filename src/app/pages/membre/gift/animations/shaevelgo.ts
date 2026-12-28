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
import { arc } from '../../../../characters/animation/toolbox/timing';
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
  START,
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

const STRIDE = 0.08;
const TOPPLED = 1.64;
const PORTAL_STRIDE = 0.1;

/** Everything goes back before it goes forward. */
const WINDING_UP: DrawnPose = {
  turn: 0.95,
  x: -4,
  y: GROUND - 1,
  bend: -0.3,
  head: [0.15, -0.35, 0],
  rightArm: [-1.7, -0.2],
  leftArm: [1.1, 0.25],
  rightLeg: [0.35, -0.05],
  leftLeg: [-1.25, 0.05],
};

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
/** In the flash of a portal: his longest stride. */
const THROUGH: DrawnPose = {
  ...OTHER_FOOT,
  y: GROUND + 4,
  bend: 0.5,
  rightArm: [1.6, -0.3],
  leftArm: [-1.9, 0.2],
  rightLeg: [-1.55, 0],
  leftLeg: [1.45, 0],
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
/** The road has stopped, not him: on the tip of his toes, one block too early. */
const TOPPLING: DrawnPose = {
  turn: 0.95,
  x: STOP_X + 1.5,
  y: GROUND + 1.5,
  bend: 0.62,
  head: [-0.5, -0.3, 0],
  rightArm: [1.3, -0.9],
  leftArm: [1.3, 0.9],
  rightLeg: [0.35, -0.08],
  leftLeg: [0.45, 0.08],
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
/** « One more step »: from the counter to the ground in front of him. */
const THERE: DrawnPose = {
  ...WHAT,
  bend: 0.12,
  head: [0.4, -0.2, 0],
  rightArm: [0.1, -0.25],
  leftArm: [-0.3, 0.25],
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

/** The ground pushes back: he gives way a little, his fists still in the air. */
const YES_LANDED: DrawnPose = {
  ...YES,
  y: GROUND,
  bend: 0.2,
  rightArm: [-0.3, -2],
  leftArm: [-0.3, 2],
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
/** The sign goes back a little, before it comes down. */
const AIMING: DrawnPose = {
  ...LIFTING_IT,
  x: -12.5,
  y: GROUND + 4,
  bend: -0.34,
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
/** Nobody claps: he puffs his chest out a little more, while the other two look at each other behind him. */
const PROUDER: DrawnPose = {
  ...SO_PROUD,
  bend: -0.32,
  head: [-0.5, 0.05, 0.08],
  leftArm: [-0.3, 1.95],
};
/** Somebody shouts behind his monument. */
const WHO: DrawnPose = {
  ...SO_PROUD,
  turn: 0.45,
  bend: 0,
  head: [-0.05, 0.6, 0.12],
  leftArm: [-0.2, 1.1],
};
/** He shrinks before he leaps. */
const SHRINKING: DrawnPose = {
  ...CROUCHED,
  turn: 0.5,
  x: HOME_X,
  y: GROUND,
  head: [0.2, 0.6, 0],
};
const STARTLED: DrawnPose = {
  turn: 0.6,
  x: HOME_X - 1.5,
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
/** Back on the ground, and already on his way up. */
const BOUNCING: DrawnPose = {
  ...TOGETHER,
  ...CROUCHED,
  turn: 0.1,
  x: HOME_X,
  y: GROUND,
};
const TOGETHER_UP: DrawnPose = {
  ...TOGETHER,
  y: GROUND + 5.5,
  head: [-0.25, 0.1, -0.1],
  rightArm: [-0.1, -2.8],
  leftArm: [-0.1, 2.75],
};

/** Two leaps, each one from bent knees, then a small bounce before the last pose. */
const PARTY: Keyframe[] = [
  { at: 3.94, pose: TOGETHER_UP, ease: 'snap' },
  { at: 4, pose: BOUNCING, ease: 'drop' },
  { at: 4.06, pose: TOGETHER_UP, ease: 'snap' },
  { at: 4.12, pose: TOGETHER, ease: 'drop' },
  { at: 4.135, pose: { ...TOGETHER, y: GROUND + 1 } },
  { at: 4.15, pose: TOGETHER, ease: 'drop' },
];

/** The golden million stays there until the sign takes its place. */
const COUNTED = 2.82;

const strides = (from: number, count: number) =>
  alternate([SPRINT, OTHER_FOOT], { from, step: STRIDE, count });
const running: Keyframe[] = [
  ...strides(INTO_NETHER - PORTAL_STRIDE - 4 * STRIDE, 5),
  { at: INTO_NETHER, pose: THROUGH },
  ...strides(INTO_NETHER + STRIDE, 5),
  { at: OUT_OF_NETHER, pose: THROUGH },
  ...strides(OUT_OF_NETHER + STRIDE, 2),
];

const MONUMENT_X = 12.5;
const MONUMENT_Z = -5;
const BLOCK_FROM = 2.5;
const BLOCK_DOWN = BLOCK_FROM + 0.14;
/** Once the block has been seen in its place. */
const SIGN_FROM = 2.69;
const MONUMENT: PropTrack[] = [
  {
    model: OBSIDIAN,
    placeAt: (seconds) => ({
      x: MONUMENT_X,
      y:
        GROUND +
        26 * (1 - progress(seconds, BLOCK_FROM, BLOCK_DOWN, 'drop')) +
        arc(seconds, BLOCK_DOWN, BLOCK_DOWN + 0.06) * 1.6,
      z: MONUMENT_Z,
      size: progress(seconds, BLOCK_FROM, BLOCK_FROM + 0.06, 'snap'),
    }),
  },
  {
    // It goes from his hands to the block
    model: SIGN,
    placeAt: (seconds) => {
      const down = progress(seconds, 2.82, PLANTED, 'drop');
      const back = progress(seconds, 2.72, 2.82);
      const shaken = 1 - progress(seconds, PLANTED, 3.14, 'linear');
      return {
        x: mix(-1.5 - back, MONUMENT_X, down),
        y: mix(16.5, GROUND + OBSIDIAN_SIZE, down),
        z: MONUMENT_Z,
        spin:
          (0.12 + 0.07 * back) * (1 - down) -
          0.07 * shaken ** 2 * Math.sin((seconds - PLANTED) * 75),
        size: progress(seconds, SIGN_FROM, SIGN_FROM + 0.14, 'snap'),
      };
    },
  },
];

/** What moves is quick, what must be read or understood is held: the contrast is the rhythm. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'winds-up', until: START, lasts: 0.16, hold: 0.1 },
    // He hangs in the flash of the first portal, and bursts through the second one
    { name: 'meadow', until: INTO_NETHER, lasts: 0.66, hold: 0.09 },
    { name: 'nether', until: OUT_OF_NETHER, lasts: 0.62 },
    { name: 'desert', until: BRAKE, lasts: 0.27 },
    { name: 'brakes', until: STOPPED, lasts: 0.25 },
    { name: 'topples', until: TOPPLED, lasts: 0.12, hold: 0.1 },
    { name: 'pants', until: 1.86, lasts: 0.5 },
    { name: 'one-is-missing', until: 1.95, lasts: 0.16, hold: 0.45 },
    { name: 'crouches', until: 2.1, lasts: 0.26, hold: 0.1 },
    { name: 'last-step', until: MILLION, lasts: 0.24 },
    { name: 'million', until: 2.36, lasts: 0.14 },
    { name: 'reads-it', until: 2.5, lasts: 0.22, hold: 0.37 },
    { name: 'monument', until: 2.72, lasts: 0.48 },
    { name: 'lifts-the-sign', until: 2.82, lasts: 0.14, hold: 0.25 },
    { name: 'plants-it', until: PLANTED, lasts: 0.1, hold: 0.1 },
    { name: 'so-proud', until: 3.14, lasts: 0.3, hold: 0.3 },
    { name: 'silence', until: PILGRIMS_UP, lasts: 0.4 },
    { name: 'behind-him', until: 3.42, lasts: 0.14 },
    { name: 'who-is-it', until: 3.68, lasts: 0.36, hold: 0.25 },
    { name: 'startled', until: 3.78, lasts: 0.2, hold: 0.1 },
    { name: 'falls-back', until: 3.88, lasts: 0.14 },
    { name: 'together', until: 4.15, lasts: 0.64, hold: 0.2 },
    { name: 'leaves', until: SECONDS, lasts: 0.4 },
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
      { at: START, pose: WINDING_UP },
      ...running,
      ...[0.25, 0.5, 0.75, 1].map((part): Keyframe => {
        const at = BRAKE + part * BRAKING_TIME;
        const pose = { ...BRAKING, x: STOP_X + roadLeft(at) };
        return { at, pose, ease: 'linear' };
      }),
      { at: TOPPLED, pose: TOPPLING },
      { at: 1.7, pose: PANTING },
      { at: 1.77, pose: BREATHING_IN },
      { at: 1.86, pose: PANTING },
      { at: 1.95, pose: WHAT, ease: 'snap' },
      { at: 2.03, pose: THERE },
      { at: 2.1, pose: READY },
      { at: 2.17, pose: LEAP, ease: 'snap' },
      { at: MILLION, pose: LANDED, ease: 'drop' },
      { at: 2.36, pose: YES, ease: 'snap' },
      { at: 2.45, pose: { ...YES, y: GROUND }, ease: 'drop' },
      { at: 2.475, pose: YES_LANDED },
      { at: 2.5, pose: { ...YES, y: GROUND }, ease: 'snap' },
      { at: 2.58, pose: LANDED },
      { at: 2.72, pose: LIFTING_IT },
      { at: 2.82, pose: AIMING },
      { at: PLANTED, pose: PLANTING, ease: 'drop' },
      { at: 3, pose: { ...PLANTING, y: GROUND + 1.5, bend: 0.24 } },
      { at: 3.14, pose: SO_PROUD, ease: 'snap' },
      { at: PILGRIMS_UP, pose: PROUDER },
      { at: 3.42, pose: PROUDER },
      { at: 3.5, pose: WHO },
      { at: 3.68, pose: WHO },
      { at: 3.72, pose: SHRINKING },
      { at: 3.78, pose: STARTLED, ease: 'snap' },
      { at: 3.88, pose: BOUNCING, ease: 'drop' },
      ...PARTY,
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
      {
        at: BLOCK_DOWN,
        kind: 'dust',
        count: 5,
        from: [MONUMENT_X, GROUND + 1, 3],
        width: 16,
      },
      // On the side of the block: the pilgrims lift their faces at that moment
      { at: PLANTED, kind: 'dust', count: 14, from: [9, 14, 3], width: 10 },
      { at: 3.88, kind: 'confetti', count: 17, from: [10, 30, -6], width: 44 },
    ],
    shocks: [PLANTED],
  },
};
