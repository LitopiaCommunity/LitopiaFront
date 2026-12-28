import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { Burst } from '../../../../characters/animation/particles';
import { mix } from '../../../../characters/animation/pose';
import type { PropTrack } from '../../../../characters/animation/story';
import { ORB, orbsUntil } from './miette-2-pain-props';

/** When the swarm hides him, when it rushes into him, and when nothing is left of it. */
export interface Swarm {
  thickest: number;
  absorbed: number;
  gone: number;
}

/** How high it turns (a part of his height), how wide, and how fast: one ring goes one way, the next the other. */
interface Ring {
  height: number;
  radius: number;
  /** In radians per second. */
  speed: number;
}

const RINGS: readonly Ring[] = [
  { height: 0.44, radius: 17, speed: 4.2 },
  { height: 0.14, radius: 15, speed: -4.8 },
  { height: 0.74, radius: 15.5, speed: -3.8 },
  { height: 0.28, radius: 13.5, speed: 5.6 },
  { height: 0.86, radius: 12.5, speed: 5 },
  { height: 0.58, radius: 13, speed: -5.6 },
];

/** Each one is two meshes: just enough of them for real orbits, the veil does the rest in a single drawing. */
export const ORBITING = 48;
/** Already there at the first image. */
const FIRST_ONES = 6;
const FAR = 40;
const ARRIVAL = 0.5;
const GOLDEN_ANGLE = 2.4;
/** The visitor looks from a little above. */
const FACING = (-24 * Math.PI) / 180;
const STANDING = 34;
const KNEELING = 25;

/** More and more of them join, never fewer. */
function joinsAt(rank: number, { thickest }: Swarm): number {
  const part = Math.max(0, rank - FIRST_ONES) / (ORBITING - FIRST_ONES);
  return part ** 0.45 * (thickest - ARRIVAL) - (rank < FIRST_ONES ? 0.3 : 0);
}

/** They come from everywhere, then turn around him in rings that close in, until he takes them all at once. */
export function orbitingOrbs(
  frames: readonly Keyframe[],
  swarm: Swarm,
): PropTrack[] {
  const { thickest, absorbed, gone } = swarm;
  // At each image they all ask for the same pose
  let last = { seconds: 0, pose: poseAt(frames, 0) };
  const poseOf = (seconds: number) => {
    if (seconds !== last.seconds) {
      last = { seconds, pose: poseAt(frames, seconds) };
    }
    return last.pose;
  };
  return Array.from({ length: ORBITING }, (_, rank): PropTrack => {
    const ring = RINGS[rank % RINGS.length];
    const joins = joinsAt(rank, swarm);
    const bulk = 0.85 + ((rank * 7) % 10) * 0.075;
    return {
      model: ORB,
      placeAt: (seconds) => {
        const since = seconds - joins;
        if (since < 0 || seconds >= gone) {
          return null;
        }
        const pose = poseOf(seconds);
        const closing = progress(seconds, 0, thickest, 'drop');
        const taken = progress(seconds, absorbed, gone, 'drop');
        const far = 1 - progress(since, 0, ARRIVAL);
        const angle =
          rank * GOLDEN_ANGLE + ring.speed * (seconds + closing * 0.8);
        const radius =
          mix(ring.radius * mix(1, 0.76, closing), FAR, far * far) *
          (1 - taken);
        const stature = mix(
          STANDING,
          KNEELING,
          progress(seconds, thickest - 0.17, thickest),
        );
        const bob = Math.sin(seconds * 4 + rank * 1.7) * 2.6;
        const height = mix(ring.height * stature + bob, stature / 2, taken);
        return {
          x: pose.x + Math.sin(angle) * radius,
          y: pose.y + height,
          z: pose.z + Math.cos(angle) * radius,
          roll: FACING,
          size:
            bulk *
            mix(1, 1.3, closing) *
            (1 + 0.16 * Math.sin(seconds * 17 + rank * 2)) *
            progress(since, 0, 0.12) *
            (1 - 0.7 * taken),
          shade: 0.5 + 0.49 * Math.sin(seconds * 14 + rank),
        };
      },
    };
  });
}

/** Closest to the visitor, drawn all together: how many at each height, more and more of them. */
const VEIL = [
  { before: 0.72, heights: [8, 24], count: 2 },
  { before: 0.5, heights: [5, 15, 26], count: 3 },
  { before: 0.32, heights: [4, 12, 20, 28], count: 4 },
  { before: 0.16, heights: [3, 9, 15, 21], count: 5 },
] as const;

/** They swing from one side of him to the other, as the front of an orbit does. */
export function veilOfOrbs({ thickest, gone }: Swarm): Burst[] {
  return VEIL.flatMap(({ before, heights, count }) =>
    heights.map((height): Burst => {
      const at = thickest - before;
      return {
        at,
        kind: orbsUntil(gone + 0.05 - at),
        count,
        from: [0, height, 14],
        width: 17,
      };
    }),
  );
}
