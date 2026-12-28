import { progress } from '../../../../characters/animation/keyframes';
import { clamp, mix } from '../../../../characters/animation/pose';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { arc } from '../../../../characters/animation/toolbox/timing';
import {
  FRIGHTENED,
  FRIGHTENED_HEAD,
  LEG_LENGTH,
  PASSER_BY,
  PASSER_BY_HEAD,
  PASSER_BY_LEG,
  TORSO_LENGTH,
} from './ixil-props';

/** In the seconds of the drawing. He comes in once all is made of stone. */
export const ARRIVES = 1.12;
/** Someone who takes a walk, not someone in a hurry. */
export const STEPS = 5;
export const STOPS = ARRIVES + STEPS * 0.42;
/** He looks up at the statue: one horn, a step back, the other horn, a nod. Then he turns his back on it. */
export const ADMIRES = STOPS + 0.2;
const STEPS_BACK = ADMIRES + 0.48;
const FURTHER_BACK = STEPS_BACK + 0.22;
const APPROVES = FURTHER_BACK + 0.48;
export const HAS_SEEN_ENOUGH = APPROVES + 0.26;
export const BACK_TURNED = HAS_SEEN_ENOUGH + 0.2;
/** Something is looking at him: he feels it before he dares to turn round. */
export const SHIVERS = BACK_TURNED + 0.66;
const SHIVERED = SHIVERS + 0.2;
export const TURNS_ROUND = SHIVERS + 0.32;
export const FACES_IT = TURNS_ROUND + 0.14;
/** Two careful steps closer, his nose up: nothing moves. */
const COMES_CLOSER = FACES_IT + 0.4;
const CLOSE = COMES_CLOSER + 0.46;
export const LEANS_IN = CLOSE + 0.12;
export const BOO = LEANS_IN + 0.5;
/** Up in the air, then his legs run before he does. */
const JUMPS = BOO + 0.05;
export const FALLS_BACK = BOO + 0.42;
const SCRAMBLES = BOO + 0.74;
export const FLEES = BOO + 0.94;
export const GONE = BOO + 1.36;

export const DOORSTEP = 22;
export const FAR = 43;
/** Where he stands once he has stepped back. */
export const VIEWPOINT = DOORSTEP + 1.5;
const NOSE_TO_NOSE = 19;
const CAREFUL_STEPS = 2;
const STEP_LENGTH = (FAR - DOORSTEP) / STEPS;
const HALF_HIPS = 1.4;

/** Which way he faces: to the door, to the statue, to the visitor, to the exit. */
const TO_THE_DOOR = -1.4;
const TO_THE_STATUE = -2;
const TO_THE_VISITOR = -0.1;
const TURN = 2 * Math.PI;

interface Walker {
  x: number;
  /** Under his feet. */
  lift: number;
  turn: number;
  lean: number;
  /** From the way his body faces. */
  look: number;
  /** Chin up when negative. */
  nod: number;
  /** Of the right leg, forwards; the left one does the opposite. */
  stride: number;
  /** Which foot is in the air, and how high. */
  raised: readonly [right: number, left: number];
  /** His shoulders only, sideways then upwards: his feet stay where they are. */
  shudder: readonly [x: number, y: number];
}

/** A foot stays where it is put down: the angle of the legs comes from the distance, never from the time. */
function gait(
  steps: number,
  stepLength: number,
  lastStep: number,
): Pick<Walker, 'stride' | 'raised'> {
  const phase = steps + 0.5;
  const part = phase % 1;
  const isOnRight = Math.floor(phase) % 2 === 0;
  const ahead = Math.asin((stepLength * (0.5 - part)) / LEG_LENGTH);
  const up =
    Math.sin(part * Math.PI) *
    0.9 *
    clamp(Math.min(steps, lastStep - steps) * 4, 0, 1);
  return {
    stride: isOnRight ? ahead : -ahead,
    raised: isOnRight ? [0, up] : [up, 0],
  };
}

const STANDING = { stride: 0, raised: [0, 0] } as const;

/** How far he has walked, in steps: at an even pace, then he stops short. */
const stepsAt = (seconds: number) =>
  STEPS * progress(seconds, ARRIVES, STOPS, 'linear');

const stepsBackAt = (seconds: number) =>
  progress(seconds, STEPS_BACK, FURTHER_BACK);

const closerAt = (seconds: number) => progress(seconds, COMES_CLOSER, CLOSE);

function legsAt(seconds: number): Pick<Walker, 'stride' | 'raised'> {
  if (seconds < STOPS) {
    return gait(stepsAt(seconds), STEP_LENGTH, STEPS);
  }
  if (seconds > STEPS_BACK && seconds < FURTHER_BACK) {
    return gait(1 - stepsBackAt(seconds), VIEWPOINT - DOORSTEP, 1);
  }
  if (seconds > COMES_CLOSER && seconds < CLOSE) {
    return gait(
      CAREFUL_STEPS * closerAt(seconds),
      (VIEWPOINT - NOSE_TO_NOSE) / CAREFUL_STEPS,
      CAREFUL_STEPS,
    );
  }
  if (seconds > JUMPS && seconds < FALLS_BACK) {
    return { ...STANDING, stride: Math.sin((seconds - JUMPS) * 40) * 0.8 };
  }
  return seconds > SCRAMBLES
    ? { ...STANDING, stride: Math.sin((seconds - SCRAMBLES) * 42) * 1.1 }
    : STANDING;
}

export function passerByAt(seconds: number): Walker {
  const fleeing = progress(seconds, FLEES, GONE, 'linear');
  const arriving =
    mix(FAR, DOORSTEP, stepsAt(seconds) / STEPS) +
    (VIEWPOINT - DOORSTEP) * stepsBackAt(seconds);
  const between = (from: number, to: number, ease?: 'snap' | 'linear') =>
    progress(seconds, from, to, ease);
  const admires =
    between(STOPS + 0.02, ADMIRES) - between(HAS_SEEN_ENOUGH, BACK_TURNED);
  /** His head goes there, and comes back. */
  const glance = (from: number, to: number) =>
    between(from, from + 0.13) - between(to - 0.13, to);
  /** One horn, then the other: his whole body follows his eyes. */
  const horns =
    glance(ADMIRES - 0.08, STEPS_BACK + 0.04) -
    glance(FURTHER_BACK - 0.06, APPROVES + 0.04);
  const shivers = between(SHIVERS - 0.14, SHIVERS);
  const facesIt = between(TURNS_ROUND, FACES_IT, 'snap');
  const jumps = between(JUMPS, FALLS_BACK - 0.04, 'linear');
  const runs = between(SCRAMBLES - 0.06, SCRAMBLES + 0.06);
  const shakes =
    seconds > FALLS_BACK && seconds < SCRAMBLES
      ? Math.sin(seconds * 75) * 0.45
      : 0;
  const leans = between(LEANS_IN - 0.24, LEANS_IN) * (1 - jumps);
  return {
    ...legsAt(seconds),
    x:
      mix(mix(arriving, NOSE_TO_NOSE, closerAt(seconds)), FAR, fleeing) +
      shakes +
      // Backwards, away from the monster
      3 * jumps * (1 - fleeing),
    lift:
      15 * arc(seconds, JUMPS, FALLS_BACK) +
      1.8 * arc(seconds, TURNS_ROUND, FACES_IT) +
      Math.abs(Math.sin(fleeing * 3 * Math.PI)) * 3,
    turn:
      TO_THE_DOOR +
      (TO_THE_STATUE - TO_THE_DOOR) * between(STOPS, ADMIRES) +
      0.22 * horns +
      (TO_THE_VISITOR - TO_THE_STATUE) * between(HAS_SEEN_ENOUGH, BACK_TURNED) +
      (TO_THE_STATUE - TO_THE_VISITOR) * facesIt +
      (TURN + TO_THE_VISITOR - TO_THE_STATUE) * jumps +
      (1.5 - TO_THE_VISITOR) * runs,
    lean:
      0.08 * between(ARRIVES, ARRIVES + 0.1) * (1 - between(STOPS, ADMIRES)) -
      0.16 * admires +
      0.42 * leans +
      // Closer and closer
      0.12 * between(LEANS_IN, BOO) * (1 - jumps) +
      0.35 * runs,
    // Someone who walks by: a look at the visitor on his way, then another one at the street, as if nothing was wrong
    look:
      0.7 * glance(ARRIVES + 0.55, ARRIVES + 1.5) +
      0.55 * glance(BACK_TURNED + 0.1, SHIVERS - 0.14) -
      0.75 * shivers * (1 - facesIt) +
      0.52 * horns +
      0.4 * glance(FACES_IT, FACES_IT + 0.26) -
      0.3 * glance(FACES_IT + 0.16, COMES_CLOSER),
    nod:
      -0.5 * admires +
      // « Not bad »
      0.45 * arc(seconds, APPROVES, HAS_SEEN_ENOUGH) -
      0.75 * leans -
      0.3 * facesIt * (1 - leans) * (1 - jumps),
    shudder:
      seconds > SHIVERS && seconds < SHIVERED
        ? [Math.sin((seconds - SHIVERS) * 75) * 0.4, 0.5]
        : [0, 0],
  };
}

/** Behind a little cloud, he is there at once, or gone at once. */
const sizeAt = (seconds: number) =>
  progress(seconds, ARRIVES - 0.02, ARRIVES + 0.04) -
  progress(seconds, GONE - 0.04, GONE + 0.02);

const DEPTH = 9;

function hipsAt(seconds: number): PropPlace {
  const { x, lift, turn, lean, stride } = passerByAt(seconds);
  const size = sizeAt(seconds);
  return {
    x,
    y: lift + LEG_LENGTH * Math.cos(stride) * size,
    z: DEPTH,
    turn,
    roll: lean,
    size,
  };
}

function bodyAt(seconds: number): PropPlace {
  const { shudder } = passerByAt(seconds);
  const hips = hipsAt(seconds);
  return { ...hips, x: hips.x + shudder[0], y: hips.y + shudder[1] };
}

function headAt(seconds: number): PropPlace {
  const { turn, lean, look, nod } = passerByAt(seconds);
  const { x, y, z, size = 1 } = bodyAt(seconds);
  const forward = Math.sin(lean) * TORSO_LENGTH * size;
  return {
    x: x + forward * Math.sin(turn),
    y: y + Math.cos(lean) * TORSO_LENGTH * size,
    z: z + forward * Math.cos(turn),
    turn: turn + look,
    roll: lean + nod,
    size,
  };
}

function legAt(seconds: number, side: 1 | -1): PropPlace {
  const { turn, stride, raised } = passerByAt(seconds);
  const { x, y, z, size = 1 } = hipsAt(seconds);
  // Seen from the front, his right side is on the left of the screen
  const isRight = side === -1;
  return {
    x: x + side * HALF_HIPS * size * Math.cos(turn),
    y: y + (isRight ? raised[0] : raised[1]),
    z: z - side * HALF_HIPS * size * Math.sin(turn),
    turn,
    roll: isRight ? -stride : stride,
    size,
  };
}

const isScared = (seconds: number) => seconds >= JUMPS;

export const PASSER_BY_TRACKS: readonly PropTrack[] = [
  {
    model: PASSER_BY,
    placeAt: (seconds) => (isScared(seconds) ? null : bodyAt(seconds)),
  },
  {
    model: PASSER_BY_HEAD,
    placeAt: (seconds) => (isScared(seconds) ? null : headAt(seconds)),
  },
  {
    model: FRIGHTENED,
    placeAt: (seconds) => (isScared(seconds) ? bodyAt(seconds) : null),
  },
  {
    model: FRIGHTENED_HEAD,
    placeAt: (seconds) => (isScared(seconds) ? headAt(seconds) : null),
  },
  ...([1, -1] as const).map((side): PropTrack => ({
    model: PASSER_BY_LEG[side === 1 ? 1 : 0],
    placeAt: (seconds) => legAt(seconds, side),
  })),
];
