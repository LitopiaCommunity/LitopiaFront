import { clamp } from './pose';

/** A cape is cut into that many strips, one under the other, so that it can wave. */
export const CAPE_STRIPS = 4;

/** What the body does, per second. */
export interface BodyMotion {
  /** In the direction that he looks. */
  forward: number;
  /** Negative when he falls. */
  up: number;
  turning: number;
  /** How far a leg goes back, in radians: it pushes the cape. */
  legBack: number;
}

/** A spring: the cape follows the body a little late, goes too far, then settles. */
export interface CapeState {
  /** Away from the back, in radians. */
  lift: number;
  liftSpeed: number;
  sway: number;
  swaySpeed: number;
}

export const CAPE_AT_REST: CapeState = {
  // There is always a little wind here: hanging straight, a cape could not be seen from the front
  lift: 0.42,
  liftSpeed: 0,
  sway: 0,
  swaySpeed: 0,
};

/** Below, it would go through the legs. */
const LOWEST = 0.08;
const HIGHEST = 1.9;
const WIDEST = 0.45;
const STIFFNESS = 95;
const DAMPING = 10;
/** The spring is computed in small steps: a slow image must not make it explode. */
const STEP = 1 / 120;
const LONGEST = 0.1;

export function moveCape(
  state: CapeState,
  { forward, up, turning, legBack }: BodyMotion,
  elapsed: number,
): CapeState {
  const wind =
    Math.max(0, forward) * 0.012 +
    Math.abs(turning) * 0.12 +
    Math.max(0, -up) * 0.014;
  const lift = clamp(
    Math.max(CAPE_AT_REST.lift + wind, legBack * 0.9),
    LOWEST,
    1.5,
  );
  const sway = clamp(turning * -0.05, -WIDEST, WIDEST);
  const next = { ...state };
  for (let left = Math.min(elapsed, LONGEST); left > 0; left -= STEP) {
    const step = Math.min(left, STEP);
    next.liftSpeed +=
      ((lift - next.lift) * STIFFNESS - next.liftSpeed * DAMPING) * step;
    next.swaySpeed +=
      ((sway - next.sway) * STIFFNESS - next.swaySpeed * DAMPING) * step;
    next.lift = clamp(next.lift + next.liftSpeed * step, LOWEST, HIGHEST);
    next.sway = clamp(next.sway + next.swaySpeed * step, -WIDEST, WIDEST);
  }
  return next;
}

/** The angle of each strip from the one above: a wave runs down the cape, larger when it flies. */
export function capeBends(
  { lift }: CapeState,
  seconds: number,
  phase: number,
): number[] {
  const height = 0.05 + Math.min(lift, 1) * 0.16;
  return Array.from({ length: CAPE_STRIPS }, (_, strip) => {
    const wave = Math.sin(seconds * 5.2 + phase - strip * 1.25) * height;
    if (strip === 0) {
      return Math.max(LOWEST, lift + wave * 0.4);
    }
    // Its own weight brings the bottom down
    return wave - lift * 0.14;
  });
}
