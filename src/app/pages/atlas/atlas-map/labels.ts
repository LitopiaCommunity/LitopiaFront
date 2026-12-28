/** In pixels, around its middle. */
export interface Box {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A pin or a name that asks for room on the map. */
export interface RankedBox extends Box {
  /** The most important ones are placed first. */
  importance: number;
}

/** Between two names. */
const GAP = 4;

/**
 * The ids of those that fit without covering a more important one.
 * @param obstacles what else is there: the large pins, for the names. A name can only touch its own.
 */
export function roomFor(
  boxes: readonly RankedBox[],
  obstacles: readonly Box[] = [],
): Set<string> {
  const placed: RankedBox[] = [];
  for (const box of [...boxes].sort((a, b) => b.importance - a.importance)) {
    const covers = (other: Box) => overlap(box, other);
    if (
      !placed.some(covers) &&
      !obstacles.some((other) => other.id !== box.id && covers(other))
    ) {
      placed.push(box);
    }
  }
  return new Set(placed.map(({ id }) => id));
}

function overlap(a: Box, b: Box): boolean {
  return (
    Math.abs(a.x - b.x) < (a.width + b.width) / 2 + GAP &&
    Math.abs(a.y - b.y) < (a.height + b.height) / 2 + GAP
  );
}
