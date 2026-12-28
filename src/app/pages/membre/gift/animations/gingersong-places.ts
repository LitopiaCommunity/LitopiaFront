import type { Pose } from '../../../../characters/animation/pose';
import type { PropPlace } from '../../../../characters/animation/story';

/**
 * Where her hand, her head and her shoulder are on the stage, for what must follow them without turning with
 * them: a tray stays level, a cat jumps from the ground to a shoulder.
 */
export type Spot = readonly [x: number, y: number, z: number];

/** As in `CharacterBody`: from the feet up to the hips, then from there. */
const HIPS = 12;
const NECK = 12;
const SHOULDER: Spot = [-5, 10, 0];
const FIST: Spot = [-1, -9, 0];

export function rightHandOf(pose: Pose): Spot {
  const [forward, sideways] = pose.rightArm;
  const arm = aroundX(aroundZ(FIST, sideways), forward);
  return fromChest(pose, plus(arm, SHOULDER));
}

/** `spot` is from the top of the neck. */
export function fromHead(pose: Pose, spot: Spot): Spot {
  const [down, left, tilt] = pose.head;
  const turned = aroundY(aroundX(aroundZ(spot, tilt), down), left);
  return fromChest(pose, plus(turned, [0, NECK, 0]));
}

/** Under her sole. */
export function footOf(pose: Pose, side: 'right' | 'left'): Spot {
  const [forward, sideways] = side === 'right' ? pose.rightLeg : pose.leftLeg;
  const leg = aroundX(aroundZ([0, -HIPS, 0], sideways), forward);
  const hip: Spot = [side === 'right' ? -2 : 2, 0, 0];
  // Her legs do not bend with her chest
  return fromChest({ ...pose, bend: 0 }, plus(leg, hip));
}

/** `spot` is from the hips. */
export function fromChest(pose: Pose, spot: Spot): Spot {
  const { bend, turn, lean, x, y, z, rightLeg, leftLeg } = pose;
  const height =
    HIPS *
    Math.max(
      Math.cos(rightLeg[0]) * Math.cos(rightLeg[1]),
      Math.cos(leftLeg[0]) * Math.cos(leftLeg[1]),
    );
  const body = plus(aroundX(spot, bend), [0, height, 0]);
  return plus(aroundZ(aroundY(body, turn), lean), [x, y, z]);
}

/** What stands on a prop, or hangs from it: it moves, turns and shrinks with it. */
export function on(base: PropPlace, spot: Spot, own: Partial<PropPlace> = {}) {
  const { turn = 0, roll = 0, spin = 0, size = 1 } = base;
  const scaled: Spot = [spot[0] * size, spot[1] * size, spot[2] * size];
  const turned = aroundY(aroundX(aroundZ(scaled, spin), roll), turn);
  const [x, y, z] = plus(turned, [base.x, base.y, base.z]);
  return {
    ...own,
    x,
    y,
    z,
    turn: turn + (own.turn ?? 0),
    roll: roll + (own.roll ?? 0),
    spin: spin + (own.spin ?? 0),
    size: size * (own.size ?? 1),
  } satisfies PropPlace;
}

export function plus(a: Spot, b: Spot): Spot {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function aroundX([x, y, z]: Spot, angle: number): Spot {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x, y * cos - z * sin, y * sin + z * cos];
}

function aroundY([x, y, z]: Spot, angle: number): Spot {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x * cos + z * sin, y, z * cos - x * sin];
}

function aroundZ([x, y, z]: Spot, angle: number): Spot {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x * cos - y * sin, x * sin + y * cos, z];
}
