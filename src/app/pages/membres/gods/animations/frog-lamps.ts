import {
  CharacterAnimation,
  PropTrack,
} from '../../../../characters/animation/story';
import { Keyframe, progress } from '../../../../characters/animation/keyframes';
import { clamp, DrawnPose, mix } from '../../../../characters/animation/pose';
import { PropModel } from '../../../../characters/animation/prop-model';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { arc } from '../../../../characters/animation/toolbox/timing';
import { FROG, OCHRE_LAMP, GREEN_LAMP, VIOLET_LAMP } from './frog-lamps-props';

/** There is a frog at his feet. */
const NOTICED = 0.24;
const HOPS = 0.36;
const HOPPED = 0.78;
/** Hm. It did that… could I? */
const PONDERED = 1.02;
/** Two little taps on his chin. */
const TAP = 0.24;
const TAPPED = PONDERED + TAP * 2;
const GLANCED = 1.68;
/** Me? */
const WONDERED = 1.88;
const DECIDED = 2.06;
const NODDED = 2.41;
/** He starts back a little, and only comes back once they have landed: there is room for two frogs. */
const ASIDE = -5;
/** Two frogs, side by side. */
const SQUATTED = 2.61;
const BOUNCED = 2.86;
const COILED = 3;
const LEAPT = 3.3;
const THUD = 3.56;
const SETTLED = 3.68;
/** The lamps have come out of the sky, one after the other. */
const LOOKED_UP = 3.94;
const READY = 4.12;
const FIRST_THROW = 4.2;
/** Once around, each lamp has been in both hands: from there, all three go up, higher than ever. */
const LAST_THROW = 5.82;
const WOUND_UP = 5.94;
const PEAKED = 6.24;
/** They start to come down, and think better of it. */
const ALL_UP = 6.39;
/** He asks the frog. It hops, and once it is back on the ground, they fall. */
const WAITED = 6.49;
const SHRUGGED = 6.67;
const ASKED = 6.77;
const ANSWERED = 7.19;
const FALL = 0.2;
const FALL_STEP = 0.13;
const FALLEN = ANSWERED + FALL + FALL_STEP * 2;
const PRESENTED = 7.87;
const BOWED = 8.13;
const RISEN = 8.37;
const GONE = 8.63;
const SECONDS = 8.68;

const FACING_IT: DrawnPose = {
  x: ASIDE,
  rightArm: [0.1, -0.5],
  leftArm: [0.1, 0.55],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  turn: 0.15,
  bend: 0.12,
  head: [0.2, 0.5, 0],
};
/** His eyes follow it up. */
const FOLLOWING: DrawnPose = {
  ...FACING_IT,
  bend: -0.05,
  head: [-0.05, 0.55, 0],
};
const WATCHING: DrawnPose = {
  ...FACING_IT,
  rightArm: [0.15, -0.25],
  leftArm: [0.15, 0.3],
  bend: 0.24,
  head: [0.15, 0.5, 0.1],
};
/** A hand on his chin, his head on one side. */
const PONDERING: DrawnPose = {
  x: ASIDE,
  rightArm: [-2.05, 0.5],
  leftArm: [-0.95, -0.75],
  turn: -0.3,
  head: [0, 0.3, 0.25],
};
/** His eyes in the air: he sees himself doing it. */
const IMAGINING: DrawnPose = { ...PONDERING, head: [-0.25, 0.1, 0.2] };
const TAPPING: DrawnPose = {
  ...IMAGINING,
  rightArm: [-1.62, 0.3],
  head: [-0.17, 0.1, 0.2],
};
/** Back to the frog, from the corner of his eye. */
const GLANCING: DrawnPose = { ...PONDERING, turn: -0.15, head: [0.15, 0.8, 0] };
/** To the visitor, his hands open: « Me? » */
const WONDERING: DrawnPose = {
  x: ASIDE,
  rightArm: [-0.8, -0.75],
  leftArm: [-0.8, 0.6],
  bend: -0.06,
  head: [0.05, 0, 0.3],
};
/** One finger up: that must be how. */
const DECIDING: DrawnPose = {
  x: ASIDE,
  y: 0.8,
  rightArm: [-2.75, -0.3],
  leftArm: [-0.3, 0.25],
  bend: -0.12,
  head: [-0.15, 0.1, -0.22],
};
/** « Yes, yes. » */
const NODDING: DrawnPose = {
  x: ASIDE,
  rightArm: [-1.5, -0.1],
  leftArm: [-0.3, 0.2],
  bend: 0.1,
  head: [0.42, 0.05, 0],
};
const NODDED_ONCE: DrawnPose = {
  ...NODDING,
  rightArm: [-0.8, 0],
  bend: 0.02,
  head: [-0.12, 0.05, 0],
};
const NODDED_TWICE: DrawnPose = {
  ...NODDING,
  rightArm: [-0.5, 0.1],
  leftArm: [-0.5, -0.1],
  bend: 0.22,
  head: [0.25, 0.1, 0],
};
const CROUCHED: DrawnPose = {
  rightLeg: [-0.75, -0.85],
  leftLeg: [-0.75, 0.85],
  rightArm: [-0.75, 0.25],
  leftArm: [-0.75, -0.25],
  bend: 0.55,
  head: [-0.5, 0, 0],
};
/** « Like this? » */
const LIKE_A_FROG: DrawnPose = {
  ...CROUCHED,
  x: ASIDE,
  head: [-0.35, 0.75, 0.1],
};
/** He tries it on his thighs. */
const BOUNCING: DrawnPose = {
  ...LIKE_A_FROG,
  y: 1,
  rightArm: [-0.62, 0.15],
  leftArm: [-0.62, -0.15],
  bend: 0.4,
};
const COILING: DrawnPose = {
  ...CROUCHED,
  x: ASIDE,
  rightLeg: [-0.95, -0.95],
  leftLeg: [-0.95, 0.95],
  rightArm: [0.2, -0.35],
  leftArm: [0.2, 0.35],
  bend: 0.75,
};
const LEAPING: DrawnPose = {
  x: ASIDE,
  y: 13,
  rightLeg: [0.35, -0.75],
  leftLeg: [0.35, 0.75],
  rightArm: [-1.2, -2.1],
  leftArm: [-1.2, 2.1],
  head: [-0.3, 0, 0],
};
/** A little step back to his place, his eyes already in the sky. */
const STEPPING: DrawnPose = {
  x: ASIDE / 2,
  y: 1.4,
  rightArm: [-0.4, -0.35],
  leftArm: [-0.4, 0.35],
  rightLeg: [0.1, -0.1],
  leftLeg: [-0.35, 0.35],
  turn: -0.3,
  bend: 0.15,
  head: [-0.6, 0.1, 0],
};
const AMAZED: DrawnPose = {
  rightArm: [-0.35, -0.8],
  leftArm: [-0.35, 0.8],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  turn: -0.6,
  bend: -0.22,
  head: [-0.75, 0.1, 0],
};
/** His hands are open: they will come down. */
const WAITING: DrawnPose = {
  rightArm: [-1.35, -0.5],
  leftArm: [-1.35, 0.5],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  turn: -0.6,
  bend: -0.2,
  head: [-0.8, 0.1, 0],
};
/** All three at once: down with them first. */
const WINDING_UP: DrawnPose = {
  rightArm: [-0.7, -0.62],
  leftArm: [-0.7, 0.62],
  rightLeg: [-0.4, -0.35],
  leftLeg: [-0.4, 0.35],
  bend: 0.3,
  head: [-0.55, 0, 0],
};
const THROWING: DrawnPose = {
  ...WAITING,
  y: 3,
  rightArm: [-2.75, -0.35],
  leftArm: [-2.75, 0.35],
  turn: -0.2,
  bend: -0.12,
};
/** To the frog, his palms open: « Well? » */
const ASKING: DrawnPose = {
  rightArm: [-0.75, -0.55],
  leftArm: [-0.75, 0.7],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  turn: 0.25,
  bend: 0.12,
  head: [0.2, 0.6, 0.15],
};
const SHRUGGING: DrawnPose = {
  ...ASKING,
  y: 1.2,
  rightArm: [-1.05, -1],
  leftArm: [-1.05, 1.1],
  bend: -0.02,
  head: [0.1, 0.6, 0.3],
};
/** It hops right under his nose. */
const STARTLED: DrawnPose = {
  ...ASKING,
  rightArm: [-1, -0.8],
  leftArm: [-1, 0.95],
  bend: -0.14,
  head: [-0.05, 0.65, 0],
};
const OFFERING: DrawnPose = {
  rightArm: [-1.5, -0.75],
  leftArm: [-1.5, 0.75],
  bend: 0.6,
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [-0.35, 0, 0],
};
/** The lamps land in front of him: each one makes him start. */
const JOLTED: DrawnPose = {
  ...OFFERING,
  rightArm: [-1.3, -0.9],
  leftArm: [-1.3, 0.9],
  bend: -0.05,
  head: [0.3, -0.35, 0],
};
const PRESENTING: DrawnPose = {
  ...OFFERING,
  bend: 0.08,
  head: [-0.08, 0, 0.12],
};

const TIMING: StoryTiming = {
  beats: [
    { name: 'a-frog', until: NOTICED, hold: 0.3 },
    { name: 'it-hops', until: HOPPED, lasts: 0.55, hold: 0.25 },
    { name: 'ponders', until: PONDERED, lasts: 0.3, hold: 0.3 },
    { name: 'taps-his-chin', until: TAPPED, lasts: 0.7, hold: 0.25 },
    { name: 'glances', until: GLANCED, hold: 0.3 },
    { name: 'wonders', until: WONDERED, hold: 0.3 },
    { name: 'decides', until: DECIDED, hold: 0.15 },
    { name: 'why-not', until: NODDED },
    { name: 'like-a-frog', until: SQUATTED, lasts: 0.2 },
    { name: 'tries-it', until: BOUNCED, hold: 0.25 },
    { name: 'coils', until: COILED, lasts: 0.16, hold: 0.1 },
    { name: 'leaps', until: THUD },
    { name: 'lands', until: SETTLED },
    { name: 'lamps', until: LOOKED_UP, lasts: 0.34, hold: 0.4 },
    { name: 'gets-ready', until: FIRST_THROW, lasts: 0.3 },
    { name: 'juggles', until: LAST_THROW, lasts: 1.95 },
    { name: 'winds-up', until: WOUND_UP },
    { name: 'throws-them-high', until: PEAKED },
    { name: 'they-hang', until: ALL_UP },
    { name: 'nothing-comes', until: WAITED, hold: 0.45 },
    { name: 'asks-the-frog', until: ASKED, hold: 0.35 },
    { name: 'it-answers', until: ANSWERED },
    { name: 'they-fall', until: FALLEN },
    { name: 'here-you-are', until: PRESENTED, lasts: 0.28, hold: 0.55 },
    { name: 'bows', until: BOWED, lasts: 0.3, hold: 0.3 },
    { name: 'rises', until: RISEN },
  ],
};

/** From one hand to the other, and the part of it that a lamp spends in the first one. */
const FLIGHT = 0.54;
const HOLD = 0.3;
const LAMPS = 3;
/** A hand is given a lamp every two thirds of a flight: the other one has its turn in between. */
const HAND_CYCLE = (FLIGHT * 2) / LAMPS;
const HAND_HOLD = (FLIGHT * HOLD) / HAND_CYCLE;
/** Over his head, and beside his face: it stays in sight. */
const PEAK = 44;
const LAMP_SIZE = 0.7;
const SHOULDER = { x: 5, y: 22 };
const ARM = 10;
const ELBOWS_OUT = 0.62;

const FRAME = 0.04;
const FRAMES = Math.floor((LAST_THROW - FIRST_THROW) / FRAME) + 1;

/** Of the screen: his right hand is on the left. */
type Side = -1 | 1;

/** How far forward an arm is: high when it catches and when it throws, low in between. */
function armAt(seconds: number, side: Side): number {
  const since = seconds - FIRST_THROW - (side === 1 ? HAND_CYCLE / 2 : 0);
  const part = (((since / HAND_CYCLE) % 1) + 1) % 1;
  const dip =
    part < HAND_HOLD
      ? Math.sin((part / HAND_HOLD) * Math.PI)
      : 0.4 * Math.sin(((part - HAND_HOLD) / (1 - HAND_HOLD)) * Math.PI);
  return mix(-1.6, -0.9, dip);
}

/** Where this arm brings the lamp that it holds. */
function handAt(seconds: number, side: Side) {
  const forward = armAt(seconds, side);
  const reach = ARM * Math.cos(ELBOWS_OUT);
  return {
    x: side * (SHOULDER.x + 1 + ARM * Math.sin(ELBOWS_OUT)),
    y: SHOULDER.y + 1 - reach * Math.cos(forward),
    z: -reach * Math.sin(forward),
  };
}

function juggling(seconds: number): Keyframe {
  const swing = Math.sin(((seconds - FIRST_THROW) * 2 * Math.PI) / HAND_CYCLE);
  /** Look, without looking! */
  const isProud =
    progress(seconds, FIRST_THROW + 0.6, FIRST_THROW + 0.72) -
    progress(seconds, FIRST_THROW + 1.15, FIRST_THROW + 1.27);
  return {
    at: seconds,
    pose: {
      rightArm: [armAt(seconds, -1), -ELBOWS_OUT],
      leftArm: [armAt(seconds, 1), ELBOWS_OUT],
      rightLeg: [0, -0.15],
      leftLeg: [0, 0.15],
      head: [
        mix(-0.3, 0.02, isProud),
        swing * mix(0.2, 0.05, isProud),
        0.2 * isProud,
      ],
    },
    ease: 'linear',
  };
}

/** Held, then thrown over his head to the other hand. */
function flown(seconds: number, rank: number) {
  const flights = (seconds - FIRST_THROW) / FLIGHT + rank / LAMPS;
  const part = flights - Math.floor(flights);
  const from: Side = (Math.floor(flights) + rank) % 2 === 0 ? -1 : 1;
  if (part < HOLD) {
    return handAt(seconds, from);
  }
  const flying = (part - HOLD) / (1 - HOLD);
  const hand = handAt(FIRST_THROW + (from === 1 ? HAND_CYCLE / 2 : 0), from);
  const height = 4 * flying * (1 - flying);
  return {
    x: mix(hand.x, -hand.x, flying),
    y: mix(hand.y, PEAK, height),
    z: mix(hand.z, 1, height),
  };
}

/** From left to right, once he has juggled: each one goes up on its own side, without passing before his face. */
const LAST_SLOTS = [2, 0, 1];

function skyOf(slot: number) {
  return { x: (slot - 1) * 8, y: PEAK + (slot === 1 ? 2 : 0), z: 1 };
}
/** Higher than all that he has juggled, before they come to rest: the frame ends just above. */
const HIGHEST = PEAK + 5;

/** In his hands when he bends; the middle one, which he had just thrown, is still above his head. */
function scoopOf(slot: number) {
  return slot === 1
    ? { x: 0, y: 38, z: 3 }
    : { x: (slot - 1) * 11.8, y: 15, z: 6.5 };
}

/** In front of the visitor. */
function frontOf(slot: number) {
  return { x: (slot - 1) * 10, y: slot === 1 ? 11 : 16, z: 14 };
}

/**
 * The three lamps come out of the sky, cross in the air, stay up there too long, then drop in front of the visitor, one
 * after the other.
 */
function juggled(model: PropModel, rank: number): PropTrack {
  const shownAt = THUD + rank * 0.09;
  const slot = LAST_SLOTS[rank];
  const lands = ANSWERED + FALL + slot * FALL_STEP;
  const sky = skyOf(rank);
  const lastSky = skyOf(slot);
  const scoop = scoopOf(slot);
  const front = frontOf(slot);
  return {
    model,
    placeAt: (seconds, onScreen = seconds) => {
      if (seconds < shownAt) {
        return null;
      }
      const flight = flown(clamp(seconds, FIRST_THROW, LAST_THROW), rank);
      const start = progress(seconds, LOOKED_UP, FIRST_THROW);
      // Thrown: fast at first, then slower and slower
      const up = 1 - (1 - progress(seconds, WOUND_UP, PEAKED, 'linear')) ** 2;
      const scooped = progress(seconds, LAST_THROW, WOUND_UP);
      const above =
        (HIGHEST - lastSky.y) * (1 - progress(seconds, PEAKED, ALL_UP));
      const down = progress(seconds, lands - FALL, lands, 'drop');
      const forward = progress(seconds, lands - FALL, lands, 'linear');
      const bounce = arc(seconds, lands, lands + 0.16) * 2.5;
      const floating = 1 - start + up;
      const along = (axis: 'x' | 'y' | 'z', fallen: number) =>
        mix(
          mix(
            mix(mix(sky[axis], flight[axis], start), scoop[axis], scooped),
            lastSky[axis] + (axis === 'y' ? above : 0),
            up,
          ),
          front[axis],
          fallen,
        );
      return {
        x: along('x', forward),
        y:
          along('y', down) +
          bounce +
          Math.sin(onScreen * 5 + rank * 2) * 0.7 * floating,
        z: along('z', forward),
        turn: onScreen * 2.4 + rank,
        size:
          LAMP_SIZE *
          (progress(seconds, shownAt, shownAt + 0.16, 'snap') -
            progress(seconds, RISEN, GONE - 0.05)),
      };
    },
  };
}

/** Never in the air while the drawing is held. It hops when he watches it, leaps with him, keeps time while he juggles, and is very proud of the shop. */
const FROG_HOPS: readonly { from: number; height: number; lasts?: number }[] = [
  { from: HOPS, height: 8 },
  { from: COILED + 0.06, height: 10 },
  { from: FIRST_THROW + 0.25, height: 4 },
  { from: FIRST_THROW + 0.85, height: 4 },
  { from: ASKED, height: 8 },
  { from: PRESENTED, height: 4, lasts: BOWED - PRESENTED },
];
const HOP = 0.42;

function frogAt(seconds: number, onScreen = seconds) {
  const height = FROG_HOPS.reduce(
    (sum, { from, height, lasts = HOP }) =>
      sum + arc(seconds, from, from + lasts) * height,
    0,
  );
  // They look at each other: when he crouches, and when he asks
  const towardsHim =
    progress(seconds, NODDED, SQUATTED) -
    progress(seconds, BOUNCED, COILED) +
    progress(seconds, WAITED, ASKED) -
    progress(seconds, ANSWERED, FALLEN);
  const croak = Math.max(0, Math.sin(onScreen * 8)) * 0.05;
  return {
    x: 13.5,
    y: height,
    z: 0,
    turn: mix(-0.35, -0.95, towardsHim),
    size:
      (progress(seconds, 0.02, 0.22, 'snap') -
        progress(seconds, RISEN, GONE - 0.05)) *
      (1 + croak),
  };
}

/** On 15 July 2024, he opens a shop shaped like a frog, that sells froglights: fiche c324. */
export const FROG_LAMPS: CharacterAnimation = {
  caption: 'Gremouille & Luciole, la boutique-grenouille, 2024',
  seconds: SECONDS,
  timing: TIMING,
  zoom: 1.08,
  frames: [
    { at: 0, pose: {} },
    { at: 0.12, pose: { ...FACING_IT, x: ASIDE / 2, y: 2.5, bend: -0.1 } },
    { at: NOTICED, pose: FACING_IT, ease: 'drop' },
    { at: HOPS, pose: FACING_IT },
    { at: HOPS + HOP / 2, pose: FOLLOWING },
    { at: HOPPED, pose: WATCHING },
    { at: PONDERED, pose: PONDERING },
    { at: PONDERED + TAP / 2, pose: TAPPING },
    { at: PONDERED + TAP, pose: IMAGINING },
    { at: PONDERED + TAP * 1.5, pose: TAPPING },
    { at: TAPPED, pose: IMAGINING },
    { at: GLANCED, pose: GLANCING },
    { at: WONDERED, pose: WONDERING },
    { at: DECIDED, pose: DECIDING, ease: 'snap' },
    { at: DECIDED + 0.12, pose: NODDING },
    { at: DECIDED + 0.22, pose: NODDED_ONCE },
    { at: NODDED, pose: NODDED_TWICE },
    { at: SQUATTED, pose: LIKE_A_FROG, ease: 'snap' },
    { at: SQUATTED + 0.12, pose: BOUNCING },
    { at: BOUNCED, pose: LIKE_A_FROG, ease: 'drop' },
    { at: COILED, pose: COILING },
    { at: LEAPT, pose: LEAPING, ease: 'snap' },
    { at: THUD, pose: COILING, ease: 'drop' },
    { at: SETTLED, pose: { ...CROUCHED, x: ASIDE } },
    { at: SETTLED + 0.13, pose: STEPPING },
    { at: LOOKED_UP, pose: AMAZED, ease: 'snap' },
    { at: READY, pose: juggling(FIRST_THROW).pose },
    ...Array.from({ length: FRAMES }, (_, rank) =>
      juggling(FIRST_THROW + rank * FRAME),
    ),
    { at: WOUND_UP, pose: WINDING_UP },
    { at: WOUND_UP + 0.13, pose: THROWING, ease: 'linear' },
    {
      at: PEAKED,
      pose: { ...WAITING, rightArm: [-2, -0.45], leftArm: [-2, 0.45] },
    },
    { at: ALL_UP, pose: WAITING },
    { at: WAITED, pose: { ...WAITING, bend: -0.26 } },
    { at: SHRUGGED, pose: SHRUGGING },
    { at: ASKED, pose: ASKING },
    { at: ASKED + 0.15, pose: STARTLED },
    { at: ANSWERED, pose: { ...ASKING, head: [0.25, 0.65, 0.05] } },
    { at: ANSWERED + FALL, pose: ASKING },
    { at: ANSWERED + FALL + 0.08, pose: { ...JOLTED, y: 1.5 } },
    {
      at: ANSWERED + FALL + FALL_STEP,
      pose: { ...JOLTED, head: [0.35, 0, 0] },
    },
    { at: FALLEN, pose: { ...JOLTED, head: [0.3, 0.35, 0] } },
    { at: PRESENTED, pose: PRESENTING, ease: 'snap' },
    { at: BOWED, pose: OFFERING },
    { at: RISEN, pose: PRESENTING },
    { at: SECONDS, pose: {} },
  ],
  props: [
    { model: FROG, placeAt: frogAt },
    juggled(OCHRE_LAMP, 0),
    juggled(GREEN_LAMP, 1),
    juggled(VIOLET_LAMP, 2),
  ],
  bursts: [
    { at: THUD, kind: 'dust', count: 8, from: [ASIDE, 1, 5], width: 14 },
    {
      at: FIRST_THROW,
      until: LAST_THROW,
      kind: 'firefly',
      count: 26,
      from: [0, 14, -5],
      width: 34,
    },
    {
      at: FALLEN,
      until: PRESENTED,
      kind: 'firefly',
      count: 22,
      from: [0, 14, 14],
      width: 28,
    },
  ],
};
