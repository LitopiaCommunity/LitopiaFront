import { progress } from '../../../../characters/animation/keyframes';
import { clamp, mix } from '../../../../characters/animation/pose';
import type { PropPlace } from '../../../../characters/animation/story';
import { arc } from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import { HINGE, SHOP_HEIGHT } from './luanyu-props';

/** The middle of the open book, and where its front looks: at the visitor, and a little at him. */
export const BOOK: Point = [17, 0, -3];
export const BOOK_TURN = -0.5;

/** His hand is on the wall. */
export const LEANS = 5.62;
export const TOPPLES = 6.18;
/** The floors come apart, from the lowest one to the roof. */
const COMES_APART = TOPPLES + 0.32;
const BREAK_STEP = 0.015;

/** The floors tip over the edge of the shop, away from him: the shop does not move. */
const EDGE = 7.4;
/** Under his weight it tips a little, and stays there. */
const TIPPED = 0.1;
/** The higher, the later: they are only laid on each other. */
const LAG = 0.03;
/** A tower that falls: slow at first, then faster and faster. */
const FALLING_OVER = 6.2;
const GRAVITY = 300;
/** Once off, a floor goes on where the tower threw it: how long it takes at most to lose its speed. */
const COASTS = 0.3;

/** Where a piece ends up in the heap. */
export type Rest = Required<
  Pick<PropPlace, 'x' | 'y' | 'z' | 'turn' | 'roll' | 'spin'>
>;

/** Two heaps of two floors, the fifth one leans on them, and the roof lies on its side in front. */
export const HEAP: readonly Rest[] = [
  { x: 33, y: 1.5, z: -1, turn: -0.3, roll: 0, spin: 0 },
  { x: 34, y: 1.6, z: -14, turn: -0.95, roll: 0, spin: -0.05 },
  { x: 30.5, y: 8.8, z: -2, turn: -0.1, roll: 0.1, spin: -0.2 },
  { x: 33.5, y: 9.6, z: -14, turn: -0.9, roll: -0.1, spin: -0.4 },
  { x: 36, y: 13.5, z: -4, turn: -0.35, roll: 0.05, spin: -1.2 },
  { x: 35.5, y: 7.9, z: 11, turn: -0.2, roll: 0, spin: -1.52 },
];

/** Negative: to the right of the screen. */
function tiltOf(seconds: number, rank: number): number {
  const leant = Math.max(0, seconds - LEANS);
  const settled = 1 - Math.exp(-9 * leant) * Math.cos(16 * leant);
  const falls = Math.max(0, seconds - TOPPLES);
  return (
    -TIPPED *
    settled *
    Math.cosh(FALLING_OVER * falls) *
    (1 - LAG * rank * progress(seconds, TOPPLES, COMES_APART))
  );
}

/** From the building, that stands on the book, to the stage. */
export function onBuilding([x, y, z]: Point, tilt = 0): PropPlace {
  const [across, above] = [x - EDGE, y - SHOP_HEIGHT];
  const right = EDGE + across * Math.cos(tilt) - above * Math.sin(tilt);
  return {
    x: BOOK[0] + right * Math.cos(BOOK_TURN) + z * Math.sin(BOOK_TURN),
    y: HINGE + SHOP_HEIGHT + across * Math.sin(tilt) + above * Math.cos(tilt),
    z: BOOK[2] - right * Math.sin(BOOK_TURN) + z * Math.cos(BOOK_TURN),
    turn: BOOK_TURN,
    spin: tilt,
  };
}

/** A piece of the tower: what `at` says while it holds, then the fall, down to its place in the heap. */
export interface Piece {
  /** From the ground floor up. */
  rank: number;
  /** In the building, where it was once everything is out. */
  at: Point;
  rest: Rest;
}

interface Fall {
  leaves: number;
  lands: number;
  from: Rest;
  /** What the tower gave it, a second. */
  speed: Rest;
}

/** The part of a place that a fall changes. */
function restOf(place: PropPlace): Rest {
  const { x, y, z, turn = 0, roll = 0, spin = 0 } = place;
  return { x, y, z, turn, roll, spin };
}

/** It comes off with the speed that it had in the tower, then it is only its weight. */
export function fallOf({ rank, at, rest }: Piece): Fall {
  const leaves = COMES_APART + rank * BREAK_STEP;
  const inTower = (seconds: number) =>
    restOf(onBuilding(at, tiltOf(seconds, rank)));
  const [before, from] = [inTower(leaves - 0.001), inTower(leaves)];
  const speedOf = (axis: keyof Rest) => (from[axis] - before[axis]) / 0.001;
  const speed: Rest = {
    x: speedOf('x'),
    y: speedOf('y'),
    z: speedOf('z'),
    turn: speedOf('turn'),
    roll: speedOf('roll'),
    spin: speedOf('spin'),
  };
  const lasts =
    (speed.y + Math.sqrt(speed.y ** 2 + 2 * GRAVITY * (from.y - rest.y))) /
    GRAVITY;
  return { leaves, lands: leaves + lasts, from, speed };
}

/** From one place to another without a jolt: it keeps its speed, that fades, and the others push it the rest of the way. */
function coast(
  since: number,
  lasts: number,
  { from, speed, to }: { from: number; speed: number; to: number },
): number {
  const fades = speed === 0 ? COASTS : clamp((to - from) / speed, 0.12, COASTS);
  const pushed = to - from - speed * fades;
  return (
    from +
    speed * fades * (1 - Math.exp(-since / fades)) +
    pushed * progress(since, 0, lasts)
  );
}

/** Whole, then in pieces: always in sight. */
export function towerPiece(piece: Piece): (seconds: number) => PropPlace {
  const { rank, at, rest } = piece;
  const { leaves, lands, from, speed } = fallOf(piece);
  return (seconds) => {
    if (seconds <= leaves) {
      return onBuilding(at, tiltOf(seconds, rank));
    }
    const since = seconds - leaves;
    const falls = Math.min(seconds, lands) - leaves;
    const after = Math.max(0, seconds - lands);
    const bounce = Math.exp(-9 * after) * Math.abs(Math.sin(15 * after));
    const along = (axis: keyof Rest) =>
      coast(since, lands - leaves, {
        from: from[axis],
        speed: speed[axis],
        to: rest[axis],
      });
    return {
      x: along('x'),
      y: from.y + speed.y * falls - (GRAVITY * falls ** 2) / 2 + bounce * 3,
      z: along('z'),
      turn: along('turn'),
      roll: along('roll'),
      spin: along('spin') + bounce * 0.12,
    };
  };
}

/** Back into the book it came out of: up from the heap, then down between the pages. */
export function backInTheBook(
  place: PropPlace,
  seconds: number,
  from: number,
  to: number,
): PropPlace {
  const part = progress(seconds, from, to);
  return {
    ...place,
    x: mix(place.x, BOOK[0], part),
    y: mix(place.y, HINGE + 3, part) + arc(seconds, from, to) * 12,
    z: mix(place.z, BOOK[2], part),
    spin: (place.spin ?? 0) + part * 2.4,
    size: (place.size ?? 1) * (1 - progress(seconds, from, to, 'drop')),
  };
}
