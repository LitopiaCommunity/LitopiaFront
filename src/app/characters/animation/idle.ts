import { alternate, Keyframe, poseAt } from './keyframes';
import { AT_REST, blendPoses, clamp, Pose, turnBetween } from './pose';

/** How a character stands when nobody points at him. */
export interface Stance {
  /** His rank in the row: each one has his own rhythm. */
  rank: number;
  /** His body, from the visitor. */
  facing: number;
  hasCape: boolean;
}

/** Where he looks, from the visitor: to the right of the screen, and down, in radians. */
export interface Gaze {
  right: number;
  down: number;
}

/** A small movement that one of them makes from time to time. */
interface Gesture {
  frames: readonly Keyframe[];
  isForCape?: boolean;
}

/** One gesture every so often in the whole row, so that two of them never move together. */
export const GESTURE_EVERY = 1.6;
const GESTURE_SECONDS = 1.45;
const FADE = 0.16;
/** A character: 0 to 1 radian on each side, more would break his neck. */
const WIDEST_LOOK = 1.05;

const WAVE = { rightArm: [0, -2.6], head: [-0.1, 0, 0.12] } as const;
const SCRATCH = { rightArm: [-2.75, -0.1], head: [0.1, -0.3, -0.2] } as const;
const TAP = { rightLeg: [-0.4, 0], leftArm: [0.1, 0.55] } as const;

export const GESTURES: readonly Gesture[] = [
  // Hello
  {
    frames: [
      { at: 0, pose: {} },
      ...alternate([WAVE, { ...WAVE, rightArm: [0, -2.15] }], {
        from: 0.2,
        step: 0.17,
        count: 6,
      }),
      { at: 1.4, pose: {} },
    ],
  },
  // A hop
  {
    frames: [
      { at: 0, pose: {} },
      {
        at: 0.18,
        pose: {
          bend: 0.35,
          rightLeg: [-0.5, -0.2],
          leftLeg: [-0.5, 0.2],
          rightArm: [0.7, -0.2],
          leftArm: [0.7, 0.2],
        },
      },
      {
        at: 0.42,
        pose: {
          y: 6,
          rightArm: [-0.3, -1.5],
          leftArm: [-0.3, 1.5],
          head: [-0.2, 0, 0],
        },
      },
      {
        at: 0.64,
        pose: { bend: 0.2, rightLeg: [-0.3, -0.2], leftLeg: [-0.3, 0.2] },
        ease: 'drop',
      },
      { at: 0.9, pose: {} },
    ],
  },
  // He wonders
  {
    frames: [
      { at: 0, pose: {} },
      ...alternate([SCRATCH, { ...SCRATCH, rightArm: [-2.5, -0.2] }], {
        from: 0.22,
        step: 0.11,
        count: 8,
      }),
      { at: 1.3, pose: {} },
    ],
  },
  // He grows impatient
  {
    frames: [
      { at: 0, pose: {} },
      ...alternate([TAP, { ...TAP, rightLeg: [0, 0] }], {
        from: 0.15,
        step: 0.13,
        count: 8,
      }),
      { at: 1.35, pose: {} },
    ],
  },
  // He stretches
  {
    frames: [
      { at: 0, pose: {} },
      {
        at: 0.4,
        pose: {
          rightArm: [0, -2.9],
          leftArm: [0, 2.9],
          bend: -0.22,
          head: [-0.4, 0, 0],
          y: 1,
        },
      },
      {
        at: 0.85,
        pose: {
          rightArm: [0, -2.6],
          leftArm: [0, 2.6],
          bend: -0.25,
          head: [-0.45, 0, 0.1],
          lean: 0.08,
        },
      },
      { at: 1.2, pose: {} },
    ],
  },
  // A whole turn, to show his cape
  {
    isForCape: true,
    frames: [
      { at: 0, pose: {} },
      { at: 0.15, pose: { turn: 0.4, rightArm: [0, -0.3], leftArm: [0, 0.3] } },
      {
        at: 1,
        pose: {
          turn: -2 * Math.PI,
          rightArm: [0.1, -0.7],
          leftArm: [0.1, 0.7],
          y: 0.5,
        },
      },
      { at: 1.3, pose: { turn: -2 * Math.PI } },
    ],
  },
];

/** Who makes a gesture at that second, and which one. */
export function gestureAt(seconds: number, count: number) {
  const turn = Math.floor(seconds / GESTURE_EVERY);
  const since = seconds - turn * GESTURE_EVERY;
  if (count === 0 || turn < 1 || since > GESTURE_SECONDS) {
    return null;
  }
  // Two gestures of the same person are `count` turns away from each other
  const round = Math.floor(turn / count);
  return { rank: personAt(turn, count), round, since };
}

/** Everybody has his turn before anyone comes back, in an order that does not look like one. */
function personAt(turn: number, count: number): number {
  let stride = count > 2 ? 2 : 1;
  while (stride < count && commonDivisor(stride, count) > 1) {
    stride++;
  }
  return (turn * stride) % count;
}

function commonDivisor(a: number, b: number): number {
  return b === 0 ? a : commonDivisor(b, a % b);
}

/** He breathes, moves from one foot to the other, looks around, and sometimes makes a gesture. */
export function idlePose(
  seconds: number,
  { rank, facing, hasCape }: Stance,
  gaze: Gaze,
  gesture: ReturnType<typeof gestureAt>,
): Pose {
  const time = seconds * (1 + (rank % 4) * 0.07) + rank * 1.7;
  const breath = Math.sin(time * 2.4);
  const weight = Math.sin(time * 1.6);
  const turn = facing + Math.sin(time * 0.7) * 0.1;
  const look = clamp(turnBetween(turn, gaze.right), -WIDEST_LOOK, WIDEST_LOOK);
  const pose: Pose = {
    ...AT_REST,
    rightArm: [Math.sin(time * 1.6) * 0.2, -0.09 - breath * 0.05],
    leftArm: [-Math.sin(time * 1.6) * 0.2, 0.09 + breath * 0.05],
    rightLeg: [0, -0.03 - Math.max(0, weight) * 0.05],
    leftLeg: [0, 0.03 + Math.max(0, -weight) * 0.05],
    head: [clamp(gaze.down, -0.5, 0.5) + breath * 0.03, look, weight * 0.09],
    bend: 0.02 + breath * 0.035,
    lean: weight * 0.045,
    turn,
  };
  if (gesture?.rank !== rank) {
    return pose;
  }
  return withGesture(pose, gesture, hasCape);
}

function withGesture(
  pose: Pose,
  { rank, round, since }: { rank: number; round: number; since: number },
  hasCape: boolean,
): Pose {
  const choices = GESTURES.filter(({ isForCape }) => hasCape || !isForCape);
  const { frames } = choices[(rank + round) % choices.length];
  const drawn = poseAt(frames, since);
  const weight = clamp(
    Math.min(since / FADE, (GESTURE_SECONDS - since) / FADE),
    0,
    1,
  );
  // A gesture says how he turns from where he stands
  return blendPoses(pose, { ...drawn, turn: pose.turn + drawn.turn }, weight);
}
