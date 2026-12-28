/** Where a player stands: his middle, in the unit of the drawing. */
export interface Spot {
  x: number;
  y: number;
}

/** A player to place: the side of his head. */
interface Head {
  size: number;
}

/** Two linked players, by their ranks. */
export interface Link {
  from: number;
  to: number;
}

interface Box {
  width: number;
  height: number;
}

const ROUNDS = 300;
/** They start from as many places, and the drawing with the shortest lines and the fewest crossings is kept. */
const STARTS = 2;
/** How long a line wants to be, beyond the two heads. */
const LINE_LENGTH = 46;
/** How strongly the heads push each other away: the large ones more. */
const PUSH = 26;
/** Farther, two heads no longer feel each other: the small families stay close. */
const PUSH_RANGE = 420;
/** Towards the middle. */
const GATHER = 0.035;
/** Between two heads: the room of a name under them. */
const GAP = 16;
/** Of the turn between two heads that follow each other on the first spiral. */
const GOLDEN_ANGLE = 2.39996;
/** Against the edges. */
const MARGIN = 12;
const NAME_HEIGHT = 16;
/** In lines that cross: a line that passes under the head of somebody else is a lie. */
const HIDDEN_LINE = 3;

/**
 * Those who are linked attract each other, all of them push each other away. Nothing is left to chance:
 * the same community always has the same drawing. Nobody covers anybody.
 */
export function placeHeads(
  heads: readonly Head[],
  links: readonly Link[],
  box: Box,
): Spot[] {
  const pairs = distinctPairs(links);
  let best: Spot[] = [];
  let lowest = Infinity;
  for (let start = 0; start < STARTS; start++) {
    const spots = settle(heads, pairs, box, (2 * Math.PI * start) / STARTS);
    spread(spots, box);
    separate(heads, spots, box);
    const score = confusionOf(heads, pairs, spots);
    if (score < lowest) {
      [best, lowest] = [spots, score];
    }
  }
  return best.map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) }));
}

/** Several ties between two players are a single link. */
function distinctPairs(links: readonly Link[]): Link[] {
  const pairs = new Map(
    links.map(({ from, to }) => [
      `${Math.min(from, to)} ${Math.max(from, to)}`,
      { from, to },
    ]),
  );
  return [...pairs.values()];
}

/** From a spiral, the most linked players in the middle, until the forces are even. */
function settle(
  heads: readonly Head[],
  pairs: readonly Link[],
  { width, height }: Box,
  turn: number,
): Spot[] {
  const degrees = heads.map(() => 0);
  for (const { from, to } of pairs) {
    degrees[from]++;
    degrees[to]++;
  }
  const order = heads.map((_, i) => i).sort((a, b) => degrees[b] - degrees[a]);
  const spots: Spot[] = heads.map(() => ({ x: 0, y: 0 }));
  order.forEach((index, rank) => {
    const angle = turn + rank * GOLDEN_ANGLE;
    const radius = 34 * Math.sqrt(rank);
    spots[index] = {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
    };
  });

  const speeds: Spot[] = heads.map(() => ({ x: 0, y: 0 }));
  const flatness = width / height;
  for (let round = 0; round < ROUNDS; round++) {
    const heat = (1 - round / ROUNDS) ** 1.5;
    pushApart(heads, spots, speeds, heat);
    for (const { from, to } of pairs) {
      const { x, y, distance } = wayFrom(spots[from], spots[to]);
      const length = LINE_LENGTH + (heads[from].size + heads[to].size) / 2;
      // Someone with a single link follows it; the one with twenty hardly moves
      const strength = heat / Math.min(degrees[from], degrees[to]);
      const pull = ((distance - length) / distance) * strength;
      const share = degrees[from] / (degrees[from] + degrees[to]);
      speeds[to].x -= x * distance * pull * share;
      speeds[to].y -= y * distance * pull * share;
      speeds[from].x += x * distance * pull * (1 - share);
      speeds[from].y += y * distance * pull * (1 - share);
    }
    spots.forEach((spot, i) => {
      const speed = speeds[i];
      speed.x = (speed.x - spot.x * GATHER * heat) * 0.6;
      speed.y = (speed.y - spot.y * GATHER * heat * flatness) * 0.6;
      spot.x += speed.x;
      spot.y += speed.y;
    });
  }
  return spots;
}

function pushApart(
  heads: readonly Head[],
  spots: readonly Spot[],
  speeds: Spot[],
  heat: number,
) {
  eachPair(spots.length, (i, j) => {
    const { x, y, distance } = wayFrom(spots[i], spots[j]);
    if (distance > PUSH_RANGE) {
      return;
    }
    const force = (PUSH * heat) / distance;
    const [fromI, fromJ] = [heads[j].size * force, heads[i].size * force];
    speeds[i].x -= x * fromI;
    speeds[i].y -= y * fromI;
    speeds[j].x += x * fromJ;
    speeds[j].y += y * fromJ;
  });
}

/**
 * The drawing fills its box: its crowded middle opens, its empty edges close. Half of the way to an even
 * share, on each side in turn, so that the families stay recognizable.
 */
function spread(spots: Spot[], { width, height }: Box) {
  const EVENNESS = 0.45;
  for (const [axis, length] of [
    ['x', width],
    ['y', height],
  ] as const) {
    const values = spots.map((spot) => spot[axis]);
    const low = Math.min(...values);
    const range = Math.max(...values) - low || 1;
    const ranks = values
      .map((value, i) => ({ value, i }))
      .sort((a, b) => a.value - b.value);
    ranks.forEach(({ value, i }, rank) => {
      const even = rank / Math.max(1, ranks.length - 1);
      const part = ((value - low) / range) * (1 - EVENNESS) + even * EVENNESS;
      spots[i][axis] = part * length;
    });
  }
}

/** Moves apart those that touch, and keeps everybody in the box. */
function separate(
  heads: readonly Head[],
  spots: Spot[],
  { width, height }: Box,
) {
  for (let round = 0; round < ROUNDS; round++) {
    let hasMoved = false;
    eachPair(spots.length, (i, j) => {
      const [one, other] = [spots[i], spots[j]];
      const room = (heads[i].size + heads[j].size) / 2 + GAP;
      const overX = room - Math.abs(other.x - one.x);
      const overY = room - Math.abs(other.y - one.y);
      if (overX <= 0 || overY <= 0) {
        return;
      }
      hasMoved = true;
      const axis = overX < overY ? 'x' : 'y';
      const over = Math.min(overX, overY) / 2 + 0.2;
      const side = other[axis] >= one[axis] ? 1 : -1;
      one[axis] -= side * over;
      other[axis] += side * over;
    });
    spots.forEach((spot, i) => {
      const half = heads[i].size / 2 + MARGIN;
      spot.x = Math.min(width - half, Math.max(half, spot.x));
      spot.y = Math.min(height - half - NAME_HEIGHT, Math.max(half, spot.y));
    });
    if (!hasMoved) {
      return;
    }
  }
}

/** How hard it is to follow the lines. */
function confusionOf(
  heads: readonly Head[],
  pairs: readonly Link[],
  spots: readonly Spot[],
): number {
  let score = 0;
  for (const { from, to } of pairs) {
    score += wayFrom(spots[from], spots[to]).distance / 100;
    heads.forEach(({ size }, k) => {
      if (k !== from && k !== to) {
        const gap = distanceToLine(spots[k], spots[from], spots[to]);
        score += gap < size / 2 ? HIDDEN_LINE : 0;
      }
    });
  }
  eachPair(pairs.length, (one, other) => {
    const [a, b] = [pairs[one], pairs[other]];
    score +=
      new Set([a.from, a.to, b.from, b.to]).size === 4 &&
      cross(spots[a.from], spots[a.to], spots[b.from], spots[b.to])
        ? 1
        : 0;
  });
  return score;
}

function cross(a: Spot, b: Spot, c: Spot, d: Spot): boolean {
  const side = (from: Spot, to: Spot, { x, y }: Spot) =>
    Math.sign((to.x - from.x) * (y - from.y) - (to.y - from.y) * (x - from.x));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}

/** From a point to the line that joins two others, and not beyond its ends. */
export function distanceToLine(point: Spot, from: Spot, to: Spot): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const part =
    ((point.x - from.x) * dx + (point.y - from.y) * dy) /
    (dx * dx + dy * dy || 1);
  const kept = Math.min(1, Math.max(0, part));
  return Math.hypot(point.x - from.x - dx * kept, point.y - from.y - dy * kept);
}

/** The direction, and a distance that is never null. */
function wayFrom(from: Spot, to: Spot) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: dx / length, y: dy / length, distance: Math.max(8, length) };
}

function eachPair(count: number, visit: (i: number, j: number) => void) {
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      visit(i, j);
    }
  }
}
