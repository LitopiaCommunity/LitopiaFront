import { Format, LaidGroup, Sized, sizeOf, Spot, WEB } from './geometry';
import { starSpots } from './star-spots';
import { webSpots } from './web-spots';

/**
 * Where everything goes in the drawing of the ties between groups. Pure and without any chance in it: the
 * server and the browser find the same places. Abscissas are in percents of the width, so that the
 * drawing stretches; ordinates are in pixels. Lines go from centre to centre, under the names.
 */

/** Around the drawing. */
const MARGIN = 8;
/** Between two ties of the same groups. */
const TIE_GAP = 7;
/** What a finger needs around the dot of an event. */
const DOT = 24;
const MAX_DOTS = 3;
const MIDDLE_SCALE = 1.2;

export interface Line {
  from: string;
  to: string;
}

export interface PlacedLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** In pixels, to the side: two ties of the same groups are side by side. */
  dx: number;
  dy: number;
  /** Where the arrow is, from 0 to 1. */
  arrow: number;
}

export interface PlacedDot {
  x: number;
  y: number;
}

export interface NetworkLayout {
  height: number;
  /** In the order of the groups. */
  groups: { x: number; y: number; width: number }[];
  /** In the order of the lines. */
  lines: PlacedLine[];
  /** For each group, the places of the events it shares with the centre. */
  dots: PlacedDot[][];
}

/** One group in the middle, the first one, and the others around it. */
export function starLayout(
  groups: readonly LaidGroup[],
  lines: readonly Line[],
  dotCounts: readonly number[],
  format: Format,
): NetworkLayout {
  // On a wide screen, the name of the one in the middle is written larger
  const middle = format.isWide
    ? { ...format, letter: format.letter * MIDDLE_SCALE }
    : format;
  const sized = groups.map((group, index) =>
    sizeOf(group, index === 0 ? middle : format),
  );
  return laidOut(sized, starSpots(sized, format), lines, dotCounts, format);
}

/** All the groups: those that are linked attract each other. */
export function webLayout(
  groups: readonly LaidGroup[],
  lines: readonly Line[],
): NetworkLayout {
  const sized = groups.map((group) => sizeOf(group, WEB));
  return laidOut(sized, webSpots(sized, lines, WEB), lines, [], WEB);
}

function laidOut(
  groups: readonly Sized[],
  spots: readonly Spot[],
  lines: readonly Line[],
  dotCounts: readonly number[],
  format: Format,
): NetworkLayout {
  const top = Math.min(...groups.map(({ above }, i) => spots[i].y - above));
  const placed = spots.map(({ x, y }) => ({ x, y: y - top + MARGIN }));
  const ranks = new Map(groups.map(({ id }, index) => [id, index]));
  const percent = (x: number) => rounded((x / format.width) * 100);
  const free = (from: Spot, to: Spot) => freeParts(from, to, groups, placed);

  return {
    height: Math.ceil(
      Math.max(...groups.map(({ below }, i) => placed[i].y + below)) + MARGIN,
    ),
    groups: placed.map(({ x, y }) => ({
      x: percent(x),
      y: rounded(y),
      width: format.nodeWidth,
    })),
    lines: lines.map((line) => {
      const from = placed[ranks.get(line.from) ?? 0];
      const to = placed[ranks.get(line.to) ?? 0];
      const beside = lines.filter((other) => isSamePair(line, other));
      const shift = (beside.indexOf(line) - (beside.length - 1) / 2) * TIE_GAP;
      const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      // Always from the same end: otherwise two ties in opposite directions would be on the same side
      const side = line.from < line.to ? 1 : -1;
      return {
        x1: percent(from.x),
        y1: rounded(from.y),
        x2: percent(to.x),
        y2: rounded(to.y),
        dx: rounded((-(to.y - from.y) / length) * shift * side),
        dy: rounded(((to.x - from.x) / length) * shift * side),
        // Near the group it points at, where no dot goes
        arrow: rounded(free(from, to).at(-1) ?? 0.6),
      };
    }),
    dots: dotCounts.map((count, index) =>
      dotsBetween(placed[0], placed[index], count, free).map(({ x, y }) => ({
        x: percent(x),
        y: rounded(y),
      })),
    ),
  };
}

function isSamePair(one: Line, other: Line): boolean {
  return (
    (one.from === other.from && one.to === other.to) ||
    (one.from === other.to && one.to === other.from)
  );
}

/** From 0 to 1, the parts of a line that no name covers. */
function freeParts(
  from: Spot,
  to: Spot,
  groups: readonly Sized[],
  spots: readonly Spot[],
): number[] {
  const STEPS = 100;
  return Array.from({ length: STEPS - 1 }, (_, i) => (i + 1) / STEPS).filter(
    (part) => {
      const { x, y } = between(from, to, part);
      return !groups.some(
        ({ width, above, below }, index) =>
          Math.abs(x - spots[index].x) < width / 2 + 6 &&
          y > spots[index].y - above - 6 &&
          y < spots[index].y + below + 6,
      );
    },
  );
}

/** Evenly spread on the free part of the line. Fewer than asked when there is no room. */
function dotsBetween(
  centre: Spot,
  other: Spot,
  count: number,
  free: (from: Spot, to: Spot) => number[],
): Spot[] {
  const parts = free(centre, other);
  const length = Math.hypot(other.x - centre.x, other.y - centre.y);
  // Not at the ends, where the arrows are
  const first = (parts[0] ?? 0) + DOT / 2 / length;
  const last = (parts.at(-1) ?? 0) - DOT / length;
  const room = (last - first) * length;
  const shown = Math.min(count, MAX_DOTS, Math.floor(room / DOT) + 1);
  if (parts.length === 0 || room < 0 || shown < 1) {
    return [];
  }
  return Array.from({ length: shown }, (_, index) =>
    between(centre, other, first + ((last - first) * (index + 0.5)) / shown),
  );
}

function between(from: Spot, to: Spot, part: number): Spot {
  return {
    x: from.x + (to.x - from.x) * part,
    y: from.y + (to.y - from.y) * part,
  };
}

function rounded(value: number): number {
  return Math.round(value * 100) / 100;
}
