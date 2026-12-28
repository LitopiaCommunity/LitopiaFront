import {
  type Ease,
  progress,
} from '../../../../characters/animation/keyframes';
import { mix } from '../../../../characters/animation/pose';
import { arc } from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';

/** In the seconds of the drawing: when each thing happens, for him and for the light. */
export const LIT = 0.43;
export const SPOTTED = 0.62;
/** On all fours, then his paws run before he does. */
export const DROPPED = 0.76;
export const BOLTS = 1.06;
export const BRAKES = 1.46;
export const SKIDDED = 1.74;
export const FACES_BACK = 1.9;
export const REACHES_IT = 2.26;
/** His paw falls on the light. He has just the time to believe in it: then, it is already beside. */
export const SWATS = [2.36, 2.52, 2.68] as const;
export const PRESSED_FOR = 0.05;
export const CROUCHED = 3.3;
export const TEASES = 3.4;
export const TEMPTS = 3.5;
export const FIRST_MISS = 4.06;
export const SECOND_MISS = 4.72;
export const CHASE = 4.8;
export const TIRED = 5.9;
export const DIZZY = 6.5;
export const ON_HEAD = 6.58;

export const TO_THE_RIGHT = 0.85;
export const TURNS = 3;

const FULL_TURN = 2 * Math.PI;

/** Where he comes down from his second leap. From there, he runs in circles. */
export const SECOND_PLACE = { x: 1.5, z: -4 };

/** Already done when he starts to tire. */
const FLAT_OUT = 0.76;

/** Where he looks during the chase. */
export function chaseTurn(seconds: number): number {
  const part =
    progress(seconds, CHASE, TIRED, 'linear') * FLAT_OUT +
    progress(seconds, TIRED, DIZZY, 'linear') * (1 - FLAT_OUT);
  return mix(TO_THE_RIGHT, TURNS * FULL_TURN, part);
}

const WIDEST = 6.5;
/** The circle closes as he tires, and leaves him in his place. */
const NARROWEST = 1;

/** From the middle of his circle, that he always has on his left: he goes where he looks. */
function fromTheMiddle(seconds: number) {
  const turn = chaseTurn(seconds);
  const radius = mix(WIDEST, NARROWEST, progress(seconds, TIRED, DIZZY));
  return { x: -Math.cos(turn) * radius, z: Math.sin(turn) * radius };
}

function middleAt(seconds: number) {
  const first = fromTheMiddle(CHASE);
  const part = progress(seconds, CHASE, DIZZY, 'linear');
  return {
    x: mix(SECOND_PLACE.x - first.x, NARROWEST, part),
    z: mix(SECOND_PLACE.z - first.z, 0, part),
  };
}

export function chasePlace(seconds: number) {
  const middle = middleAt(seconds);
  const { x, z } = fromTheMiddle(seconds);
  return { x: middle.x + x, z: middle.z + z };
}

const ON_THE_LEFT: Point = [-17.5, 0, 0];
const JUMP = 0.05;
/** Where his paws fall: on one side, on the other one, then on the first one again. */
export const SWATTED_PLACES: readonly Point[] = [
  [4.5, 0, 3.5],
  [-6, 0, 3.5],
  [10.5, 0, 1.5],
];

/**
 * The beam sweeps from one of these places to the next. `detour` is how far it swings towards the visitor on its way;
 * negative, it goes round behind him.
 */
const SPOT_PATH: readonly {
  from: number;
  to: number;
  place: Point;
  detour?: number;
  ease?: Ease;
}[] = [
  { from: 0, to: 0.01, place: [15, 0, -1] },
  { from: LIT, to: SPOTTED - 0.07, place: [-12, 0, 0], detour: 4 },
  // It runs away as fast as he runs after it
  { from: BOLTS, to: BRAKES - 0.08, place: [-22, 0, 0], ease: 'linear' },
  // He is nearly on it: it goes back between his paws
  { from: BRAKES - 0.06, to: SKIDDED, place: [3.5, 0, 1], detour: 3.5 },
  {
    from: FACES_BACK,
    to: REACHES_IT - 0.04,
    place: [13, 0, 1],
    ease: 'linear',
  },
  // Back under his nose, then beside each of his paws
  { from: REACHES_IT - 0.02, to: REACHES_IT + 0.04, place: SWATTED_PLACES[0] },
  ...SWATTED_PLACES.slice(1).map((place, rank) => ({
    from: SWATS[rank] + PRESSED_FOR,
    to: SWATS[rank] + PRESSED_FOR + JUMP,
    place,
  })),
  {
    from: SWATS[2] + PRESSED_FOR,
    to: CROUCHED - 0.08,
    place: ON_THE_LEFT,
    detour: -14,
  },
  // As a prey would: nearer, then away
  { from: TEASES, to: TEASES + 0.05, place: [-13, 0, -1.5] },
  { from: TEMPTS, to: TEMPTS + 0.05, place: [-18.5, 0, 0.5] },
  // From under his paws, behind his back
  { from: FIRST_MISS - 0.02, to: FIRST_MISS + 0.05, place: [11, 0, 0.5] },
];
/** Flat: in front of him, the plaque would hide the light. */
const RADIUS = { x: 11, z: 5.5 };
/** Always a little farther than his paws. */
const AHEAD = 0.5;

/** The lamp turns on its axis: even when it stops, its light never quite does. In the seconds of the screen. */
const SWAY = { x: 0.8, z: 0.5, lasts: 1.2 };

function swayAt(onScreen: number): Point {
  const angle = (onScreen / SWAY.lasts) * FULL_TURN;
  return [Math.sin(angle) * SWAY.x, 0, Math.sin(angle * 2) * SWAY.z];
}

export function spotAt(seconds: number, onScreen = seconds): Point {
  let place = SPOT_PATH[0].place;
  for (const { from, to, place: next, detour = 0, ease } of SPOT_PATH) {
    const [x, y, z] = between(place, next, progress(seconds, from, to, ease));
    place = [x, y, z + arc(progress(seconds, from, to), 0, 1) * detour];
  }
  const running = progress(seconds, SECOND_MISS - 0.02, CHASE + 0.06);
  const angle = chaseTurn(seconds) + running * AHEAD;
  const middle = progress(seconds, CHASE, DIZZY, 'linear');
  const around: Point = [
    mix(SECOND_PLACE.x, 0, middle) + Math.sin(angle) * RADIUS.x,
    0,
    mix(SECOND_PLACE.z, -1, middle) + Math.cos(angle) * RADIUS.z,
  ];
  const onHead: Point = [0, 31, 4];
  const jumping = progress(seconds, ON_HEAD - 0.06, ON_HEAD);
  const [x, y, z] = between(place, around, running);
  const [right, , near] = swayAt(onScreen);
  return between([x + right, y, z + near], onHead, jumping);
}

function between(from: Point, to: Point, part: number): Point {
  return [
    mix(from[0], to[0], part),
    mix(from[1], to[1], part),
    mix(from[2], to[2], part),
  ];
}
