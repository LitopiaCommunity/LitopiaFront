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
/** Across a phone: four types, their title and the button. It may then cover its number. */
const LOW_CARD = { width: 420, height: 380 };
/** Between the number and its card, and around the card. */
const GAP = 12;

/**
 * Where the card of a group opens: beside its number, or else at the bottom of the map when it is too narrow.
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
  const left = [number.right + GAP, number.left - GAP - CARD_WIDTH].find(
    (side) => side >= room.left && side + CARD_WIDTH <= room.right,
  );
  if (left === undefined) {
    const width = Math.min(LOW_CARD.width, room.right - room.left);
    const under = room.bottom - number.bottom - GAP;
    return {
      left: (room.left + room.right - width) / 2,
      width,
      bottom: height - room.bottom,
      maxHeight: Math.min(
        room.bottom - room.top,
        Math.max(LOW_CARD.height, under),
      ),
    };
  }
  if (number.top + number.bottom < room.top + room.bottom) {
    const top = Math.max(room.top, number.top);
    return { left, width: CARD_WIDTH, top, maxHeight: room.bottom - top };
  }
  const bottom = Math.min(room.bottom, number.bottom);
  return {
    left,
    width: CARD_WIDTH,
    bottom: height - bottom,
    maxHeight: bottom - room.top,
  };
}
