import { distanceToLine, Link, Spot } from './network-layout';
import { DRAWING, NetworkPlayer } from './network-view';

/** What the frame shows: the point of the drawing in its middle, and how close it is. 1: everything. */
export interface View extends Spot {
  zoom: number;
}

/** In pixels. */
export interface Frame {
  width: number;
  height: number;
}

export type Direction = 'left' | 'right' | 'up' | 'down';

export const WHOLE: View = {
  x: DRAWING.width / 2,
  y: DRAWING.height / 2,
  zoom: 1,
};

/** Around the drawing, in pixels: network-graph.component.scss knows it too. */
const EDGE = 8;
const CLOSEST = 4;
/** When the camera goes to someone: closer, his friends would leave the frame for nothing. */
const CLOSEST_FLIGHT = 2.2;
/** In pixels, between the edge of the frame and the head of a friend. */
const FRIEND_ROOM = 44;
/** Heads grow less than the distances, so that a crowd opens when one comes closer. */
const GROWTH = 0.55;
const SMALLEST_HEAD = 16;

/** In a frame that is higher than it is wide, x goes down and y goes right. */
export function isUpright({ width, height }: Frame): boolean {
  return width < height;
}

/** How many pixels a unit of the drawing takes. */
export function scaleOf(frame: Frame, zoom = 1): number {
  const [across, down] = isUpright(frame)
    ? [DRAWING.height, DRAWING.width]
    : [DRAWING.width, DRAWING.height];
  return (
    zoom *
    Math.max(
      0.05,
      Math.min(
        (frame.width - 2 * EDGE) / across,
        (frame.height - 2 * EDGE) / down,
      ),
    )
  );
}

export function headGrowth(zoom: number): number {
  return zoom ** GROWTH;
}

/** The side of a head, in pixels. */
export function headSide(size: number, frame: Frame, zoom: number): number {
  return Math.max(SMALLEST_HEAD, size * scaleOf(frame) * headGrowth(zoom));
}

/** A point of the drawing, in pixels from the middle of the frame. */
export function onScreen(spot: Spot, view: View, frame: Frame): Spot {
  const scale = scaleOf(frame, view.zoom);
  const x = (spot.x - view.x) * scale;
  const y = (spot.y - view.y) * scale;
  return isUpright(frame) ? { x: y, y: x } : { x, y };
}

/** The other way round. */
export function inDrawing(point: Spot, view: View, frame: Frame): Spot {
  const scale = scaleOf(frame, view.zoom);
  const { x, y } = isUpright(frame) ? { x: point.y, y: point.x } : point;
  return { x: view.x + x / scale, y: view.y + y / scale };
}

/** By pixels of the screen. */
export function moved(view: View, dx: number, dy: number, frame: Frame): View {
  return kept({
    ...inDrawing({ x: -dx, y: -dy }, view, frame),
    zoom: view.zoom,
  });
}

/** Closer (factor over 1) or further, around a point that does not move. */
export function zoomed(view: View, factor: number, around: Spot): View {
  const zoom = Math.min(CLOSEST, Math.max(1, view.zoom * factor));
  const ratio = view.zoom / zoom;
  return kept({
    x: around.x + (view.x - around.x) * ratio,
    y: around.y + (view.y - around.y) * ratio,
    zoom,
  });
}

/** The middle of the frame stays in the drawing; from far, it comes back to its middle. */
function kept({ x, y, zoom }: View): View {
  const near = (value: number, length: number) => {
    const reach = (length / 2) * Math.min(1, (zoom - 1) * 1.6 + 0.25);
    return Math.min(length / 2 + reach, Math.max(length / 2 - reach, value));
  };
  return { x: near(x, DRAWING.width), y: near(y, DRAWING.height), zoom };
}

/**
 * Someone in the middle, as close as his friends allow; if they are too far, he leaves it a little. The
 * bottom of the frame can be covered, in pixels: the middle is the one of what is left.
 */
export function viewAround(
  someone: Spot,
  friends: readonly Spot[],
  frame: Frame,
  covered = 0,
): View {
  const across = frame.width / 2 - FRIEND_ROOM;
  const down = Math.max(
    FRIEND_ROOM,
    (frame.height - covered) / 2 - FRIEND_ROOM,
  );
  const reach = (from: Spot) => {
    const far = friends.map((friend) =>
      onScreen(friend, { ...from, zoom: 1 }, frame),
    );
    return Math.min(
      across / Math.max(1, ...far.map(({ x }) => Math.abs(x))),
      down / Math.max(1, ...far.map(({ y }) => Math.abs(y))),
    );
  };
  let view = WHOLE;
  for (let step = 0; step < 1; step += 0.1) {
    const from = {
      x: someone.x + (WHOLE.x - someone.x) * step,
      y: someone.y + (WHOLE.y - someone.y) * step,
    };
    const zoom = reach(from);
    if (zoom >= 1) {
      view = { ...from, zoom: Math.min(CLOSEST_FLIGHT, zoom) };
      break;
    }
    // Nothing holds them all: he stays in sight
    if (step === 0) {
      view = { ...from, zoom: 1 };
    }
  }
  return {
    ...inDrawing({ x: 0, y: covered / 2 }, view, frame),
    zoom: view.zoom,
  };
}

/** Part of the way between two views, from 0 to 1. */
export function between(from: View, to: View, time: number): View {
  const eased =
    time < 0.5 ? 4 * time ** 3 : 1 - (2 - 2 * Math.min(1, time)) ** 3 / 2;
  const zoom = from.zoom * (to.zoom / from.zoom) ** eased;
  // While it comes closer, the point that does not move on the screen stays the same
  const part =
    Math.abs(to.zoom - from.zoom) < 0.01
      ? eased
      : (1 / from.zoom - 1 / zoom) / (1 / from.zoom - 1 / to.zoom);
  return {
    x: from.x + (to.x - from.x) * part,
    y: from.y + (to.y - from.y) * part,
    zoom,
  };
}

/** The line under a point of the screen: its rank, null when none is within `reach` pixels. */
export function lineAt(
  point: Spot,
  lines: readonly Link[],
  spots: readonly Spot[],
  view: View,
  frame: Frame,
  reach: number,
): number | null {
  const at = inDrawing(point, view, frame);
  let nearest: number | null = null;
  let shortest = reach / scaleOf(frame, view.zoom);
  lines.forEach(({ from, to }, index) => {
    const distance = distanceToLine(at, spots[from], spots[to]);
    if (distance < shortest) {
      [nearest, shortest] = [index, distance];
    }
  });
  return nearest;
}

/** The head that a finger means: the nearest one. */
export function headAt(
  point: Spot,
  players: readonly NetworkPlayer[],
  ranks: Iterable<number>,
  view: View,
  frame: Frame,
  reach: number,
): number | null {
  let nearest: number | null = null;
  let shortest = reach;
  for (const rank of ranks) {
    const { x, y } = onScreen(players[rank], view, frame);
    const distance =
      Math.hypot(x - point.x, y - point.y) -
      headSide(players[rank].size, frame, view.zoom) / 2;
    if (distance < shortest) {
      [nearest, shortest] = [rank, distance];
    }
  }
  return nearest;
}

/** The next head on this side of another one, rather straight ahead than close. */
export function headTowards(
  direction: Direction,
  from: number,
  players: readonly NetworkPlayer[],
  ranks: Iterable<number>,
  frame: Frame,
): number | null {
  const isAcross = direction === 'left' || direction === 'right';
  const sign = direction === 'right' || direction === 'down' ? 1 : -1;
  const view = { ...players[from], zoom: 1 };
  let best: number | null = null;
  let lowest = Infinity;
  for (const rank of ranks) {
    const { x, y } = onScreen(players[rank], view, frame);
    const ahead = sign * (isAcross ? x : y);
    const aside = Math.abs(isAcross ? y : x);
    const cost = Math.hypot(ahead, aside * 2);
    if (rank !== from && ahead > aside * 0.4 && cost < lowest) {
      [best, lowest] = [rank, cost];
    }
  }
  return best;
}
