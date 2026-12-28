import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { Burst } from '../../../../characters/animation/particles';
import { clamp, mix } from '../../../../characters/animation/pose';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryClock } from '../../../../characters/animation/story-clock';
import { arc } from '../../../../characters/animation/toolbox/timing';
import { BURST_OF_LIGHT, ORB, orbsFor } from './miette-2-pain-props';

/**
 * When it is driven away and is back around him, when it hides him, when it rushes into him, when nothing is left of
 * it, and when the last orbs that he missed are on the ground.
 */
export interface Swarm {
  scattered: number;
  back: number;
  thickest: number;
  absorbed: number;
  gone: number;
  settled: number;
}

/** How high it turns (a part of his height), how wide, and how fast: one ring goes one way, the next the other. */
interface Ring {
  height: number;
  radius: number;
  /** In radians per second. */
  speed: number;
  /** What is left of its width at the thickest: the high ones would go through his helmet. */
  closed: number;
}

const RINGS: readonly Ring[] = [
  { height: 0.44, radius: 17, speed: 4.2, closed: 0.76 },
  { height: 0.14, radius: 15, speed: -4.8, closed: 0.76 },
  { height: 0.74, radius: 15.5, speed: -3.8, closed: 0.88 },
  { height: 0.28, radius: 13.5, speed: 5.6, closed: 0.8 },
  { height: 0.9, radius: 12.5, speed: 5, closed: 0.98 },
  { height: 0.58, radius: 13, speed: -5.6, closed: 0.92 },
];

/** Each one is two meshes: just enough of them for real orbits, the veil does the rest in a single drawing. */
export const ORBITING = 48;
/** Already there at the first image. */
const FIRST_ONES = 6;
const FAR = 40;
/** How much wider the rings are once driven away. */
const SCATTERED = 0.75;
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

/**
 * Those that he missed: thrown up, they float down on each side of him while he is on his knee, never in front of his
 * face nor of his level. In the seconds of the screen: they go on when everything else is held.
 */
const MISSED = [
  { x: -19, z: 6, top: 30, falls: 1.05 },
  { x: 21, z: 2, top: 34, falls: 1.35 },
  { x: -24, z: -4, top: 35, falls: 1.5 },
  { x: 16, z: 9, top: 25, falls: 0.85 },
  { x: -15, z: 11, top: 20, falls: 0.7 },
  { x: 28, z: -6, top: 23, falls: 1.1 },
] as const;
const RISE = 0.32;
const BOUNCE = 0.24;
const GOES_OUT = 0.18;
const ON_THE_GROUND = 1.8;

function missedOrb(rank: number, since: number): PropPlace | null {
  const { x, z, top, falls } = MISSED[rank];
  const landed = since - RISE - falls;
  if (since < 0 || landed >= BOUNCE + GOES_OUT) {
    return null;
  }
  const thrown = 1 - (1 - clamp(since / RISE, 0, 1)) ** 2;
  const fallen = clamp((since - RISE) / falls, 0, 1);
  const start = KNEELING / 2;
  const bounce = 3 * arc(landed, 0, BOUNCE);
  return {
    x: x * thrown + Math.sin(fallen * 7 + rank * 2) * 1.6 * arc(fallen, 0, 1),
    y: mix(mix(start, top, thrown), ON_THE_GROUND, fallen ** 1.4) + bounce,
    z: z * thrown,
    roll: FACING,
    size: 0.95 * (1 - progress(landed, BOUNCE, BOUNCE + GOES_OUT, 'linear')),
    shade: 0.5 + 0.49 * Math.sin(since * 9 + rank),
  };
}

/** They come from everywhere, then turn around him in rings that close in, until he takes them all at once. */
export function orbitingOrbs(
  frames: readonly Keyframe[],
  swarm: Swarm,
  clock: StoryClock,
): PropTrack[] {
  const { scattered, back, thickest, absorbed, gone, settled } = swarm;
  const thrownAt = clock.screenAt(gone);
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
      placeAt: (seconds, onScreen = seconds) => {
        if (seconds >= gone && seconds <= settled && rank < MISSED.length) {
          return missedOrb(rank, onScreen - thrownAt);
        }
        const since = seconds - joins;
        if (since < 0 || seconds >= gone) {
          return null;
        }
        const pose = poseOf(seconds);
        const closing = progress(seconds, 0, thickest, 'drop');
        const taken = progress(seconds, absorbed, gone, 'drop');
        const far = 1 - progress(since, 0, ARRIVAL);
        const away =
          progress(seconds, scattered, scattered + 0.1) *
          (1 - progress(seconds, back - 0.24, back));
        const angle =
          rank * GOLDEN_ANGLE + ring.speed * (onScreen + closing * 0.8);
        const radius =
          mix(ring.radius * mix(1, ring.closed, closing), FAR, far * far) *
          (1 + SCATTERED * away) *
          (1 - taken);
        const stature = mix(
          STANDING,
          KNEELING,
          progress(seconds, thickest - 0.17, thickest),
        );
        const bob = Math.sin(onScreen * 4 + rank * 1.7) * 2.6;
        const height = mix(ring.height * stature + bob, stature / 2, taken);
        return {
          x: pose.x + Math.sin(angle) * radius,
          y: pose.y + height,
          z: pose.z + Math.cos(angle) * radius,
          roll: FACING,
          size:
            bulk *
            mix(1, 1.3, closing) *
            (1 + 0.16 * Math.sin(onScreen * 17 + rank * 2)) *
            progress(since, 0, 0.12) *
            (1 - 0.7 * taken),
          shade: 0.5 + 0.49 * Math.sin(onScreen * 14 + rank),
        };
      },
    };
  });
}

/** A particle keeps its whole size during this part of its life, then shrinks. */
const WHOLE_PART = 0.65;

/**
 * Closest to the visitor, drawn all together. How long before 700 they come, and until when they are whole.
 * Not before he leaps: his black armour must be seen first.
 */
const VEIL = [
  { from: 0.42, until: 0.11, heights: [8, 24], count: 2 },
  { from: 0.36, until: 0.11, heights: [5, 15, 26], count: 3 },
  // He leaps: up to his helmet
  { from: 0.32, until: 0.1, heights: [15, 24, 31, 37], count: 4 },
] as const;
/** The last ones close on him as he lands: side by side, for no hole to be left by chance. */
const CURTAIN = {
  from: 0.12,
  to: 0.08,
  heights: [4, 8.5, 13, 17.5, 22, 26.5],
  columns: [-13.5, -9, -4.5, 0, 4.5, 9, 13.5],
} as const;

/** They swing from one side of him to the other, as the front of an orbit does. */
export function veilOfOrbs(
  { thickest, absorbed }: Swarm,
  clock: StoryClock,
): Burst[] {
  // They live in the seconds of the screen, and must be whole until the last moment
  const living = (at: number, until: number) =>
    (clock.screenAt(until) - clock.screenAt(at)) / WHOLE_PART;
  const coming = VEIL.flatMap(({ from, until, heights, count }) =>
    heights.map((height): Burst => ({
      at: thickest - from,
      kind: orbsFor(living(thickest - from, thickest - until)),
      count,
      from: [0, height, 14],
      width: 17,
    })),
  );
  const { from, to, heights, columns } = CURTAIN;
  const closing = heights.flatMap((height, row) => {
    const at = thickest - mix(from, to, row / (heights.length - 1));
    const kind = orbsFor(living(at, absorbed), [7, 9.5], 1.2);
    return columns.map((x): Burst => ({
      at,
      kind,
      count: 1,
      from: [x, height, 19],
      width: 4,
    }));
  });
  return [...coming, ...closing];
}

/** He takes them all: a short star on his chest, and what is left of the swarm goes out behind it. */
export function burstOfLight(
  frames: readonly Keyframe[],
  { absorbed, gone }: Swarm,
): PropTrack[] {
  const ends = gone + 0.09;
  return [0, Math.PI / 4].map((spin): PropTrack => ({
    model: BURST_OF_LIGHT,
    placeAt: (seconds) => {
      if (seconds <= absorbed || seconds >= ends) {
        return null;
      }
      const { x, y, z } = poseAt(frames, seconds);
      const growing = progress(seconds, absorbed, gone - 0.03);
      const leaving = progress(seconds, gone - 0.01, ends, 'drop');
      return {
        x,
        y: y + KNEELING / 2,
        z: z + 22,
        roll: FACING,
        spin,
        size: growing * (1 - leaving) * (spin ? 0.6 : 0.88),
        shade: leaving * 0.99,
      };
    },
  }));
}
