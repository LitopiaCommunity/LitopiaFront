import {
  alternate,
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  type DrawnPose,
  type LimbAngles,
} from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  CharacterStory,
  PropHolder,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  type Point,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import {
  ADMIRES,
  ARRIVES,
  BACK_TURNED,
  BOO,
  DOORSTEP,
  FACES_IT,
  FALLS_BACK,
  FAR,
  FLEES,
  GONE,
  HAS_SEEN_ENOUGH,
  LEANS_IN,
  PASSER_BY_TRACKS,
  SHIVERS,
  STOPS,
  TURNS_ROUND,
  VIEWPOINT,
} from './ixil-passer-by';
import {
  CHUNK,
  DOORWAY,
  FRIGHT,
  HORNS,
  LEDGE,
  LIVING_EYES,
  RUBBLE,
  STONE_ARM,
  STONE_CHEST,
  STONE_HEAD,
  STONE_LEG,
  SWORD,
  VIOLET_SPARKS,
  wing,
  WONDER,
  XILIDIA,
} from './ixil-props';

const PERCHED = 0.34;
/** Footsteps, on the right: quick, he becomes a statue. */
const HEARS = 0.52;
const PETRIFIED = 0.62;
const ALL_STONE = 0.82;
/** The statue looks at the passer-by, then away: he turns round too late. */
const PEEKS = BACK_TURNED + 0.02;
const EYES_ON_HIM = PEEKS + 0.08;
const LOOKS_AWAY = TURNS_ROUND - 0.03;
/** Its eyes light up right in front of his nose. */
const EYES_AGAIN = BOO - 0.16;
const BACK_ON_LEDGE = BOO + 1.24;
const WATCHES = BACK_ON_LEDGE + 0.14;
const LAUGHS = WATCHES + 0.14;
const LAUGH_STEP = 0.12;
const LAUGHED = LAUGHS + 0.12 + 9 * LAUGH_STEP;
const PERCHED_AGAIN = LAUGHED + 0.3;
const WINKS = PERCHED_AGAIN + 0.16;
const LEAVES = WINKS + 0.14;
const LANDS = LEAVES + 0.3;
const SECONDS = LANDS + 0.35;

const TIMING: StoryTiming = {
  beats: [
    { name: 'up-on-the-door', until: PERCHED, hold: 0.12 },
    { name: 'someone-comes', until: HEARS, hold: 0.3 },
    { name: 'turns-to-stone', until: ALL_STONE },
    // While he is made of stone, no hold: he would breathe
    { name: 'just-a-statue', until: ARRIVES },
    { name: 'walks-by', until: STOPS },
    { name: 'looks-up', until: ADMIRES },
    // One horn, a step back, the other horn, a nod: he takes his time
    { name: 'nice-statue', until: HAS_SEEN_ENOUGH },
    { name: 'moves-on', until: BACK_TURNED },
    { name: 'eyes-on-him', until: EYES_ON_HIM },
    { name: 'none-the-wiser', until: SHIVERS - 0.14 },
    { name: 'shivers', until: LOOKS_AWAY },
    { name: 'turns-round', until: FACES_IT },
    { name: 'leans-in', until: LEANS_IN },
    { name: 'silence', until: EYES_AGAIN },
    { name: 'eyes-again', until: BOO },
    { name: 'boo', until: FALLS_BACK },
    { name: 'scared-stiff', until: FLEES },
    { name: 'runs-away', until: WATCHES, hold: 0.3 },
    { name: 'laughs', until: LAUGHED },
    { name: 'back-to-work', until: WINKS, hold: 0.4 },
    { name: 'leaves', until: LANDS },
  ],
};

/** Squatting, his knees wide apart, his hands between his feet, his chin up. */
const GARGOYLE: DrawnPose = {
  y: LEDGE,
  z: -1,
  turn: 0.12,
  bend: 0.62,
  rightLeg: [-1.15, -0.62],
  leftLeg: [-1.15, 0.62],
  rightArm: [-0.95, 0.12],
  leftArm: [-0.95, -0.12],
  head: [-0.62, 0, 0],
};
/** Only his head turns, and it stays level: the visitor sees both eyes. */
const PEEKING: DrawnPose = { ...GARGOYLE, head: [-0.42, 0.76, -0.42] };
/** An ear towards the street. */
const LISTENING: DrawnPose = {
  ...GARGOYLE,
  turn: 0.4,
  bend: 0.4,
  rightArm: [-0.8, -0.1],
  leftArm: [-0.2, 1.1],
  head: [-0.4, 0.75, 0.15],
};
/** As on his own screenshot: flat above the void, his arms wide open. His wings hold him up. */
const POUNCING: DrawnPose = {
  y: LEDGE + 5,
  x: 4,
  z: 5,
  turn: 1,
  bend: 1.05,
  rightLeg: [0.9, -0.3],
  leftLeg: [0.6, 0.3],
  // The sword stays behind him: he only wants to frighten
  rightArm: [1, -0.9],
  leftArm: [-0.8, 1.95],
  head: [-0.85, -0.6, 0.35],
};
/** One hand on his belly, the other one shows where the passer-by was. */
const MOCKING: DrawnPose = {
  y: LEDGE,
  turn: 0.25,
  bend: 0.3,
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  rightArm: [-0.75, 0.55],
  leftArm: [-0.35, 1.5],
  head: [0, 0.35, 0.1],
};

/** Hands on his knees, he watches him run. */
const WATCHING: DrawnPose = {
  y: LEDGE,
  turn: 0.55,
  bend: 0.5,
  rightLeg: [-0.25, -0.25],
  leftLeg: [-0.25, 0.25],
  rightArm: [-0.75, -0.15],
  leftArm: [-0.75, 0.15],
  head: [-0.45, 0.35, 0],
};
const WINKING: DrawnPose = {
  ...GARGOYLE,
  bend: 0.5,
  turn: 0.2,
  head: [-0.7, 0, 0.32],
};

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  {
    at: 0.12,
    pose: {
      y: LEDGE + 1,
      bend: 0.25,
      rightArm: [0.9, -0.7],
      leftArm: [0.9, 0.7],
      rightLeg: [-0.9, -0.35],
      leftLeg: [-0.9, 0.35],
      head: [-0.3, 0, 0],
    },
  },
  {
    at: 0.22,
    pose: { ...GARGOYLE, y: LEDGE + 5, rightArm: [0, -1.5], leftArm: [0, 1.5] },
  },
  { at: PERCHED, pose: GARGOYLE, ease: 'drop' },
  { at: HEARS - 0.08, pose: { ...LISTENING, y: LEDGE + 1.5 } },
  { at: HEARS, pose: LISTENING, ease: 'drop' },
  { at: HEARS + 0.08, pose: { ...GARGOYLE, y: LEDGE + 1.5 } },
  { at: PETRIFIED + 0.02, pose: GARGOYLE, ease: 'drop' },
  // Not a breath: he is made of stone
  { at: PEEKS, pose: GARGOYLE },
  { at: EYES_ON_HIM, pose: PEEKING, ease: 'snap' },
  { at: LOOKS_AWAY, pose: PEEKING },
  { at: LOOKS_AWAY + 0.05, pose: GARGOYLE, ease: 'linear' },
  { at: BOO - 0.05, pose: GARGOYLE },
  { at: BOO + 0.08, pose: POUNCING, ease: 'snap' },
  ...alternate(
    [
      { ...POUNCING, head: [-0.9, -0.4, 0.2], y: LEDGE + 6 },
      { ...POUNCING, head: [-0.8, -0.8, 0.45] },
    ],
    { from: BOO + 0.17, step: 0.09, count: 10 },
  ),
  {
    at: BACK_ON_LEDGE,
    pose: { ...WATCHING, x: 1, bend: 0.75 },
    ease: 'drop',
  },
  { at: WATCHES, pose: WATCHING },
  { at: LAUGHS, pose: { ...MOCKING, bend: -0.2, head: [-0.4, 0.3, 0] } },
  ...alternate(
    [
      { ...MOCKING, bend: 0.38, head: [0.1, 0.35, 0.15] },
      { ...MOCKING, bend: -0.12, head: [-0.35, 0.3, -0.1], y: LEDGE + 1 },
    ],
    { from: LAUGHS + LAUGH_STEP, step: LAUGH_STEP, count: 9 },
  ),
  { at: LAUGHED, pose: { ...MOCKING, bend: 0.1 } },
  { at: PERCHED_AGAIN - 0.12, pose: { ...GARGOYLE, y: LEDGE + 3 } },
  { at: PERCHED_AGAIN, pose: GARGOYLE, ease: 'drop' },
  { at: WINKS, pose: WINKING, ease: 'snap' },
  {
    at: LEAVES,
    pose: {
      ...WINKING,
      bend: 0.9,
      rightArm: [0.6, -0.6],
      leftArm: [0.6, 0.6],
      head: [-0.75, 0, 0],
    },
    ease: 'snap',
  },
  {
    at: LEAVES + 0.12,
    pose: {
      y: LEDGE + 4,
      z: 5,
      rightArm: [0, -2],
      leftArm: [0, 2],
      rightLeg: [-0.4, -0.2],
      leftLeg: [0.3, 0.2],
    },
  },
  {
    at: LANDS,
    pose: {
      z: 4,
      bend: 0.45,
      rightLeg: [-0.7, -0.3],
      leftLeg: [-0.7, 0.3],
      rightArm: [0.5, -0.5],
      leftArm: [0.5, 0.5],
      head: [-0.4, 0, 0],
    },
    ease: 'drop',
  },
  { at: SECONDS, pose: {} },
];

/** The stone climbs along him, and breaks at once. */
function stone(
  model: PropModel,
  on: PropHolder,
  delay: number,
  hangFrom: (seconds: number) => { x: number; limb: LimbAngles } = () => ({
    x: 0,
    limb: [0, 0],
  }),
): PropTrack {
  const from = PETRIFIED + delay;
  return {
    model,
    on,
    placeAt: (seconds) => {
      if (seconds < from || seconds >= BOO) {
        return null;
      }
      const { x, limb } = hangFrom(seconds);
      return {
        x,
        y: 0,
        z: 0,
        roll: limb[0],
        spin: limb[1],
        size: 1.12 - 0.12 * progress(seconds, from, from + 0.09),
      };
    },
  };
}

/** As many as he needs to stay in the air. */
const FLAP = 0.25;
const FLAPS = [0, 1, 2, 3, 4].map((rank) => BOO - 0.02 + rank * FLAP);

/** Half open on his back; they flap when he pounces and when he jumps. */
function wingTrack(side: 1 | -1): PropTrack {
  return {
    model: wing(side),
    on: 'chest',
    placeAt: (seconds) => {
      const flap =
        FLAPS.reduce((sum, at) => sum + arc(seconds, at, at + FLAP), 0) +
        arc(seconds, LEAVES, LANDS);
      return {
        x: side * 1.5,
        y: 2,
        z: -3.4,
        roll: -0.45,
        turn: side * (0.3 - 0.75 * flap),
        spin: side * 0.35,
        size: sizeBetween(seconds, PETRIFIED - 0.06, LANDS + 0.12),
      };
    },
  };
}

/** Pieces of the statue: where they come from, and how they fly. */
const PIECES: readonly { from: Point; speed: Point }[] = [
  { from: [-4, 30, 6], speed: [-42, 60, 12] },
  { from: [4, 30, 6], speed: [20, 78, 8] },
  { from: [-7, 20, 4], speed: [-62, 34, 14] },
  { from: [7, 20, 4], speed: [58, 46, -6] },
  { from: [-5, 14, 6], speed: [-40, 20, 30] },
  { from: [2, 22, 6], speed: [-14, 66, 24] },
];
const GRAVITY = 210;

const chunks: PropTrack[] = PIECES.map(({ from, speed }, rank) => ({
  model: CHUNK,
  placeAt: (seconds) => {
    const age = seconds - BOO;
    return age < 0
      ? null
      : {
          x: from[0] + speed[0] * age,
          y: from[1] + speed[1] * age - (GRAVITY / 2) * age * age,
          z: from[2] + speed[2] * age,
          roll: age * (7 + rank),
          spin: age * (rank % 2 === 0 ? 9 : -8),
          size: 1 - progress(age, 0.35, 0.6),
        };
  },
}));

/** One « HA » at a time, each one beside the last. All are gone when he is serious again. */
const HAS: readonly Point[] = [
  [-10, 40, 2],
  [-21, 41, 2],
  [-11, 39, 2],
  [-22, 40, 2],
];

const HIP = 2;

/**
 * On 23 October 2020, he perches above a stone door of his principality, in purple armour, a sword in his hand:
 * « J’ai trouver comment faire des gargouilles mdr ». A friend answers that he was really scared: fiche c161.
 */
export const STORY: CharacterStory = {
  aura: XILIDIA,
  animation: {
    caption: '« je me suis ré-incarné en gargouille », 2020',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: FRAMES,
    props: [
      standing(
        DOORWAY,
        { from: 0, to: LANDS + 0.15 },
        { x: 0, y: 0, z: -1, turn: 0.12 },
      ),
      stone(STONE_LEG, 'waist', 0, (seconds) => ({
        x: -HIP,
        limb: poseAt(FRAMES, seconds).rightLeg,
      })),
      stone(STONE_LEG, 'waist', 0, (seconds) => ({
        x: HIP,
        limb: poseAt(FRAMES, seconds).leftLeg,
      })),
      stone(STONE_CHEST, 'chest', 0.04),
      stone(STONE_ARM, 'right-hand', 0.07),
      stone(STONE_ARM, 'left-hand', 0.07),
      stone(STONE_HEAD, 'head', 0.11),
      {
        model: LIVING_EYES,
        on: 'head',
        placeAt: (seconds) =>
          (seconds >= PEEKS && seconds < LOOKS_AWAY) ||
          (seconds >= EYES_AGAIN && seconds < BOO)
            ? { x: 0, y: 0, z: 0 }
            : null,
      },
      carried(HORNS, 'head', { from: PETRIFIED + 0.05, to: LANDS + 0.1 }),
      wingTrack(1),
      wingTrack(-1),
      ...chunks,
      carried(SWORD, 'right-hand', {
        from: BOO - 0.08,
        to: BACK_ON_LEDGE + 0.05,
      }),
      ...PASSER_BY_TRACKS,
    ],
    bursts: [
      { at: 0.08, kind: 'dust', count: 14, from: [0, 1, 9], width: 26 },
      { at: PETRIFIED, kind: 'dust', count: 8, from: [0, 16, -5], width: 22 },
      {
        at: SHIVERS,
        kind: WONDER,
        count: 1,
        from: [VIEWPOINT + 1, 19, 9],
        width: 0,
      },
      { at: BOO, kind: RUBBLE, count: 20, from: [0, 22, -6], width: 14 },
      { at: BOO + 0.06, kind: VIOLET_SPARKS, count: 10, from: [-4, 26, 14] },
      {
        at: BOO + 0.06,
        kind: FRIGHT,
        count: 1,
        from: [DOORSTEP + 9, 31, 9],
        width: 0,
      },
      {
        at: BOO + 0.12,
        until: FLEES + 0.2,
        kind: 'sweat',
        count: 12,
        from: [DOORSTEP, 24, 10],
        width: 6,
      },
      ...[ARRIVES, GONE].map((at) => ({
        at: at - 0.05,
        kind: 'dust' as const,
        count: 5,
        from: [FAR, 4, 4] as const,
        width: 6,
      })),
      ...HAS.map((from, rank) => ({
        at: LAUGHS + 0.05 + rank * 0.24,
        kind: 'laugh' as const,
        count: 1,
        from,
        width: 0,
      })),
      { at: LANDS, kind: 'dust', count: 14, from: [0, 1, 9], width: 26 },
    ],
    shocks: [BOO + 0.07],
  },
};
