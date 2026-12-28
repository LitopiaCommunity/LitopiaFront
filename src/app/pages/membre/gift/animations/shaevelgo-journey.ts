import { progress } from '../../../../characters/animation/keyframes';
import { clamp, mix } from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type { PropTrack } from '../../../../characters/animation/story';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  CHUNK,
  COUNTER_CASE,
  DIGIT,
  MAP,
  MARKER,
  DESERT,
  MEADOW,
  NETHER_ROOF,
  SLAB,
  STROKES,
} from './shaevelgo-props';

/** He starts, runs at full speed, brakes, and stops one block too early; then he makes the last step. */
export const START = 0.05;
export const FULL_SPEED = 0.35;
export const BRAKE = 1.3;
export const STOPPED = 1.58;
export const MILLION = 2.24;
/** The counter gets to 999 999 while he brakes. */
const STALLED = STOPPED - 0.12;

/** The height of the ground. */
export const GROUND = SLAB.height;

/** Where he stops: from the feet of the character at rest. */
export const STOP_X = -15.9;

/** He goes through a first portal to the roof of the Nether, and through a second one to the desert. */
export const INTO_NETHER = 0.54;
export const OUT_OF_NETHER = 1.04;
export const CROSSINGS = [INTO_NETHER, OUT_OF_NETHER] as const;

const SPEED = 130;
/** The veil of a portal holds him back a little: he comes at full speed, and the hold of the timing does the rest. */
const HOLD_TIME = 0.16;
const HELD_BACK = 8;

/** How much of the road has gone by: it is the road that moves, he stays in front of the visitor. */
function roadGoneBy(seconds: number): number {
  const starting = FULL_SPEED - START;
  const started = clamp(seconds - START, 0, starting);
  const running = clamp(seconds - FULL_SPEED, 0, BRAKE - FULL_SPEED);
  const braking = clamp(seconds - BRAKE, 0, STOPPED - BRAKE);
  const heldBack = CROSSINGS.reduce(
    (sum, at) =>
      sum + progress(seconds, at - HOLD_TIME / 2, at + HOLD_TIME / 2),
    0,
  );
  return (
    SPEED *
      (started ** 2 / (2 * starting) +
        running +
        braking -
        braking ** 2 / (2 * (STOPPED - BRAKE))) -
    HELD_BACK * heldBack
  );
}

/** How far to the right of its last place what stands on the road still is. */
export function roadLeft(seconds: number): number {
  return roadGoneBy(STOPPED) - roadGoneBy(seconds);
}

/** As soon as he brakes, the road carries him away, up to where he stops. */
export const RUN_X = STOP_X + roadLeft(BRAKE);

/** What stands on the road where he is at that moment. */
export function passingAt(at: number, seconds: number): number {
  return RUN_X + roadLeft(seconds) - roadLeft(at);
}

const FIRST_SLAB = -24;
const LAST_SLAB = 40;
/** The road appears and disappears at its two ends. */
const EDGE = SLAB.width;

export function onRoad(x: number): number {
  return (
    clamp((x - FIRST_SLAB + EDGE) / EDGE, 0, 1) *
    clamp((LAST_SLAB + EDGE - x) / EDGE, 0, 1)
  );
}

/** On each side of a portal: nothing else grows there. */
const CLEARING = 14;
/** From the portal, the new land spreads under him faster than the eye. */
const SPREADING = 700;

const LANDS: readonly {
  /** Null: nothing grows on it. */
  slabAt: (rank: number | null) => PropModel;
  from: number;
  to: number;
}[] = [
  { slabAt: MEADOW, from: -1, to: INTO_NETHER },
  { slabAt: NETHER_ROOF, from: INTO_NETHER, to: OUT_OF_NETHER },
  { slabAt: DESERT, from: OUT_OF_NETHER, to: Infinity },
];

/**
 * One slab after the other; `rank` 0 is the last one, on the right. Nothing of the next land can be seen before he
 * is through the portal: then all of the ground changes at once.
 */
export function road(): PropTrack[] {
  const count =
    Math.ceil((LAST_SLAB - FIRST_SLAB + roadLeft(START)) / SLAB.width) + 1;
  return Array.from({ length: count }, (_, rank) => {
    const last = LAST_SLAB - rank * SLAB.width;
    const isBare = CROSSINGS.some(
      (at) => Math.abs(last + roadLeft(at) - RUN_X) < CLEARING,
    );
    return LANDS.map(({ slabAt, from, to }): PropTrack => ({
      model: slabAt(isBare ? null : rank),
      placeAt: (seconds) => {
        const x = last + roadLeft(seconds);
        const reached = seconds - Math.abs(x - RUN_X) / SPREADING;
        const size = onRoad(x) * progress(seconds, -0.08, 0.12, 'snap');
        return size > 0 && reached >= from && reached < to
          ? { x, y: arc(reached, from, from + 0.12) * 1.2, z: 0, size }
          : null;
      },
    }));
  }).flat();
}

/** Behind his feet: where all of the scene goes away to. */
const VANISHING_Z = -8;

/** At the end, what is left of the scene shrinks as one piece instead of falling apart. */
export function scenePlace<
  Place extends { x: number; y: number; z: number; size?: number },
>(place: Place, seconds: number, gone: number): Place | null {
  const left = 1 - progress(seconds, gone - 0.24, gone);
  return left > 0
    ? {
        ...place,
        x: place.x * left,
        y: place.y * left,
        z: VANISHING_Z + (place.z - VANISHING_Z) * left,
        size: (place.size ?? 1) * left,
      }
    : null;
}

export function asOnePiece(tracks: PropTrack[], gone: number): PropTrack[] {
  return tracks.map(({ model, placeAt }) => ({
    model,
    placeAt: (seconds, onScreen) => {
      const place = placeAt(seconds, onScreen);
      return place && scenePlace(place, seconds, gone);
    },
  }));
}

/** Ten times more, and ten times more again: up to one block before the million. */
export function blocksAt(seconds: number): number {
  if (seconds >= MILLION) {
    return 1_000_000;
  }
  const part = progress(seconds, START, STALLED, 'linear');
  return Math.floor(10 ** (6 * part ** 0.7)) - 1;
}

/** Which strokes are lit for each digit, from A to G. */
const LIT_STROKES = [
  'ABCDEF',
  'BC',
  'ABGED',
  'ABGCD',
  'FGBC',
  'AFGCD',
  'AFGECD',
  'ABC',
  'ABCDEFG',
  'ABCDFG',
];
const DIGITS = 7;
const COUNTER_X = -8.7;
const COUNTER_Y = 43;
/** Behind the sign that takes its place. */
const COUNTER_Z = -8;
/** On a phone, the name of the story covers what is higher than him on the right. */
const COUNTER_SIZE = 0.7;
/** From the left of the case to the middle of a digit, with a wider gap at each thousand. */
const digitX = (rank: number) =>
  -22 +
  rank * (DIGIT.width + 1.1) +
  (rank > 0 ? 1.4 : 0) +
  (rank > 3 ? 1.4 : 0);

export function counter(gone: number): PropTrack[] {
  // Larger from the million on, never before
  const won = (seconds: number) =>
    progress(seconds, MILLION, MILLION + 0.12, 'snap');
  const caseAt = (seconds: number, onScreen: number) => ({
    size:
      COUNTER_SIZE * sizeBetween(seconds, 0, gone) * (1 + 0.1 * won(seconds)),
    // It shakes more and more as long as it races, and stalls with a jolt
    y:
      COUNTER_Y +
      (seconds < STALLED
        ? Math.sin(onScreen * 95) * mix(0.15, 0.7, seconds / STALLED)
        : -1.6 * arc(seconds, STALLED, STALLED + 0.1)) +
      won(seconds) * 0.6,
  });
  const strokes = Array.from({ length: DIGITS }, (_, rank) =>
    STROKES.map((model, stroke): PropTrack => {
      const letter = 'ABCDEFG'[stroke];
      return {
        model,
        placeAt: (seconds, onScreen = seconds) => {
          const { size, y } = caseAt(seconds, onScreen);
          const written = String(blocksAt(seconds)).padStart(DIGITS, ' ');
          const isLit =
            written[rank] !== ' ' &&
            LIT_STROKES[Number(written[rank])].includes(letter);
          return {
            x: COUNTER_X + digitX(rank) * size,
            y: y + 2 * size,
            // In front of those that are off
            z: COUNTER_Z + (isLit ? 1.2 : 0.8),
            size,
            shade: isLit ? (seconds >= MILLION ? 2 : 1) : 0,
          };
        },
      };
    }),
  ).flat();
  return [
    {
      model: COUNTER_CASE,
      placeAt: (seconds, onScreen = seconds) => ({
        ...caseAt(seconds, onScreen),
        x: COUNTER_X,
        z: COUNTER_Z,
      }),
    },
    ...strokes,
  ];
}

const MAP_X = -19;
const MAP_Y = 12;
/** In front of what grows along the road. */
const MAP_Z = -1;
const MAP_FROM = 0.12;
const MAP_TO = BRAKE;
const TRAIL_FROM = 0.25;
const CHUNK_TIME = 0.085;
/** Due south, to the bottom of the map and beyond: from the middle of the spawn. */
const TRAIL = Array.from({ length: 11 }, (_, rank) => ({
  x: [0, 0.7, -0.5, 0.4][rank % 4],
  y: 17.4 - rank * 2.5,
  at: TRAIL_FROM + rank * CHUNK_TIME,
}));

/** His trail grows on the map while he runs. */
export function map(): PropTrack[] {
  const shown = (seconds: number) =>
    0.92 * sizeBetween(seconds, MAP_FROM, MAP_TO);
  return [
    {
      model: MAP,
      placeAt: (seconds) => ({
        x: MAP_X,
        y: MAP_Y,
        z: MAP_Z,
        size: shown(seconds),
      }),
    },
    ...TRAIL.map(({ x, y, at }): PropTrack => ({
      model: CHUNK,
      placeAt: (seconds) => {
        const size = shown(seconds);
        return {
          x: MAP_X + x * size,
          y: MAP_Y + y * size,
          z: MAP_Z + 1,
          size: size * progress(seconds, at, at + 0.06, 'snap'),
        };
      },
    })),
    {
      model: MARKER,
      placeAt: (seconds) => {
        const size = shown(seconds);
        const steps = Math.max(0, (seconds - TRAIL_FROM) / CHUNK_TIME);
        return {
          x: MAP_X,
          y: MAP_Y + (18.6 - Math.min(steps, TRAIL.length - 1) * 2.5) * size,
          z: MAP_Z + 2.2,
          size: size * (1 + 0.15 * Math.sin(seconds * 30)),
        };
      },
    },
  ];
}
