import { Format, overlap, Sized, Spot } from './geometry';
import type { Line } from './network-layout';

const ROUNDS = 240;
/** They start from as many places, and the clearest drawing is kept. */
const STARTS = 5;
/** How long a line wants to be, and how strongly. */
const LINE_LENGTH = 150;
const PULL = 0.05;
/** How strongly the groups push each other away. */
const PUSH = 14000;
/** Towards the middle, so that nothing drifts away. The drawing is wider than it is high. */
const GATHER_X = 0.006;
const GATHER_Y = 0.02;
/** A line keeps this distance from the groups that it does not link. */
const LINE_DISTANCE = 78;
const LINE_PUSH = 0.12;
/** Between two groups. */
const GAP = 14;
/** Between two families of groups that nothing links. */
const FAMILY_GAP = 26;
/** Of the turn between two groups that follow each other: they never line up. */
const GOLDEN_ANGLE = 2.39996;
/** A line under the name of another group is much worse than two lines that cross. */
const HIDDEN_LINE = 6;
/** Between two drawings that are as clear, the one with the shortest lines. */
const LENGTH_COST = 1 / 400;
/** The groups of a small family stand side by side, two families by row. */
const COLUMNS = 2;

/**
 * Those that are linked attract each other, and all of them push each other away: nothing is left to
 * chance, and the result is always the same. The families that nothing links to the
 * others go below, side by side.
 */
export function webSpots(
  groups: readonly Sized[],
  lines: readonly Line[],
  format: Format,
): Spot[] {
  const [largest = [], ...families] = familiesOf(groups, lines);
  const spots = new Map<string, Spot>();
  let bottom = 0;
  /** Under what is already placed, `left` being the start of its column. */
  const put = (family: readonly Sized[], places: readonly Spot[], left = 0) => {
    const top = Math.min(...family.map(({ above }, i) => places[i].y - above));
    family.forEach(({ id }, i) =>
      spots.set(id, {
        x: places[i].x + left,
        y: places[i].y - top + bottom,
      }),
    );
    return Math.max(...family.map(({ below }, i) => places[i].y + below)) - top;
  };

  bottom += put(largest, spread(largest, lines, format)) + FAMILY_GAP;
  const column = { ...format, width: format.width / COLUMNS };
  for (let start = 0; start < families.length; start += COLUMNS) {
    const heights = families
      .slice(start, start + COLUMNS)
      .map((family, i) =>
        put(family, small(family, lines, column), i * column.width),
      );
    bottom += Math.max(...heights) + FAMILY_GAP;
  }
  return groups.map(({ id }) => spots.get(id) ?? { x: 0, y: 0 });
}

/** The groups that are linked, even through others. The largest family first. */
function familiesOf(
  groups: readonly Sized[],
  lines: readonly Line[],
): Sized[][] {
  const left = new Set(groups);
  const families: Sized[][] = [];
  for (const first of groups) {
    if (!left.delete(first)) {
      continue;
    }
    const family = [first];
    // The list grows while it is read
    for (const { id } of family) {
      for (const other of left) {
        if (areLinked(id, other.id, lines)) {
          left.delete(other);
          family.push(other);
        }
      }
    }
    families.push(family);
  }
  return families.sort((a, b) => b.length - a.length);
}

/** Two groups are side by side. */
function small(
  family: readonly Sized[],
  lines: readonly Line[],
  format: Format,
): Spot[] {
  if (family.length !== 2) {
    return spread(family, lines, format);
  }
  const side = format.nodeWidth / 2 + 6;
  return [
    { x: side, y: 0 },
    { x: format.width - side, y: 0 },
  ];
}

/** The clearest of several tries. */
function spread(
  family: readonly Sized[],
  lines: readonly Line[],
  format: Format,
): Spot[] {
  const pairs = pairsOf(family, lines);
  let best: Spot[] = [];
  let lowest = Infinity;
  for (let start = 0; start < STARTS; start++) {
    const turn = (2 * Math.PI * start) / STARTS;
    const spots = settle(family, pairs, format, turn);
    untangle(family, pairs, spots);
    setApart(family, spots, format);
    const score = confusionOf(family, pairs, spots);
    if (score < lowest) {
      [best, lowest] = [spots, score];
    }
  }
  return best;
}

/** The ranks of two linked groups. */
type Pair = readonly [number, number];

function pairsOf(family: readonly Sized[], lines: readonly Line[]): Pair[] {
  const pairs: Pair[] = [];
  eachPair(family.length, (i, j) => {
    if (areLinked(family[i].id, family[j].id, lines)) {
      pairs.push([i, j]);
    }
  });
  return pairs;
}

/** From a spiral, the most linked groups in the middle, until the forces are even. */
function settle(
  family: readonly Sized[],
  pairs: readonly Pair[],
  { width, nodeWidth }: Format,
  turn: number,
): Spot[] {
  const degrees = family.map(
    (_, i) => pairs.filter((pair) => pair.includes(i)).length,
  );
  const order = family.map((_, i) => i).sort((a, b) => degrees[b] - degrees[a]);
  const spots: Spot[] = family.map(() => ({ x: 0, y: 0 }));
  order.forEach((index, rank) => {
    const radius = 70 * Math.sqrt(rank);
    spots[index] = {
      x: width / 2 + radius * Math.cos(turn + rank * GOLDEN_ANGLE),
      y: radius * Math.sin(turn + rank * GOLDEN_ANGLE),
    };
  });

  for (let round = 0; round < ROUNDS; round++) {
    const moves = spots.map(({ x, y }) => ({
      x: (width / 2 - x) * GATHER_X,
      y: -y * GATHER_Y,
    }));
    pushApart(spots, moves);
    pullTogether(pairs, spots, moves);
    clearLines(family, pairs, spots, moves);
    // They move less and less
    const heat = 1 - round / ROUNDS;
    spots.forEach((spot, i) => {
      spot.x += moves[i].x * heat;
      spot.y += moves[i].y * heat;
    });
    separate(family, spots, width, nodeWidth);
  }
  return spots;
}

/** Two groups change places as long as the drawing becomes clearer. */
function untangle(
  family: readonly Sized[],
  pairs: readonly Pair[],
  spots: Spot[],
) {
  const swap = (i: number, j: number) =>
    ([spots[i], spots[j]] = [spots[j], spots[i]]);
  let score = confusionOf(family, pairs, spots);
  let isBetter = true;
  while (isBetter) {
    isBetter = false;
    eachPair(family.length, (i, j) => {
      swap(i, j);
      const swapped = confusionOf(family, pairs, spots);
      // A little less would only be a rounding, and could go on for ever
      if (swapped < score - 0.01) {
        score = swapped;
        isBetter = true;
      } else {
        swap(i, j);
      }
    });
  }
}

/** Without any force any more: nothing overlaps in the end. */
function setApart(
  family: readonly Sized[],
  spots: Spot[],
  { width, nodeWidth }: Format,
) {
  let rounds = ROUNDS;
  while (rounds > 0 && separate(family, spots, width, nodeWidth)) {
    rounds--;
  }
}

function pushApart(spots: readonly Spot[], moves: Spot[]) {
  eachPair(spots.length, (i, j) => {
    const { x, y, distance } = wayFrom(spots[i], spots[j]);
    const force = PUSH / distance ** 2;
    moves[i].x -= x * force;
    moves[i].y -= y * force;
    moves[j].x += x * force;
    moves[j].y += y * force;
  });
}

function pullTogether(
  pairs: readonly Pair[],
  spots: readonly Spot[],
  moves: Spot[],
) {
  for (const [i, j] of pairs) {
    const { x, y, distance } = wayFrom(spots[i], spots[j]);
    const force = (distance - LINE_LENGTH) * PULL;
    moves[i].x += x * force;
    moves[i].y += y * force;
    moves[j].x -= x * force;
    moves[j].y -= y * force;
  }
}

/** A group moves away from the lines that pass over it. */
function clearLines(
  family: readonly Sized[],
  pairs: readonly Pair[],
  spots: readonly Spot[],
  moves: Spot[],
) {
  for (const [i, j] of pairs) {
    family.forEach((group, k) => {
      if (k === i || k === j) {
        return;
      }
      const middle = middleOf(group, spots[k]);
      const { x, y, distance } = wayFrom(
        nearestOn(spots[i], spots[j], middle),
        middle,
      );
      const force = Math.max(0, LINE_DISTANCE - distance) * LINE_PUSH;
      moves[k].x += x * force;
      moves[k].y += y * force;
    });
  }
}

/** How hard it is to follow the lines. */
function confusionOf(
  family: readonly Sized[],
  pairs: readonly Pair[],
  spots: readonly Spot[],
): number {
  let score = 0;
  for (const [i, j] of pairs) {
    score += wayFrom(spots[i], spots[j]).distance * LENGTH_COST;
    family.forEach((group, k) => {
      const middle = middleOf(group, spots[k]);
      const near = nearestOn(spots[i], spots[j], middle);
      const isUnder =
        Math.abs(near.x - middle.x) < group.width / 2 &&
        Math.abs(near.y - middle.y) < (group.above + group.below) / 2;
      score += k !== i && k !== j && isUnder ? HIDDEN_LINE : 0;
    });
  }
  eachPair(pairs.length, (one, other) => {
    const [a, b] = pairs[one];
    const [c, d] = pairs[other];
    const isApart = new Set([a, b, c, d]).size === 4;
    score += isApart && cross(spots[a], spots[b], spots[c], spots[d]) ? 1 : 0;
  });
  return score;
}

function cross(a: Spot, b: Spot, c: Spot, d: Spot): boolean {
  const side = (from: Spot, to: Spot, { x, y }: Spot) =>
    Math.sign((to.x - from.x) * (y - from.y) - (to.y - from.y) * (x - from.x));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}

/** The middle of the hexagon and its name together. */
function middleOf({ above, below }: Sized, { x, y }: Spot): Spot {
  return { x, y: y + (below - above) / 2 };
}

function nearestOn(from: Spot, to: Spot, { x, y }: Spot): Spot {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const part =
    ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy || 1);
  const kept = Math.min(1, Math.max(0, part));
  return { x: from.x + dx * kept, y: from.y + dy * kept };
}

/** The direction, and a distance that is never null. */
function wayFrom(from: Spot, to: Spot) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: dx / length, y: dy / length, distance: Math.max(20, length) };
}

/** Moves apart those that overlap, along the shortest way. True if there were any. */
function separate(
  family: readonly Sized[],
  spots: Spot[],
  width: number,
  nodeWidth: number,
): boolean {
  let hasMoved = false;
  eachPair(family.length, (i, j) => {
    const [one, other] = [spots[i], spots[j]];
    if (!overlap(family[i], one, family[j], other, GAP)) {
      return;
    }
    hasMoved = true;
    const isRight = other.x >= one.x;
    const isLower = other.y >= one.y;
    const overX =
      (family[i].width + family[j].width) / 2 + GAP - Math.abs(other.x - one.x);
    const overY =
      GAP +
      (isLower
        ? one.y + family[i].below - (other.y - family[j].above)
        : other.y + family[j].below - (one.y - family[i].above));
    if (overX < overY && canMove(one, other, overX, width, nodeWidth)) {
      const move = (isRight ? overX : -overX) / 2;
      one.x -= move;
      other.x += move;
    } else {
      const move = (isLower ? overY : -overY) / 2 + (isLower ? 0.1 : -0.1);
      one.y -= move;
      other.y += move;
    }
  });
  for (const spot of spots) {
    spot.x = Math.min(width - nodeWidth / 2, Math.max(nodeWidth / 2, spot.x));
  }
  return hasMoved;
}

/** Not against an edge: they would come back at once. */
function canMove(
  one: Spot,
  other: Spot,
  over: number,
  width: number,
  nodeWidth: number,
): boolean {
  const left = Math.min(one.x, other.x) - over / 2;
  const right = Math.max(one.x, other.x) + over / 2;
  return left >= nodeWidth / 2 && right <= width - nodeWidth / 2;
}

function eachPair(count: number, visit: (i: number, j: number) => void) {
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      visit(i, j);
    }
  }
}

function areLinked(
  one: string,
  other: string,
  lines: readonly Line[],
): boolean {
  return lines.some(
    ({ from, to }) =>
      (from === one && to === other) || (from === other && to === one),
  );
}
