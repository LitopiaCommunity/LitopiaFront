import { alternate, type Keyframe } from '../keyframes';
import { type DrawnPose, mix } from '../pose';
import { CHEERING, CROUCHED, LAUGHING } from './poses';

/** Down, up in the air, and back on the ground 0.6 second later. */
export function jump(
  from: number,
  {
    height = 7,
    floor = 0,
    pose = CHEERING,
  }: { height?: number; floor?: number; pose?: DrawnPose } = {},
): Keyframe[] {
  return [
    { at: from + 0.12, pose: { ...pose, ...CROUCHED, y: floor } },
    { at: from + 0.34, pose: { ...pose, y: floor + height } },
    { at: from + 0.54, pose: { ...pose, y: floor }, ease: 'drop' },
  ];
}

/** Hello, or goodbye: with the right hand, over any pose. */
export function wave(
  from: number,
  { count = 6, step = 0.15, pose = {} as DrawnPose } = {},
): Keyframe[] {
  const high: DrawnPose = {
    leftArm: [0.2, 0.5],
    head: [-0.1, 0, 0.15],
    ...pose,
    rightArm: [0, -2.6],
  };
  return alternate([high, { ...high, rightArm: [0, -2.05] }], {
    from,
    step,
    count,
  });
}

/**
 * Whole turns on himself; negative: the other way. Afterwards, every pose must keep the same `turn`, or else he
 * undoes them: see `turned`.
 */
export function spin(
  { from, to }: { from: number; to: number },
  { turns = 1, start = 0, pose = CHEERING } = {},
): Keyframe[] {
  const half = (from + to) / 2;
  const angle = turns * 2 * Math.PI;
  return [
    {
      at: half,
      pose: { ...pose, turn: start + angle / 2, y: 3 },
      ease: 'linear',
    },
    { at: to, pose: { ...pose, turn: start + angle }, ease: 'linear' },
  ];
}

/** The same pose after so many whole turns. */
export function turned(pose: DrawnPose, turns: number): DrawnPose {
  return { ...pose, turn: (pose.turn ?? 0) + turns * 2 * Math.PI };
}

/** From a raised pose to a struck one, that hits exactly at that second, then his whole body bounces. */
export function strike(
  at: number,
  raised: DrawnPose,
  struck: DrawnPose,
): Keyframe[] {
  return [
    { at: at - 0.18, pose: raised },
    { at: at - 0.1, pose: raised },
    { at, pose: struck, ease: 'drop' },
    { at: at + 0.08, pose: struck },
    { at: at + 0.17, pose: { ...struck, y: (struck.y ?? 0) + 1.5 } },
  ];
}

/** Bent double, then thrown back. */
export function laugh(
  from: number,
  { count = 8, pose = LAUGHING } = {},
): Keyframe[] {
  const back: DrawnPose = {
    ...pose,
    bend: -(pose.bend ?? 0.28),
    head: [-0.4, 0, -0.12],
    y: (pose.y ?? 0) + 1,
  };
  return alternate([back, pose], { from, step: 0.12, count });
}

/** Steps from one side to the other: `turn` says where he looks while he walks. */
export function walk({
  from,
  steps,
  startX = 0,
  endX,
  turn,
  step = 0.15,
  pose = {},
}: {
  from: number;
  steps: number;
  startX?: number;
  endX: number;
  turn: number;
  step?: number;
  pose?: DrawnPose;
}): Keyframe[] {
  return Array.from({ length: steps }, (_, rank) => {
    const side = rank % 2 === 0 ? 1 : -1;
    return {
      at: from + (rank + 1) * step,
      pose: {
        rightLeg: [0.65 * side, 0],
        leftLeg: [-0.65 * side, 0],
        rightArm: [-0.55 * side, -0.05],
        leftArm: [0.55 * side, 0.05],
        bend: 0.12,
        y: 0.8,
        ...pose,
        turn,
        x: mix(startX, endX, (rank + 1) / steps),
      },
    };
  });
}
