/** Forwards (negative) or backwards, then sideways: the right side opens with a negative angle, the left one with a positive one. */
export type LimbAngles = readonly [forward: number, sideways: number];
/** Down, to his left, tilted. */
export type HeadAngles = readonly [down: number, left: number, tilt: number];

/**
 * How a character stands: angles in radians, lengths in pixels of a skin (he is 32 pixels high). Seen from
 * the front, his right side is on the left of the screen.
 */
export interface Pose {
  rightArm: LimbAngles;
  leftArm: LimbAngles;
  rightLeg: LimbAngles;
  leftLeg: LimbAngles;
  head: HeadAngles;
  /** The chest leans forward, around the hips. */
  bend: number;
  /** The whole body leans to the left of the screen, around the feet. */
  lean: number;
  /** Where he looks: 0 at the visitor, positive to the right of the screen. */
  turn: number;
  /** To the right of the screen. */
  x: number;
  /** The height of the feet. */
  y: number;
  /** Towards the visitor. */
  z: number;
  size: number;
}

/** What it does not tell stays at rest. */
export type DrawnPose = Readonly<Partial<Pose>>;

export const AT_REST: Pose = {
  rightArm: [0, 0],
  leftArm: [0, 0],
  rightLeg: [0, 0],
  leftLeg: [0, 0],
  head: [0, 0, 0],
  bend: 0,
  lean: 0,
  turn: 0,
  x: 0,
  y: 0,
  z: 0,
  size: 1,
};

/** The one of the still picture that the archive draws: he looks to the left of the screen. */
export const STATUE: Pose = { ...AT_REST, turn: -Math.PI / 4 };

export function complete(pose: DrawnPose): Pose {
  return { ...AT_REST, ...pose };
}

/** The same pose on the other side. */
export function mirrored(pose: DrawnPose): Pose {
  const { rightArm, leftArm, rightLeg, leftLeg, head, ...rest } =
    complete(pose);
  const [down, left, tilt] = head;
  return {
    ...rest,
    rightArm: mirroredLimb(leftArm),
    leftArm: mirroredLimb(rightArm),
    rightLeg: mirroredLimb(leftLeg),
    leftLeg: mirroredLimb(rightLeg),
    head: [down, -left, -tilt],
    lean: -rest.lean,
    turn: -rest.turn,
    x: -rest.x,
  };
}

function mirroredLimb([forward, sideways]: LimbAngles): LimbAngles {
  return [forward, -sideways];
}

export function mix(from: number, to: number, part: number): number {
  return from + (to - from) * part;
}

export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/** The shortest way from one direction to another. */
export function turnBetween(from: number, to: number): number {
  const turn = to - from;
  return Math.atan2(Math.sin(turn), Math.cos(turn));
}

/** Between two moments of one movement: he turns as many times as it says. */
export function mixPoses(from: Pose, to: Pose, part: number): Pose {
  return {
    rightArm: mixLimbs(from.rightArm, to.rightArm, part),
    leftArm: mixLimbs(from.leftArm, to.leftArm, part),
    rightLeg: mixLimbs(from.rightLeg, to.rightLeg, part),
    leftLeg: mixLimbs(from.leftLeg, to.leftLeg, part),
    head: [
      mix(from.head[0], to.head[0], part),
      mix(from.head[1], to.head[1], part),
      mix(from.head[2], to.head[2], part),
    ],
    bend: mix(from.bend, to.bend, part),
    lean: mix(from.lean, to.lean, part),
    turn: mix(from.turn, to.turn, part),
    x: mix(from.x, to.x, part),
    y: mix(from.y, to.y, part),
    z: mix(from.z, to.z, part),
    size: mix(from.size, to.size, part),
  };
}

/** From one movement to another: whole turns are forgotten, he does not undo them. */
export function blendPoses(from: Pose, to: Pose, weight: number): Pose {
  const turn = from.turn + turnBetween(from.turn, to.turn);
  return mixPoses(from, { ...to, turn }, weight);
}

function mixLimbs(from: LimbAngles, to: LimbAngles, part: number): LimbAngles {
  return [mix(from[0], to[0], part), mix(from[1], to[1], part)];
}
