import { progress } from '../../../../characters/animation/keyframes';
import {
  complete,
  type DrawnPose,
  mix,
  type Pose,
} from '../../../../characters/animation/pose';
import type { PropPlace } from '../../../../characters/animation/story';
import {
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';

/** When the parts of the factory land on one another. */
export const BASE_LANDS = 0.36;
export const CAGE_LANDS = 0.62;
export const TOP_LANDS = 0.88;
/** He turns the handle: twice, then for good. */
export const FIRST_VRM = 4.76;
export const SECOND_VRM = 5.62;
/** « It could go ten times faster »: he tells the visitor with a nod. */
export const TEN_TIMES = 6.42;
export const FULL_THROTTLE = 7.44;
/** He lets go, and the factory falls back. */
export const LETS_GO = 8.84;
/** The last pearl was late: it jumps out of the funnel, and comes down on his head. */
export const LATE_PEARL = 9.62;
/** The one who threw it is back inside: he turns round just after. */
export const CAUGHT = 11.7;
export const FACTORY_LEAVES = 12.48;

/** The first part is there at once; the others only grow once they fall, clear of the one below. */
export const BASE_APPEARS = 0.04;
const FALL = 0.14;

const CORNER: Point = [23, 0, -3];
const FACTORY_TURN = -0.18;
/** The middle of the handlebar, from the corner of the factory. */
const GRIP: Point = [-17, 19.6, 0];
/** He looks to the right of the screen, and still shows his face. */
export const RIDER_TURN = 0.95;

const REARING = 0.3;

/** How hard the engine works: 0 it sleeps, 1 it gives everything. */
export function throttle(seconds: number): number {
  const blow = (at: number, strength: number, lasts: number) =>
    strength *
    (progress(seconds, at - 0.07, at) -
      progress(seconds, at + lasts, at + lasts + 0.16));
  const everything =
    progress(seconds, FULL_THROTTLE - 0.07, FULL_THROTTLE + 0.05) -
    progress(seconds, LETS_GO, LETS_GO + 0.25);
  return Math.max(
    blow(FIRST_VRM, 0.5, 0.2),
    blow(SECOND_VRM, 0.75, 0.32),
    everything,
    seconds > TOP_LANDS && seconds < LETS_GO ? 0.06 : 0,
  );
}

/** His wrists go back before each of them, more and more: 1 before the last one. */
export function windUp(seconds: number): number {
  const before = (at: number, strength: number) =>
    strength *
    (progress(seconds, at - 0.24, at - 0.11) -
      progress(seconds, at - 0.07, at));
  return (
    before(FIRST_VRM, 0.5) + before(SECOND_VRM, 0.7) + before(FULL_THROTTLE, 1)
  );
}

/** Like a motorbike that wants to leave, then flat on the ground again. */
function rearing(seconds: number): number {
  const up = progress(seconds, FULL_THROTTLE, FULL_THROTTLE + 0.22, 'snap');
  const down = progress(seconds, LETS_GO - 0.06, LETS_GO + 0.08, 'drop');
  const sway = Math.sin((seconds - FULL_THROTTLE) * 17) * 0.05;
  // It still wants to go faster
  const more = 0.08 * progress(seconds, FULL_THROTTLE + 0.5, LETS_GO);
  const blows =
    0.09 *
    (throttleAround(seconds, FIRST_VRM) * 0.7 +
      throttleAround(seconds, SECOND_VRM));
  return Math.max(0, blows + (REARING + more + sway) * up * (1 - down));
}

function throttleAround(seconds: number, at: number): number {
  return (
    progress(seconds, at - 0.05, at + 0.06) -
    progress(seconds, at + 0.1, at + 0.24, 'drop')
  );
}

function shaking(seconds: number): number {
  return Math.sin(seconds * 14 * 2 * Math.PI) * throttle(seconds) * 0.7;
}

/** Where a point of the factory is, now that it shakes and rears up. */
export function onFactory(
  [right, up, front]: Point,
  seconds: number,
): PropPlace {
  const spin = -rearing(seconds);
  const x = right * Math.cos(spin) - up * Math.sin(spin);
  const y = right * Math.sin(spin) + up * Math.cos(spin);
  return {
    x:
      CORNER[0] +
      x * Math.cos(FACTORY_TURN) +
      front * Math.sin(FACTORY_TURN) +
      shaking(seconds),
    y: CORNER[1] + y,
    z: CORNER[2] - x * Math.sin(FACTORY_TURN) + front * Math.cos(FACTORY_TURN),
    turn: FACTORY_TURN,
    spin,
  };
}

/** How high the parts come from: each one above the one before, and none of them above the frame. */
export const BASE_FALLS_FROM = 29;
export const CAGE_FALLS_FROM = 32;
export const TOP_FALLS_FROM = 33;

/** One of its parts: it falls from the sky, bounces, and shrinks away with the others. */
export function partOfFactory(
  lands: number,
  fallsFrom: number,
  appears = lands - FALL,
) {
  return (seconds: number): PropPlace => {
    const falling = 1 - progress(seconds, lands - FALL, lands, 'drop');
    const bounce =
      Math.sin(progress(seconds, lands, lands + 0.12, 'linear') * Math.PI) *
      1.6;
    return {
      ...onFactory([0, falling * fallsFrom + bounce, 0], seconds),
      shade: Math.min(0.98, throttle(seconds) * 1.3),
      size: sizeBetween(seconds, appears, FACTORY_LEAVES),
    };
  };
}

export function handlebarAt(seconds: number): PropPlace {
  const { x, y, z } = onFactory(GRIP, seconds);
  const falling = 1 - progress(seconds, TOP_LANDS - FALL, TOP_LANDS, 'drop');
  return {
    x,
    y: y + falling * TOP_FALLS_FROM,
    z,
    turn: RIDER_TURN,
    roll: throttle(seconds) * 0.9 - windUp(seconds) * 0.6,
    size: sizeBetween(seconds, TOP_LANDS - FALL, FACTORY_LEAVES),
  };
}

const HIPS = 12;
/** From his hips to his shoulders, then from there to his fists. */
const CHEST = 10;
const ARM = 9;

/** With his feet at that height, his arms go down or up to the handlebar, and he stands as far as they are long. */
export function standingAtTheBar(pose: DrawnPose, seconds: number): Pose {
  const { bend, y } = complete(pose);
  const shoulders = y + HIPS + CHEST * Math.cos(bend);
  const down = (shoulders - onFactory(GRIP, seconds).y) / ARM;
  const reach = Math.acos(Math.min(1, Math.max(-1, down)));
  const { x, z } = hangingFromTheBar(pose, -reach - bend, seconds);
  return { ...withArms(pose, -reach - bend), x, z };
}

/** His feet have left the ground: only his fists say where he is. */
export function hangingFromTheBar(
  pose: DrawnPose,
  arms: number,
  seconds: number,
): Pose {
  const held = withArms(pose, arms);
  const { bend, lean, turn } = held;
  const forward = CHEST * Math.sin(bend) - ARM * Math.sin(arms + bend);
  const up = HIPS + CHEST * Math.cos(bend) - ARM * Math.cos(arms + bend);
  const right = forward * Math.sin(turn);
  const grip = onFactory(GRIP, seconds);
  return {
    ...held,
    x: grip.x - (right * Math.cos(lean) - up * Math.sin(lean)),
    y: grip.y - (right * Math.sin(lean) + up * Math.cos(lean)),
    z: grip.z - forward * Math.cos(turn),
  };
}

function withArms(pose: DrawnPose, forward: number): Pose {
  return {
    ...complete(pose),
    turn: RIDER_TURN,
    rightArm: [forward, 0.04],
    leftArm: [forward, -0.04],
  };
}

/** The one who lives in the funnel: 0 hidden, 1 all his head outside. */
export function residentAt(seconds: number): PropPlace {
  const peek = (from: number, to: number, height: number) =>
    height *
    (progress(seconds, from, from + 0.1, 'snap') -
      progress(seconds, to - 0.1, to));
  const drumming =
    seconds > FULL_THROTTLE && seconds < LETS_GO
      ? 0.55 + 0.55 * Math.sin((seconds - FULL_THROTTLE) * 30)
      : 0;
  const out = Math.max(
    peek(FIRST_VRM, FIRST_VRM + 0.46, 0.8),
    peek(SECOND_VRM, SECOND_VRM + 0.6, 1.1),
    // Ten times faster? He would rather go back inside
    peek(TEN_TIMES + 0.12, FULL_THROTTLE - 0.12, 0.8),
    drumming,
    // At last he may look at who made all this noise
    peek(LETS_GO + 0.36, CAUGHT, 0.85),
  );
  const looking = progress(seconds, LETS_GO + 0.5, LETS_GO + 0.65);
  // He coughs up the last pearl
  const cough = pulse(seconds, LATE_PEARL, 0.1);
  const place = onFactory([-7, mix(10, 17.6, out) - 3 * cough, 0], seconds);
  return {
    ...place,
    turn: mix(FACTORY_TURN, -0.75, looking),
    size: sizeBetween(seconds, CAGE_LANDS, CAUGHT + 0.3),
  };
}
