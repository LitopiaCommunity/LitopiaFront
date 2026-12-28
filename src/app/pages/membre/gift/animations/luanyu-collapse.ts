import { progress } from '../../../../characters/animation/keyframes';
import { mix } from '../../../../characters/animation/pose';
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
const COMES_APART = TOPPLES + 0.35;
const BREAK_STEP = 0.025;

/** The floors tip over the edge of the shop, away from him: the shop does not move. */
const EDGE = 7.4;
/** Under his weight it tips a little, and stays there. */
const TIPPED = 0.1;
/** The higher, the further: they are only laid on each other. */
const LOOSENESS = 0.04;
/** A tower that falls: slow at first, then faster and faster. */
const FALLING_OVER = 6.2;
const GRAVITY = 260;

/** Where a piece ends up in the heap. */
export type Rest = Required<
  Pick<PropPlace, 'x' | 'y' | 'z' | 'turn' | 'roll' | 'spin'>
>;

/** The five floors, then the roof, that lands last and on top. */
export const HEAP: readonly Rest[] = [
  { x: 33.5, y: 1.5, z: 3, turn: -0.3, roll: 0, spin: 0 },
  { x: 34, y: 1.6, z: -11, turn: -0.75, roll: 0, spin: 0.05 },
  { x: 32, y: 7.8, z: 0, turn: -0.15, roll: 0.12, spin: 0.2 },
  { x: 33.5, y: 7.6, z: -13, turn: -0.9, roll: -0.1, spin: -0.12 },
  { x: 32, y: 13.4, z: -6, turn: -0.35, roll: 0.1, spin: -0.2 },
  { x: 32.5, y: 18, z: -5, turn: -0.75, roll: 0.12, spin: -0.36 },
];

/** Negative: to the right of the screen. */
function tiltOf(seconds: number, rank: number): number {
  const leant = Math.max(0, seconds - LEANS);
  const settled = 1 - Math.exp(-9 * leant) * Math.cos(16 * leant);
  const falls = Math.max(0, seconds - TOPPLES);
  return (
    -TIPPED * settled * Math.cosh(FALLING_OVER * falls) * (1 + LOOSENESS * rank)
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
  from: PropPlace;
  /** Upwards, when it comes off. */
  speed: number;
}

/** It keeps the speed that the tower gave it, then it is only its weight. */
export function fallOf({ rank, at, rest }: Piece): Fall {
  const leaves = COMES_APART + rank * BREAK_STEP;
  const from = onBuilding(at, tiltOf(leaves, rank));
  const before = onBuilding(at, tiltOf(leaves - 0.01, rank));
  const speed = (from.y - before.y) / 0.01;
  const lasts =
    (speed + Math.sqrt(speed ** 2 + 2 * GRAVITY * (from.y - rest.y))) / GRAVITY;
  return { leaves, lands: leaves + lasts, from, speed };
}

/** Whole, then in pieces: always in sight. */
export function towerPiece(piece: Piece): (seconds: number) => PropPlace {
  const { rank, at, rest } = piece;
  const { leaves, lands, from, speed } = fallOf(piece);
  return (seconds) => {
    if (seconds <= leaves) {
      return onBuilding(at, tiltOf(seconds, rank));
    }
    const since = Math.min(seconds, lands) - leaves;
    const part = since / (lands - leaves);
    const after = Math.max(0, seconds - lands);
    const bounce = Math.exp(-9 * after) * Math.abs(Math.sin(15 * after));
    return {
      x: mix(from.x, rest.x, part),
      y: from.y + speed * since - (GRAVITY * since ** 2) / 2 + bounce * 3,
      z: mix(from.z, rest.z, part),
      turn: mix(BOOK_TURN, rest.turn, part),
      roll: rest.roll * part,
      spin: mix(from.spin!, rest.spin, part) + bounce * 0.12,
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
