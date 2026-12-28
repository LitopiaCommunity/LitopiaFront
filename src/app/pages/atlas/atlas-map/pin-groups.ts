/** Where a place is on the screen, in pixels. */
export interface GroupedPin {
  id: string;
  x: number;
  y: number;
  /** The most important one of a group gives it its place, and its name. */
  importance: number;
}

/** In pixels: closer to the head of a group, a pin belongs to it. A number and its neighbour never touch. */
const REACH = 64;
/** A pin only leaves its group farther away: it would come and go while the camera turns. */
const REACH_TO_LEAVE = 80;
/** Two pins side by side read better than a number. */
const FEWEST = 3;

/**
 * The pins that are too close to each other to be read, by the id of the most important one, which is the
 * first of its group. A pin that stands alone, or with only one other, is in none.
 * @param previous the groups that are on the screen now
 */
export function groupPins(
  pins: readonly GroupedPin[],
  previous: ReadonlyMap<string, readonly string[]> = new Map(),
): Map<string, string[]> {
  const previousHeads = new Map(
    [...previous].flatMap(([head, ids]) => ids.map((id) => [id, head])),
  );
  const groups: { head: GroupedPin; ids: string[] }[] = [];
  for (const pin of [...pins].sort(byImportance)) {
    const [closest] = groups
      .map((group) => ({ group, gap: gapOf(group.head, pin) }))
      .filter(
        ({ group, gap }) =>
          gap <
          (previousHeads.get(pin.id) === group.head.id
            ? REACH_TO_LEAVE
            : REACH),
      )
      .sort((a, b) => a.gap - b.gap);
    if (closest) {
      closest.group.ids.push(pin.id);
    } else {
      groups.push({ head: pin, ids: [pin.id] });
    }
  }
  return new Map(
    groups
      .filter(({ ids }) => ids.length >= FEWEST)
      .map(({ head, ids }) => [head.id, ids]),
  );
}

/** The engine changes the order of the pins with the camera: between equals, their ids decide. */
function byImportance(a: GroupedPin, b: GroupedPin): number {
  return b.importance - a.importance || (a.id < b.id ? -1 : 1);
}

function gapOf(a: GroupedPin, b: GroupedPin): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** In pixels, from the top left corner of the map. */
export interface Edges {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** In pixels, from the top left corner of the map: it hangs from its top, or stands on its bottom. */
export type CardSpot = {
  left: number;
  width: number;
  maxHeight: number;
} & ({ top: number } | { bottom: number });

const CARD_WIDTH = 304;
/** Between the number and its card, and around the card. */
const GAP = 12;

/**
 * Where the card of a group opens: beside its number when there is room, or else above or below it.
 * @param free what the panels and the buttons leave of the map
 * @param height that of the whole map
 */
export function cardSpot(number: Edges, free: Edges, height: number): CardSpot {
  const room = {
    left: free.left + GAP,
    right: free.right - GAP,
    top: free.top + GAP,
    bottom: free.bottom - GAP,
  };
  const width = Math.min(CARD_WIDTH, room.right - room.left);
  const sides = [number.right + GAP, number.left - GAP - width];
  const beside = sides.find(
    (left) => left >= room.left && left + width <= room.right,
  );
  const isHigh = number.top + number.bottom < room.top + room.bottom;
  const left =
    beside ??
    clamp(
      (number.left + number.right - width) / 2,
      room.left,
      room.right - width,
    );
  if (isHigh) {
    const under = beside === undefined ? number.bottom + GAP : number.top;
    const top = Math.max(room.top, under);
    return { left, width, top, maxHeight: room.bottom - top };
  }
  const over = beside === undefined ? number.top - GAP : number.bottom;
  const bottom = Math.min(room.bottom, over);
  return {
    left,
    width,
    bottom: height - bottom,
    maxHeight: bottom - room.top,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
