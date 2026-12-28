import {
  alternate,
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { ParticleKind } from '../../../../characters/animation/particles';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import { CROUCHED } from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  type Point,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import {
  CHEST,
  GEAR,
  INGOT,
  LAMP,
  LEVER,
  LEVER_FOOT,
  PILE,
  SIGNBOARD,
  SLIP_LETTERS,
  SLIP_PLACE,
  WORKS,
  WORKS_HEIGHT,
} from './willox79-props';

const IRON: ParticleKind = {
  shapes: ['shard', 'spark'],
  colors: [0xffffff, 0xb4bec9, 0x7f8c9b],
  size: [4, 6],
  life: [0.35, 0.6],
  speed: [34, 66],
  spread: 1.2,
  gravity: 95,
};
const IRON_GLINT: ParticleKind = {
  shapes: ['spark'],
  colors: [0xe6ecf2, 0x9fb0c2],
  size: [3, 5],
  life: [0.8, 1.4],
  speed: [6, 12],
  spread: 0.3,
  gravity: -3,
  wander: 1,
};

/** He has hopped aside: his works are there, with a red lamp. */
const HOPPED = 0.24;
const CALLED = 0.72;
const LEVER_SEEN = 0.86;
const REACHED = 1.02;
export const CLACK = 1.14;
/** The machine rumbles, and nothing comes out of it: he listens, up and down with impatience… */
const LISTENS = CLACK + 0.44;
const LISTENED = LISTENS + 0.62;
/** … looks into the chest, on tiptoe, and back at us… */
const PEEKS = LISTENED + 0.26;
const PEEKED = PEEKS + 0.68;
/** … then bends over, and does not move any more. */
const LEANS_IN = PEEKED + 0.44;
/** The very first ingot comes out, all alone. */
export const FIRST = LEANS_IN + 0.42;
const FLIGHT = 0.36;
export const FIRST_LANDS = FIRST + FLIGHT;
const IT_WORKS = FIRST_LANDS + 0.22;
/** It works, really: he shows it to us with both fists before he dances. */
export const DANCES = IT_WORKS + 0.44;
const DANCE_STEP = 0.23;
const DANCED = DANCES + 4 * DANCE_STEP;
export const OVERFLOW = DANCES + 0.74;
const ALL_DOWN = DANCED + 0.38;
/** The last ingot has rolled down, and he asks us: is it not a bit too much? */
const TOO_MUCH = ALL_DOWN + 0.24;
export const SIGN_LANDS = TOO_MUCH + 0.28;
const PRESENTED = SIGN_LANDS + 0.18;
const PUFFED_UP = PRESENTED + 0.32;
const GLANCED = PUFFED_UP + 0.18;
const BACK_TO_US = GLANCED + 0.18;
/** His smile fades: something was written there. */
export const DOUBLE_TAKE = BACK_TO_US + 0.3;
const READ = DOUBLE_TAKE + 0.56;
const HEAD_IN_HANDS = READ + 0.26;
/** « No, no, no. » */
const REFUSAL = 0.2;
const SHAKEN = HEAD_IN_HANDS + 3 * REFUSAL + 0.16;
const SHRUGGED = SHAKEN + 0.38;
export const TOSS = SHRUGGED + 0.04;
export const CAUGHT = TOSS + 0.52;
const OFFERED = CAUGHT + 0.36;
const SECONDS = OFFERED + 0.4;
const TIDY = SECONDS - 0.12;

/** He leaves the right of the stage to his works. */
const HOME = -12;
const WORKS_AT = { x: 12, y: 0, z: -3 };
const CHEST_AT = { x: 31.5, y: 0, z: 0 };
const SPOUT: Point = [25.5, 13, -1];
const CHIMNEY: Point = [WORKS_AT.x - 6, 30, -4];
/** Where his right hand is when he jumps for the ingot. */
const CATCHING_HAND: Point = [HOME - 10, 36, 2];

/** One alone, then more and more of them while he dances. */
const LEAVES = [
  FIRST,
  ...[0.16, 0.32, 0.44, 0.54, 0.63, 0.71, 0.79].map((after) => DANCES + after),
];

const CALLING: DrawnPose = {
  x: HOME,
  turn: -0.15,
  rightArm: [-0.1, -2.85],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [-0.28, 0, 0.08],
  bend: -0.12,
};
const WAVING: DrawnPose = { ...CALLING, rightArm: [-0.1, -2.6] };
/** « Come and see! »: the arm goes down, then up again. */
const BECKONING: DrawnPose = {
  ...CALLING,
  rightArm: [-0.6, -1.75],
  head: [-0.16, 0, -0.08],
  bend: 0.04,
};
/** Everybody is there: he looks at the lever, sideways. */
const EYEING: DrawnPose = {
  ...CALLING,
  turn: 0.35,
  rightArm: [-0.2, -0.5],
  leftArm: [-0.5, 0.35],
  head: [0.05, 0.65, 0.12],
  bend: 0.06,
};
const REACHING: DrawnPose = {
  x: HOME - 1,
  y: 2,
  turn: 1,
  rightArm: [-2.7, 0],
  leftArm: [-2.7, 0],
  rightLeg: [-0.4, 0],
  leftLeg: [0.35, 0],
  bend: -0.35,
  head: [-0.1, 0, 0],
};
const PULLING: DrawnPose = {
  x: HOME + 2,
  turn: 1,
  rightArm: [-0.75, 0],
  leftArm: [-0.75, 0],
  rightLeg: [-0.75, 0],
  leftLeg: [0.45, 0],
  bend: 0.7,
  head: [-0.3, 0, 0],
};
/** Is it working? An ear towards the machine, a hand behind it, his eyes on us. */
const LISTENING: DrawnPose = {
  x: HOME + 2,
  turn: 0.8,
  rightArm: [0.25, -0.3],
  leftArm: [-2.5, 0.35],
  rightLeg: [-0.3, -0.05],
  leftLeg: [0.3, 0.05],
  bend: 0.24,
  head: [-0.1, -0.7, -0.2],
};
/** Up on his toes, and the head nods: well? */
const IMPATIENT: DrawnPose = {
  ...LISTENING,
  y: 1.4,
  bend: 0.18,
  head: [0.06, -0.7, -0.3],
};
/** On tiptoe, to the chest: still empty. */
const PEEKING: DrawnPose = {
  ...LISTENING,
  y: 1.6,
  turn: 0.6,
  rightArm: [0.1, -0.5],
  leftArm: [0.1, 0.5],
  rightLeg: [0, -0.08],
  leftLeg: [0, 0.08],
  bend: -0.06,
  head: [0.12, 0.45, -0.1],
};
/** Nothing? His hands ask us. */
const WONDERING: DrawnPose = {
  ...PEEKING,
  y: 0,
  turn: 0.35,
  rightArm: [-0.45, -0.75],
  leftArm: [-0.45, 0.75],
  bend: 0.02,
  head: [0, -0.3, 0.24],
};
const LEANING_IN: DrawnPose = {
  ...LISTENING,
  rightArm: [0.55, -0.35],
  leftArm: [0.55, 0.35],
  bend: 0.42,
  head: [-0.25, 0.2, 0.34],
};
/** It spits something out: he hops back. */
const RECOILING: DrawnPose = {
  x: HOME,
  y: 3,
  turn: 0.65,
  rightArm: [-0.7, -0.95],
  leftArm: [-0.7, 0.95],
  rightLeg: [-0.4, -0.15],
  leftLeg: [0.2, 0.15],
  bend: -0.25,
  head: [-0.3, 0.2, 0],
};
/** His eyes go with the ingot, up to the chest. */
const FOLLOWING: DrawnPose = {
  ...RECOILING,
  y: 0,
  rightArm: [-0.35, -0.6],
  leftArm: [-0.35, 0.6],
  rightLeg: [-0.15, -0.15],
  leftLeg: [0.1, 0.15],
  bend: -0.1,
  head: [-0.35, 0.35, 0],
};
const LANDED_IN_CHEST: DrawnPose = {
  ...FOLLOWING,
  bend: 0.14,
  head: [0.15, 0.4, 0.1],
};
/** « It works! » */
const AMAZED: DrawnPose = {
  x: HOME,
  turn: 0.1,
  rightArm: [-0.9, -0.8],
  leftArm: [-0.9, 0.8],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
  bend: -0.16,
  head: [-0.3, 0, 0],
};
/** « Yes! »: both fists down, his eyes on the chest… */
const CLENCHING: DrawnPose = {
  x: HOME,
  turn: 0.3,
  rightArm: [-1.5, -0.25],
  leftArm: [-1.5, 0.25],
  rightLeg: [-0.15, -0.18],
  leftLeg: [-0.15, 0.18],
  bend: 0.24,
  head: [0.05, 0.5, 0.1],
};
/** … then up to us: « have you seen that? » */
const REJOICING: DrawnPose = {
  ...AMAZED,
  rightArm: [-0.5, -2.3],
  leftArm: [-0.5, 2.3],
  bend: -0.2,
  head: [-0.25, -0.1, -0.12],
};
const PUMPING: DrawnPose = {
  x: HOME,
  turn: 0.15,
  rightArm: [-0.2, -2.75],
  leftArm: [-0.9, 0.7],
  rightLeg: [-0.7, -0.3],
  leftLeg: [0, 0.2],
  head: [-0.2, 0.35, 0.2],
  y: 5,
  lean: -0.12,
};
const PUMPING_LEFT: DrawnPose = {
  ...PUMPING,
  rightArm: [-0.9, -0.7],
  leftArm: [-0.2, 2.75],
  rightLeg: [0, -0.2],
  leftLeg: [-0.7, 0.3],
  head: [-0.2, 0.35, -0.2],
  lean: 0.12,
};
const LANDING: DrawnPose = {
  ...PUMPING,
  rightArm: [-0.5, -1.6],
  leftArm: [-0.5, 1.6],
  rightLeg: [-0.3, -0.2],
  leftLeg: [-0.3, 0.2],
  bend: 0.25,
  y: 0,
  lean: 0,
};
/** The chest is full, and it goes on. */
const OVERWHELMED: DrawnPose = {
  x: HOME,
  turn: 0.45,
  rightArm: [-0.5, -1.3],
  leftArm: [-0.5, 1.2],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
  bend: -0.14,
  head: [0, 0.5, 0.1],
};
/** Down to the floor with the ingots that roll out of it. */
const DOWN_TO_THE_FLOOR: DrawnPose = {
  ...OVERWHELMED,
  rightArm: [-0.7, -0.9],
  leftArm: [-0.7, 0.85],
  bend: 0.12,
  head: [0.28, 0.6, -0.12],
};
const A_BIT_MUCH: DrawnPose = {
  ...DOWN_TO_THE_FLOOR,
  turn: 0.2,
  rightArm: [-0.45, -0.75],
  leftArm: [-0.45, 0.75],
  bend: 0.04,
  head: [0.02, -0.2, 0.22],
};
/** « Usine à faire terminée ! » */
const PRESENTING: DrawnPose = {
  x: HOME,
  turn: 0.1,
  rightArm: [0.3, -0.75],
  leftArm: [-0.25, 2.05],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
  head: [-0.25, -0.15, 0.08],
  bend: -0.12,
};
/** So proud of it, eyes closed to what is written. */
const PROUDER: DrawnPose = {
  ...PRESENTING,
  rightArm: [0.35, -0.95],
  leftArm: [-0.3, 2.2],
  head: [-0.42, -0.2, 0.16],
  bend: -0.28,
};
/** To the visitor, and his arm forgets what it was showing. */
const FADING: DrawnPose = {
  ...PRESENTING,
  rightArm: [0.15, -0.4],
  leftArm: [-0.2, 1.35],
  head: [0.05, 0, 0],
  bend: 0.02,
};
const GLANCING: DrawnPose = {
  ...PRESENTING,
  turn: 0.3,
  head: [-0.4, 0.95, 0.1],
  bend: 0.06,
};
const READING: DrawnPose = {
  ...PRESENTING,
  head: [-0.4, 1.15, 0.12],
  lean: -0.12,
  bend: 0.12,
};
const READING_CLOSER: DrawnPose = {
  ...READING,
  leftArm: [-0.2, 1.1],
  lean: -0.17,
  bend: 0.2,
  head: [-0.45, 1.2, 0.2],
};
/** From behind, with all his cape. */
const DISMAYED: DrawnPose = {
  x: HOME,
  turn: 2.55,
  rightArm: [-2.75, 0.32],
  leftArm: [-2.75, -0.32],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.4, 0, 0],
  bend: -0.12,
};
/** The whole of him says no: seen from behind, the head alone would not be enough. */
const REFUSING: DrawnPose = {
  ...DISMAYED,
  turn: 2.8,
  bend: 0.08,
  lean: 0.18,
  head: [-0.1, 0.7, 0.12],
};
const REFUSING_BACK: DrawnPose = {
  ...REFUSING,
  turn: 2.3,
  lean: -0.18,
  head: [-0.1, -0.7, -0.12],
};
/** « Bah ! »: from here on, he has made a whole turn. */
const SHRUGGING: DrawnPose = turned(
  {
    x: HOME,
    turn: -0.05,
    rightArm: [-0.75, -1],
    leftArm: [-0.75, 1],
    rightLeg: [0, -0.12],
    leftLeg: [0, 0.12],
    head: [-0.05, 0, 0.3],
    bend: -0.05,
  },
  1,
);
/** A clank above him: his arms are still wide open. */
const HEARING: DrawnPose = {
  ...SHRUGGING,
  rightArm: [-0.5, -0.8],
  leftArm: [-0.5, 0.8],
  head: [-0.6, 0.7, 0.1],
  bend: -0.2,
};
const CATCHING: DrawnPose = turned(
  {
    x: HOME,
    y: 7,
    turn: -0.2,
    rightArm: [-0.3, -2.75],
    leftArm: [0.2, 1.1],
    rightLeg: [-0.7, -0.1],
    leftLeg: [0.4, 0.1],
    head: [-0.45, -0.2, 0],
    bend: -0.15,
  },
  1,
);
const OFFERING: DrawnPose = turned(
  {
    x: HOME,
    turn: -0.45,
    rightArm: [-1.5, -0.35],
    leftArm: [-0.1, 2.05],
    rightLeg: [-0.4, -0.15],
    leftLeg: [0.35, 0.15],
    head: [-0.15, 0.4, 0.1],
    bend: 0.08,
    size: 1.08,
  },
  1,
);

/** One beat for each fist, higher and higher. */
function dance(from: number, beats: number, step: number): Keyframe[] {
  return Array.from({ length: beats }, (_, beat): Keyframe[] => [
    {
      at: from + (beat + 0.5) * step,
      pose: beat % 2 === 0 ? PUMPING : PUMPING_LEFT,
    },
    { at: from + (beat + 1) * step, pose: LANDING, ease: 'drop' },
  ]).flat();
}

/** The first ingot is alone at the bottom: one sees the heap from the second one on. */
const PILE_FROM = DANCES + 0.16 + FLIGHT;

/** How much the works shake: more and more until the first ingot, then at each of them. */
function effort(seconds: number): number {
  const rumbling =
    seconds < FIRST ? progress(seconds, CLACK, FIRST, 'drop') * 0.7 : 0;
  return Math.max(rumbling, ...LEAVES.map((at) => pulse(seconds, at, 0.09)));
}

function worksSize(seconds: number): number {
  return (
    sizeBetween(seconds, 0, TIDY) *
    (1 + effort(seconds) * 0.07 - pulse(seconds, SIGN_LANDS, 0.12) * 0.07)
  );
}

/** What is fixed on the works moves with them. */
function onWorks(
  model: PropModel,
  [right, up, front]: Point,
  more: (seconds: number) => Partial<PropPlace> = () => ({}),
): PropTrack {
  return {
    model,
    placeAt: (seconds) => {
      const size = worksSize(seconds);
      return {
        x: WORKS_AT.x + right * size,
        y: WORKS_AT.y + up * size,
        z: WORKS_AT.z + front * size,
        size,
        ...more(seconds),
      };
    },
  };
}

const GEAR_STOPS = SIGN_LANDS + 0.3;
/** It creaks, turns faster and faster until the chest is full, then slows down under the signboard. */
function gearTurns(seconds: number): number {
  const slowing = 1 - progress(seconds, OVERFLOW, GEAR_STOPS, 'linear');
  return (
    progress(seconds, CLACK, OVERFLOW, 'drop') * 6.1 + (1 - slowing ** 2) * 1.8
  );
}

/** There only between two moments, on its way from one point to another. */
function flying(
  from: Point,
  to: Point,
  {
    leaves,
    lands,
    height,
    turns,
    size = 1,
    stays = lands,
  }: {
    leaves: number;
    lands: number;
    height: number;
    turns: number;
    size?: number;
    stays?: number;
  },
): PropTrack {
  return {
    model: INGOT,
    placeAt: (seconds) => {
      if (seconds < leaves || seconds >= stays) {
        return null;
      }
      const part = progress(seconds, leaves, lands, 'linear');
      const leaving = stays > lands ? progress(seconds, stays - 0.2, stays) : 0;
      return {
        x: mix(from[0], to[0], part),
        y: mix(from[1], to[1], part) + arc(seconds, leaves, lands) * height,
        z: mix(from[2], to[2], part),
        spin: -part * turns * 2 * Math.PI,
        size: size * (1 - leaving),
      };
    },
  };
}

/** It comes down from above the stage, and its feet hit the roof. */
function signAt(seconds: number): PropPlace | null {
  if (seconds < SIGN_LANDS - 0.26) {
    return null;
  }
  const falling = 1 - progress(seconds, SIGN_LANDS - 0.26, SIGN_LANDS, 'drop');
  const since = Math.max(0, seconds - SIGN_LANDS);
  const wobble = Math.exp(-since * 9) * Math.sin(since * 32);
  return {
    x: 21.5,
    y: WORKS_HEIGHT + falling * 36 + arc(since, 0, 0.16) * 2,
    z: 1,
    spin: falling * 0.14 + wobble * 0.09,
    size: 1 - progress(seconds, TIDY - 0.2, TIDY),
  };
}

/** The two letters too many jump, just when he sees them. */
function slipAt(seconds: number): PropPlace | null {
  const sign = signAt(seconds);
  if (!sign) {
    return null;
  }
  const { spin = 0, size = 1 } = sign;
  const jumping = Math.max(
    pulse(seconds, DOUBLE_TAKE + 0.15, 0.13),
    pulse(seconds, DOUBLE_TAKE + 0.41, 0.13),
  );
  const seen = progress(seconds, DOUBLE_TAKE + 0.02, DOUBLE_TAKE + 0.14);
  const [cos, sin] = [Math.cos(spin), Math.sin(spin)];
  return {
    x: sign.x + (SLIP_PLACE.x * cos - SLIP_PLACE.y * sin) * size,
    y: sign.y + (SLIP_PLACE.x * sin + SLIP_PLACE.y * cos) * size,
    z: sign.z + SLIP_PLACE.z + jumping * 3,
    spin: spin + jumping * 0.12,
    size: size * (1 + jumping * 0.28),
    shade: seen * 0.999,
  };
}

/**
 * The new gestures are drawn at their own speed; only what must be read or understood is held. Nothing is held while
 * the gear turns or an ingot flies.
 */
const TIMING: StoryTiming = {
  beats: [
    { name: 'hops-aside', until: HOPPED, lasts: 0.3 },
    { name: 'calls', until: CALLED, lasts: 0.8 },
    { name: 'eyes-the-lever', until: LEVER_SEEN, lasts: 0.2, hold: 0.32 },
    { name: 'reaches', until: REACHED, lasts: 0.26, hold: 0.1 },
    { name: 'pulls', until: CLACK, lasts: 0.1, hold: 0.1 },
    { name: 'listens', until: LISTENED },
    { name: 'looks-for-it', until: PEEKED },
    { name: 'leans-in', until: FIRST },
    { name: 'first-ingot', until: FIRST_LANDS, lasts: 0.45 },
    { name: 'it-works', until: IT_WORKS, lasts: 0.3 },
    { name: 'rejoices', until: DANCES },
    { name: 'dances', until: DANCED },
    { name: 'too-much', until: TOO_MUCH },
    { name: 'signboard', until: PRESENTED },
    { name: 'so-proud', until: PUFFED_UP, hold: 0.25 },
    { name: 'glances', until: GLANCED, lasts: 0.16, hold: 0.1 },
    { name: 'back-to-us', until: BACK_TO_US, lasts: 0.16 },
    { name: 'silence', until: DOUBLE_TAKE, hold: 0.15 },
    { name: 'reads-it', until: READ, lasts: 0.6, hold: 0.35 },
    { name: 'head-in-hands', until: HEAD_IN_HANDS },
    { name: 'oh-no', until: SHAKEN },
    { name: 'oh-well', until: SHRUGGED, lasts: 0.4, hold: 0.4 },
    { name: 'clank', until: CAUGHT, lasts: 0.62 },
    { name: 'offers', until: OFFERED, hold: 0.55 },
    { name: 'leaves', until: SECONDS, lasts: 0.36 },
  ],
};

/**
 * On 1 July 2019, he opens a public iron farm near the spawn: « Quelqu’un avait demandé du fer ? Usine à faire
 * terminée ! ». mumix_ does not miss the slip (« fer » is iron, « faire » is to do), and the name stays: fiches c076
 * and oubliee-usine-a-fer.
 */
export const STORY: CharacterStory = {
  aura: IRON_GLINT,
  animation: {
    caption:
      'Il ouvre l’«\u00a0usine\u00a0à\u00a0faire\u00a0»\u00a0: du fer pour tous, 2019',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: [
      { at: 0, pose: {} },
      { at: 0.13, pose: { ...CALLING, y: 3.5 }, ease: 'snap' },
      { at: HOPPED, pose: CALLING, ease: 'drop' },
      ...alternate([BECKONING, WAVING], {
        from: HOPPED + 0.12,
        step: 0.12,
        count: 4,
      }),
      { at: LEVER_SEEN, pose: EYEING },
      { at: REACHED, pose: REACHING },
      { at: CLACK, pose: PULLING, ease: 'drop' },
      { at: CLACK + 0.06, pose: { ...PULLING, bend: 0.84 } },
      { at: CLACK + 0.14, pose: PULLING },
      { at: LISTENS, pose: LISTENING },
      ...alternate([IMPATIENT, LISTENING], {
        from: LISTENS + 0.12,
        step: 0.12,
        count: 4,
      }),
      { at: LISTENED, pose: LISTENING },
      { at: PEEKS, pose: PEEKING },
      { at: PEEKS + 0.16, pose: { ...PEEKING, head: [0.2, 0.6, 0.08] } },
      { at: PEEKED - 0.26, pose: WONDERING },
      {
        at: PEEKED,
        pose: { ...WONDERING, bend: -0.04, head: [-0.08, -0.3, 0.34] },
      },
      { at: LEANS_IN, pose: LEANING_IN },
      { at: FIRST, pose: { ...LEANING_IN, bend: 0.5 } },
      { at: FIRST + 0.08, pose: RECOILING, ease: 'snap' },
      { at: FIRST + 0.18, pose: FOLLOWING, ease: 'drop' },
      { at: FIRST_LANDS, pose: LANDED_IN_CHEST },
      { at: FIRST_LANDS + 0.06, pose: LANDED_IN_CHEST },
      { at: IT_WORKS - 0.08, pose: { ...AMAZED, y: 4 }, ease: 'snap' },
      { at: IT_WORKS, pose: AMAZED, ease: 'drop' },
      { at: IT_WORKS + 0.1, pose: CLENCHING },
      { at: IT_WORKS + 0.16, pose: CLENCHING },
      { at: IT_WORKS + 0.27, pose: REJOICING, ease: 'snap' },
      { at: DANCES - 0.08, pose: { ...REJOICING, bend: -0.24 } },
      { at: DANCES, pose: LANDING },
      ...dance(DANCES, 4, DANCE_STEP),
      { at: DANCED + 0.08, pose: { ...OVERWHELMED, y: 2.5 }, ease: 'snap' },
      { at: DANCED + 0.14, pose: OVERWHELMED, ease: 'drop' },
      { at: ALL_DOWN, pose: DOWN_TO_THE_FLOOR },
      { at: ALL_DOWN + 0.14, pose: A_BIT_MUCH },
      { at: TOO_MUCH, pose: A_BIT_MUCH },
      { at: SIGN_LANDS - 0.08, pose: PRESENTING, ease: 'snap' },
      { at: SIGN_LANDS, pose: PRESENTING },
      { at: SIGN_LANDS + 0.09, pose: { ...PRESENTING, y: 2.5 } },
      { at: PRESENTED, pose: PRESENTING, ease: 'drop' },
      { at: PUFFED_UP, pose: PROUDER },
      // A glance, back to the visitor… and then he reads it
      { at: GLANCED, pose: GLANCING },
      { at: BACK_TO_US, pose: PRESENTING },
      { at: BACK_TO_US + 0.1, pose: PRESENTING },
      { at: DOUBLE_TAKE, pose: FADING },
      { at: DOUBLE_TAKE + 0.1, pose: READING, ease: 'snap' },
      { at: DOUBLE_TAKE + 0.2, pose: READING },
      { at: READ, pose: READING_CLOSER },
      { at: READ + 0.16, pose: { ...DISMAYED, y: 5 } },
      {
        at: HEAD_IN_HANDS,
        pose: REFUSING_BACK,
        ease: 'drop',
      },
      ...alternate([REFUSING, REFUSING_BACK], {
        from: HEAD_IN_HANDS + REFUSAL,
        step: REFUSAL,
        count: 3,
      }),
      { at: SHAKEN, pose: { ...DISMAYED, bend: 0.2, head: [0.3, 0, 0] } },
      // He turns on himself in one hop
      {
        at: SHAKEN + 0.12,
        pose: { ...SHRUGGING, turn: 4.7, y: 4, bend: -0.1 },
        ease: 'linear',
      },
      { at: SHAKEN + 0.24, pose: SHRUGGING, ease: 'linear' },
      {
        at: SHRUGGED,
        pose: { ...SHRUGGING, y: 0.8, head: [-0.05, 0, 0.36] },
      },
      { at: TOSS, pose: SHRUGGING },
      { at: TOSS + 0.12, pose: HEARING, ease: 'snap' },
      { at: TOSS + 0.2, pose: HEARING },
      {
        at: TOSS + 0.36,
        pose: { ...SHRUGGING, ...CROUCHED, head: [-0.5, 0, 0] },
      },
      { at: CAUGHT, pose: CATCHING, ease: 'snap' },
      { at: CAUGHT + 0.14, pose: { ...OFFERING, bend: 0.3 }, ease: 'drop' },
      { at: CAUGHT + 0.26, pose: { ...OFFERING, y: 1 } },
      { at: OFFERED, pose: OFFERING },
      { at: SECONDS, pose: OFFERING },
    ],
    props: [
      onWorks(WORKS, [0, 0, 0], (seconds) => ({
        spin: effort(seconds) * Math.sin(seconds * 70) * 0.03,
      })),
      onWorks(GEAR, [0, 8, 7], (seconds) => ({
        spin: -gearTurns(seconds) * 2 * Math.PI,
      })),
      onWorks(LAMP, [6, 17.6, 6.2], (seconds) => ({
        shade: seconds < CLACK ? 0 : 0.999,
      })),
      onWorks(LEVER_FOOT, [-10, 13, 1]),
      onWorks(LEVER, [-11, 13, 1], (seconds) => ({
        spin: mix(0.35, 2.6, progress(seconds, CLACK - 0.1, CLACK, 'drop')),
      })),
      standing(CHEST, { from: 0.04, to: TIDY }, CHEST_AT),
      {
        model: PILE,
        placeAt: (seconds) => ({
          ...CHEST_AT,
          y: 1 + progress(seconds, PILE_FROM, OVERFLOW + 0.1) * 5,
          size:
            progress(seconds, PILE_FROM - 0.05, PILE_FROM) -
            progress(seconds, TIDY - 0.2, TIDY),
        }),
      },
      ...LEAVES.map((leaves, rank) =>
        flying(SPOUT, [CHEST_AT.x + (rank % 3) - 1, 7, 0], {
          leaves,
          lands: leaves + FLIGHT,
          height: 14 + (rank % 3) * 3,
          turns: 1,
        }),
      ),
      // Too much iron for one chest: a small heap in front of it, above the plaque of the page
      ...(
        [
          [20, 0, 8],
          [27.5, 0, 8],
          [23.6, 2.6, 8],
        ] as const
      ).map((to, rank) =>
        flying([CHEST_AT.x, 12, 1], to, {
          leaves: OVERFLOW + rank * 0.09,
          lands: OVERFLOW + 0.4 + rank * 0.09,
          height: 14,
          turns: rank === 0 ? -1 : 1,
          stays: TIDY,
        }),
      ),
      { model: SIGNBOARD, placeAt: signAt },
      { model: SLIP_LETTERS, placeAt: slipAt },
      flying(CHIMNEY, CATCHING_HAND, {
        leaves: TOSS,
        lands: CAUGHT,
        height: 18,
        turns: -1,
        size: 1.5,
      }),
      {
        ...carried(INGOT, 'right-hand', { from: 0, to: TIDY }),
        placeAt: (seconds) =>
          seconds < CAUGHT
            ? null
            : {
                x: 0,
                y: 0,
                z: 1,
                roll: Math.PI / 2,
                size: 1.5 * (1 - progress(seconds, TIDY - 0.2, TIDY)),
              },
      },
    ],
    bursts: [
      { at: CLACK, kind: 'dust', count: 10, from: [HOME + 4, 1, 6], width: 14 },
      {
        at: CLACK + 0.04,
        until: DANCED + 0.2,
        kind: 'smoke',
        count: 14,
        from: [CHIMNEY[0], CHIMNEY[1] + 2, CHIMNEY[2]],
        width: 3,
      },
      {
        at: OVERFLOW,
        until: OVERFLOW + 0.1,
        kind: IRON,
        count: 16,
        from: [CHEST_AT.x, 12, 3],
        width: 10,
      },
      // On both sides of what is written, and behind it
      { at: SIGN_LANDS, kind: 'dust', count: 7, from: [3, 21, -8], width: 5 },
      { at: SIGN_LANDS, kind: 'dust', count: 7, from: [36, 21, -8], width: 5 },
      { at: TOSS, kind: 'smoke', count: 5, from: CHIMNEY, width: 3 },
      { at: CAUGHT, kind: IRON, count: 12, from: CATCHING_HAND, width: 4 },
      {
        at: CAUGHT + 0.14,
        kind: 'confetti',
        count: 22,
        from: [HOME, 24, -8],
        width: 22,
      },
    ],
    shocks: [CLACK, SIGN_LANDS],
  },
};
