import { Circle, SIDE } from './circle-tree';

/** What the square shows: its centre and its width, in the unit of the circles. */
export interface View {
  x: number;
  y: number;
  width: number;
}

/** A circle leaves some room around it, for its name. */
const MARGIN = 1.12;
/** The worlds, all together, already leave room on the sides. */
const MARGIN_OF_ALL = 1.06;
/** How far back a visitor can go, compared with the circle that holds them all. */
const MAX_WIDTH = SIDE * 1.25;
/** From the smallest circle, how close he can go. */
const CLOSEST = 4;
/** From this part of the square, a circle is what the visitor looks at. */
const FILLS = 0.75;
/** How much a flight goes up before it comes down: 1.4 is the value of its authors. */
const CURVE = 1.4;

export function viewOf({ x, y, r, parent }: Circle): View {
  return { x, y, width: 2 * r * (parent ? MARGIN : MARGIN_OF_ALL) };
}

/** For the group that holds the circles, in a square of SIDE. */
export function transformOf({ x, y, width }: View): string {
  const scale = SIDE / width;
  const middle = SIDE / 2;
  return `translate(${middle - x * scale} ${middle - y * scale}) scale(${scale})`;
}

/**
 * The smooth way from a view to another: it steps back, crosses, then comes closer. From « Smooth and
 * efficient zooming and panning », van Wijk and Nuij, 2003.
 * @returns the view at each time, from 0 to 1
 */
export function flight(from: View, to: View): (time: number) => View {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance < from.width * 1e-6) {
    const ratio = Math.log(to.width / from.width);
    return (time) =>
      time >= 1 ? to : { ...to, width: from.width * Math.exp(time * ratio) };
  }

  const curve2 = CURVE ** 2;
  const curve4 = curve2 ** 2;
  const growth = to.width ** 2 - from.width ** 2;
  const start =
    (growth + curve4 * distance ** 2) / (2 * from.width * curve2 * distance);
  const end =
    (growth - curve4 * distance ** 2) / (2 * to.width * curve2 * distance);
  const startAngle = -Math.asinh(start);
  const endAngle = -Math.asinh(end);
  const length = (endAngle - startAngle) / CURVE;
  return (time) => {
    if (time >= 1) {
      return to;
    }
    const angle = CURVE * time * length + startAngle;
    const part =
      (from.width / (curve2 * distance)) *
      (Math.cosh(startAngle) * Math.tanh(angle) - Math.sinh(startAngle));
    return {
      x: from.x + part * dx,
      y: from.y + part * dy,
      width: (from.width * Math.cosh(startAngle)) / Math.cosh(angle),
    };
  };
}

/** Closer (factor over 1) or further, around a point that does not move. */
export function zoomed(
  view: View,
  factor: number,
  point: { x: number; y: number },
  smallest: number,
): View {
  const width = Math.min(
    MAX_WIDTH,
    Math.max(smallest * CLOSEST, view.width / factor),
  );
  const ratio = width / view.width;
  return kept({
    x: point.x + (view.x - point.x) * ratio,
    y: point.y + (view.y - point.y) * ratio,
    width,
  });
}

export function moved(view: View, dx: number, dy: number): View {
  return kept({ ...view, x: view.x + dx, y: view.y + dy });
}

/** The centre stays in the large circle: nobody gets lost in the void. */
function kept({ x, y, width }: View): View {
  const middle = SIDE / 2;
  const far = Math.hypot(x - middle, y - middle) / middle;
  return far <= 1
    ? { x, y, width }
    : {
        x: middle + (x - middle) / far,
        y: middle + (y - middle) / far,
        width,
      };
}

/**
 * For what covers a part of the frame, or leaves it: the view that keeps the circles where the visitor sees
 * them, when the square that shows them changes.
 * @param dx how far its centre goes, in pixels
 * @param dy the same, down
 * @param before its side, in pixels
 * @param after its new side
 */
export function reframed(
  { x, y, width }: View,
  dx: number,
  dy: number,
  before: number,
  after: number,
): View {
  const scale = width / before;
  return { x: x + dx * scale, y: y + dy * scale, width: after * scale };
}

/** The circle that fills the view: what a visitor who moves freely looks at. */
export function circleAround(root: Circle, view: View): Circle {
  let around = root;
  for (;;) {
    const next = around.children.find(
      ({ children, x, y, r }) =>
        children.length > 0 &&
        Math.hypot(x - view.x, y - view.y) <= r &&
        2 * r >= view.width * FILLS,
    );
    if (!next) {
      return around;
    }
    around = next;
  }
}

/**
 * From the circle under the pointer to the one that it means. A house of a town, seen from the seasons,
 * is only a dot: the visitor means the season.
 * @param isLarge whether a circle is large enough to be aimed at
 */
export function aimedAt(
  circle: Circle,
  around: Circle,
  isLarge: (circle: Circle) => boolean,
): Circle {
  let aimed = circle;
  while (aimed.parent?.parent && !isLarge(aimed) && aimed.parent !== around) {
    aimed = aimed.parent;
  }
  return aimed;
}

/**
 * Beside the small circles, a finger still means one of them.
 * @param reach how far from its edge, in the unit of the circles
 */
export function closestTo(
  circles: readonly Circle[],
  point: { x: number; y: number },
  reach: number,
): Circle | null {
  let closest: Circle | null = null;
  let least = reach;
  for (const circle of circles) {
    const distance =
      Math.hypot(circle.x - point.x, circle.y - point.y) - circle.r;
    if (distance <= least) {
      closest = circle;
      least = distance;
    }
  }
  return closest;
}

export type Direction = 'left' | 'right' | 'up' | 'down';

/** The circle on this side of another one, among those of its level. Null at the edge. */
export function neighbour(from: Circle, direction: Direction): Circle | null {
  const isAcross = direction === 'left' || direction === 'right';
  const sign = direction === 'right' || direction === 'down' ? 1 : -1;
  let best: Circle | null = null;
  let bestCost = Infinity;
  for (const other of from.parent?.children ?? []) {
    const across = other.x - from.x;
    const down = other.y - from.y;
    const ahead = sign * (isAcross ? across : down);
    const aside = Math.abs(isAcross ? down : across);
    // Rather straight ahead than close
    const cost = Math.hypot(ahead, aside * 2);
    if (ahead > Math.abs(aside) * 0.4 && cost < bestCost) {
      best = other;
      bestCost = cost;
    }
  }
  return best;
}
