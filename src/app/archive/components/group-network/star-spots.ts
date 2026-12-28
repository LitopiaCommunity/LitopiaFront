import { Format, overlap, Sized, Spot } from './geometry';

/** The length of line that must stay visible between two rows of groups: room for the events. */
const FREE = 78;
/** Between two rows above each other. */
const ROW_GAP = 34;
/** The smallest height of the oval, and by how much it grows until nothing overlaps. */
const MIN_RADIUS = 150;
const STEP = 10;
const MAX_RADIUS = 900;

/** The first group in the middle, the others around it, clockwise from the top. */
export function starSpots(groups: readonly Sized[], format: Format): Spot[] {
  const [, ...others] = groups;
  if (format.isWide) {
    return others.length <= 2
      ? inLine(others.length, format)
      : onOval(groups, format);
  }
  return aboveAndBelow(groups, format);
}

/** One or two neighbours: side by side, where the line is the longest. */
function inLine(count: number, { width }: Format): Spot[] {
  const parts = count === 1 ? [0.22, 0.78] : [0.5, 0.13, 0.87];
  return parts.slice(0, count + 1).map((part) => ({ x: width * part, y: 0 }));
}

function onOval(groups: readonly Sized[], format: Format): Spot[] {
  const [centre, ...others] = groups;
  const radiusX = (format.width - format.nodeWidth) / 2;
  const spotsAt = (radiusY: number) => [
    { x: format.width / 2, y: 0 },
    ...others.map((_, index) => {
      const angle = (2 * Math.PI * index) / others.length - Math.PI / 2;
      return {
        x: format.width / 2 + radiusX * Math.cos(angle),
        y: radiusY * Math.sin(angle),
      };
    }),
  ];
  for (let radius = MIN_RADIUS; radius < MAX_RADIUS; radius += STEP) {
    const spots = spotsAt(radius);
    const top = spots[1].y + groups[1].below;
    const hasRoom = -centre.above - top >= FREE;
    if (hasRoom && areApart(groups, spots)) {
      return spots;
    }
  }
  return spotsAt(MAX_RADIUS);
}

/** On a phone: one half above, the other below, in rows of two that leave each other a way through. */
function aboveAndBelow(groups: readonly Sized[], format: Format): Spot[] {
  const [centre, ...others] = groups;
  const half = Math.ceil(others.length / 2);
  const above = others.slice(0, half);
  const below = others.slice(half);
  const middle = { x: format.width / 2, y: 0 };

  const spots: Spot[] = [middle];
  let edge = -centre.above - FREE;
  for (const row of rowsOf(above)) {
    const y = edge - Math.max(...row.map((group) => group.below));
    spots.push(...abscissas(row.length, spots.length > 1, format, y));
    edge = y - row[0].above - ROW_GAP;
  }
  const belowFrom = spots.length;
  edge = centre.below + FREE;
  for (const row of rowsOf(below)) {
    const y = edge + row[0].above;
    spots.push(...abscissas(row.length, spots.length > belowFrom, format, y));
    edge = y + Math.max(...row.map((group) => group.below)) + ROW_GAP;
  }
  return spots;
}

function rowsOf(groups: readonly Sized[]): Sized[][] {
  const rows: Sized[][] = [];
  for (let start = 0; start < groups.length; start += 2) {
    rows.push(groups.slice(start, start + 2));
  }
  return rows;
}

/** The first row stands against the edges, the next one closer to the middle, between its two groups. */
function abscissas(
  count: number,
  isBehind: boolean,
  { width, nodeWidth }: Format,
  y: number,
): Spot[] {
  if (count === 1) {
    return [{ x: width / 2, y }];
  }
  const side = isBehind ? width / 2 - nodeWidth / 2 - 4 : nodeWidth / 2;
  return [
    { x: side, y },
    { x: width - side, y },
  ];
}

function areApart(groups: readonly Sized[], spots: readonly Spot[]): boolean {
  return groups.every((one, i) =>
    groups.every(
      (other, j) => j <= i || !overlap(one, spots[i], other, spots[j]),
    ),
  );
}
