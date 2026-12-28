import { progress } from '../../../../characters/animation/keyframes';
import { mix } from '../../../../characters/animation/pose';
import type { Point } from '../../../../characters/animation/toolbox/tracks';

/** In the seconds of the drawing: when each thing happens, for him and for the light. */
export const LIT = 0.43;
export const SPOTTED = 0.62;
export const TEASES = 0.8;
export const TEMPTS = 0.9;
export const FIRST_MISS = 1.46;
export const SECOND_MISS = 2.12;
export const CHASE = 2.2;
export const TIRED = 2.66;
export const DIZZY = 2.9;
export const ON_HEAD = 2.98;

export const TO_THE_RIGHT = 0.85;
export const TURNS = 2;

const FULL_TURN = 2 * Math.PI;

/** Where he comes down from his second leap. From there, he runs in circles. */
export const SECOND_PLACE = { x: 1.5, z: -4 };

/** Where he looks during the chase. */
export function chaseTurn(seconds: number): number {
  const part = progress(seconds, CHASE, DIZZY, 'linear');
  return mix(TO_THE_RIGHT, TURNS * FULL_TURN, part);
}

const WIDEST = 4;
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

/** The light slides from one of these places to the next, all at once. */
const SPOT_PATH: readonly { from: number; to: number; place: Point }[] = [
  { from: 0, to: 0.01, place: [14, 0, 1] },
  { from: LIT, to: SPOTTED - 0.07, place: [-17.5, 0, 0] },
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

export function spotAt(seconds: number): Point {
  let place = SPOT_PATH[0].place;
  for (const { from, to, place: next } of SPOT_PATH) {
    place = between(place, next, progress(seconds, from, to));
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
  return between(between(place, around, running), onHead, jumping);
}

function between(from: Point, to: Point, part: number): Point {
  return [
    mix(from[0], to[0], part),
    mix(from[1], to[1], part),
    mix(from[2], to[2], part),
  ];
}
