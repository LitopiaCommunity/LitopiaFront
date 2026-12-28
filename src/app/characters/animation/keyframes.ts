import { AT_REST, clamp, complete, DrawnPose, mixPoses, Pose } from './pose';

/**
 * How he comes to a pose: `smooth` slows down on both sides, `snap` goes a little too far then settles,
 * `drop` falls faster and faster, `linear` is for what turns.
 */
export type Ease = 'smooth' | 'snap' | 'drop' | 'linear';

export interface Keyframe {
  /** In seconds, from the start of the animation. */
  at: number;
  pose: DrawnPose;
  ease?: Ease;
}

const EASES: Record<Ease, (part: number) => number> = {
  smooth: (part) => part * part * (3 - 2 * part),
  snap: (part) => 1 + 2.2 * (part - 1) ** 3 + 1.2 * (part - 1) ** 2,
  drop: (part) => part * part,
  linear: (part) => part,
};

/** From 0 to 1 between two moments. */
export function progress(
  seconds: number,
  from: number,
  to: number,
  ease: Ease = 'smooth',
): number {
  return EASES[ease](clamp((seconds - from) / (to - from), 0, 1));
}

/** The pose at that second: the same second always gives the same pose. */
export function poseAt(frames: readonly Keyframe[], seconds: number): Pose {
  const next = frames.findIndex(({ at }) => at > seconds);
  if (next === 0 || frames.length === 0) {
    return AT_REST;
  }
  if (next === -1) {
    return complete(frames[frames.length - 1].pose);
  }
  const from = frames[next - 1];
  const to = frames[next];
  return mixPoses(
    complete(from.pose),
    complete(to.pose),
    progress(seconds, from.at, to.at, to.ease),
  );
}

/** Several poses in turn, one every `step` seconds. */
export function alternate(
  poses: readonly DrawnPose[],
  { from, step, count }: { from: number; step: number; count: number },
): Keyframe[] {
  return Array.from({ length: count }, (_, rank) => ({
    at: from + rank * step,
    pose: poses[rank % poses.length],
  }));
}
