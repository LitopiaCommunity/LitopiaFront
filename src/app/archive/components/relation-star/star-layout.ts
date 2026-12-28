/**
 * Where to put the people around a player: a star whose sectors are the types of links. Pure functions,
 * without any measure of the page nor any chance: the server and the browser find the same places.
 */

export interface StarPerson {
  id: string;
  name: string;
  /** Its sector: one of the `order` given to starLayout(). */
  type: string;
  /** From 0 to 1: the size of the head. */
  closeness: number;
}

/** The room given to a star, in pixels. */
export interface StarBox {
  /** The widths at which nothing may overlap. The places are found for the first one, then stretched. */
  widths: readonly [number, ...number[]];
  height: number;
  /** Between the outer ring and the edges, for half a head and its name. */
  marginX: number;
  marginY: number;
  /** The sizes of the inner ring to try, 1 being the outer one. Empty: a single ring. */
  innerRings: readonly number[];
  /** The empty places after each sector. */
  sectorGap: number;
  minHead: number;
  maxHead: number;
  /** A longer name is cut. */
  maxLabel: number;
  /** The same, from ROOMY_WIDTH. */
  roomyLabel?: number;
  /** The player in the middle, with his name under him. */
  centre: { width: number; height: number };
}

export interface StarNode {
  id: string;
  /** The middle of the head, from 0 to 100. */
  x: number;
  y: number;
  /** In pixels. */
  size: number;
  ring: 'inner' | 'outer';
  /** In the upper half, the name is above the head: the line arrives from below. */
  labelAbove: boolean;
}

/** In pixels: the line of a name, with its space. */
export const LABEL_HEIGHT = 20;
/** The width of a star from which the names can be longer: star-graph.component.scss knows it too. */
export const ROOMY_WIDTH = 1000;
/** In pixels: how far the icons go beyond the corners of the head, on the other side. */
export const ICON_OVERHANG = 10;
/** In pixels: an average letter of a name. */
const LETTER_WIDTH = 7.8;
/** Of the table that measures the ellipse. */
const ARC_STEPS = 720;
/** What goes beyond the frame costs more than what overlaps. */
const OUTSIDE_COST = 20;
/** The whole star turns by these parts of a place, until nothing overlaps. */
const TURNS = [0, 1, -1, 2, -2, 3, -3, 4].map((eighths) => eighths / 8);

interface Place {
  person: StarPerson;
  /** Its rank around the star, empty places included. */
  slot: number;
  ring: StarNode['ring'];
}

/**
 * `people` come with the closest first, `order` lists the sectors clockwise from the top. With two rings,
 * the closest of each sector are inside. Everyone keeps his own angle: no line crosses a head.
 */
export function starLayout(
  people: readonly StarPerson[],
  order: readonly string[],
  box: StarBox,
): StarNode[] {
  const hasTwoRings = box.innerRings.length > 0;
  let best: StarNode[] = [];
  let lowestCost = Infinity;
  for (const isOdd of hasTwoRings ? [false, true] : [false]) {
    const { places, slotCount } = placesOf(people, order, box, isOdd);
    for (const innerRing of hasTwoRings ? box.innerRings : [1]) {
      for (const turn of TURNS) {
        const nodes = nodesOf(places, slotCount, turn, innerRing, box);
        const cost = overlapCost(nodes, people, box);
        if (cost < lowestCost) {
          best = nodes;
          lowestCost = cost;
        }
        if (cost === 0) {
          return best;
        }
      }
    }
  }
  return best;
}

/** `isOdd`: which of the inner and outer places come first. */
function placesOf(
  people: readonly StarPerson[],
  order: readonly string[],
  box: StarBox,
  isOdd: boolean,
): { places: Place[]; slotCount: number } {
  const sectors = order
    .map((type) => people.filter((person) => person.type === type))
    .filter((sector) => sector.length > 0);
  const gap = sectors.length > 1 ? box.sectorGap : 0;
  const hasTwoRings = box.innerRings.length > 0;
  const places: Place[] = [];
  let slot = 0;
  for (const sector of sectors) {
    const slots = sector.map((_, index) => {
      const isInner = hasTwoRings && (places.length + index) % 2 === +isOdd;
      return { slot: slot + index, ring: isInner ? 'inner' : 'outer' } as const;
    });
    const closestFirst = [
      ...slots.filter(({ ring }) => ring === 'inner'),
      ...slots.filter(({ ring }) => ring === 'outer'),
    ];
    places.push(
      ...sector.map((person, index) => ({ person, ...closestFirst[index] })),
    );
    slot += sector.length + gap;
  }
  return { places, slotCount: slot };
}

function nodesOf(
  places: readonly Place[],
  slotCount: number,
  turn: number,
  innerRing: number,
  box: StarBox,
): StarNode[] {
  const [width] = box.widths;
  const radiusX = width / 2 - box.marginX;
  const radiusY = box.height / 2 - box.marginY;
  const angleAt = ellipse(radiusX, radiusY);
  return places.map(({ person, slot, ring }) => {
    const angle = angleAt((slot + turn) / slotCount);
    const scale = ring === 'inner' ? innerRing : 1;
    const x = 50 + ((radiusX * scale * Math.cos(angle)) / width) * 100;
    const y = 50 + ((radiusY * scale * Math.sin(angle)) / box.height) * 100;
    return {
      id: person.id,
      x: rounded(x),
      y: rounded(y),
      size: headSize(person, box),
      ring,
      labelAbove: rounded(y) < 50,
    };
  });
}

function headSize({ closeness }: StarPerson, box: StarBox): number {
  const part = Math.min(1, Math.max(0, closeness));
  return Math.round(box.minHead + (box.maxHead - box.minHead) * part);
}

/**
 * The angle that corresponds to a part of the way around an ellipse, from its top and clockwise. With
 * regular angles, the heads would be too close on the left and on the right.
 */
function ellipse(radiusX: number, radiusY: number): (part: number) => number {
  const angleOf = (step: number) =>
    -Math.PI / 2 + (2 * Math.PI * step) / ARC_STEPS;
  const lengths = [0];
  for (let step = 1; step <= ARC_STEPS; step++) {
    const from = angleOf(step - 1);
    const to = angleOf(step);
    lengths.push(
      lengths[step - 1] +
        Math.hypot(
          radiusX * (Math.cos(to) - Math.cos(from)),
          radiusY * (Math.sin(to) - Math.sin(from)),
        ),
    );
  }
  return (part) => {
    const length = (((part % 1) + 1) % 1) * lengths[ARC_STEPS];
    const step = Math.max(
      1,
      lengths.findIndex((end) => end >= length),
    );
    const start = lengths[step - 1];
    return angleOf(step - 1 + (length - start) / (lengths[step] - start));
  };
}

interface Rectangle {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Zero when nothing overlaps nor goes out of the frame, at any of the widths. */
export function overlapCost(
  nodes: readonly StarNode[],
  people: readonly StarPerson[],
  box: StarBox,
): number {
  const names = new Map(people.map(({ id, name }) => [id, name]));
  return box.widths.reduce((cost, width) => {
    const rectangles = [
      centreRectangle(width, box),
      ...nodes.map((node) =>
        nodeRectangle(node, names.get(node.id) ?? '', width, box),
      ),
    ];
    return rectangles.reduce(
      (sum, rectangle, index) =>
        sum +
        outside(rectangle, width, box.height) * OUTSIDE_COST +
        rectangles
          .slice(index + 1)
          .reduce((area, other) => area + shared(rectangle, other), 0),
      cost,
    );
  }, 0);
}

function centreRectangle(width: number, { height, centre }: StarBox) {
  return {
    left: (width - centre.width) / 2,
    right: (width + centre.width) / 2,
    top: (height - centre.height) / 2,
    bottom: (height + centre.height) / 2,
  };
}

function nodeRectangle(
  { x, y, size, labelAbove }: StarNode,
  name: string,
  width: number,
  { height, maxLabel, roomyLabel = maxLabel }: StarBox,
): Rectangle {
  const middleX = (x / 100) * width;
  const middleY = (y / 100) * height;
  const longest = width < ROOMY_WIDTH ? maxLabel : roomyLabel;
  const label = Math.min(longest, name.length * LETTER_WIDTH);
  const halfWidth = Math.max(size + 2 * ICON_OVERHANG, label) / 2;
  const [above, below] = labelAbove
    ? [LABEL_HEIGHT, ICON_OVERHANG]
    : [ICON_OVERHANG, LABEL_HEIGHT];
  return {
    left: middleX - halfWidth,
    right: middleX + halfWidth,
    top: middleY - size / 2 - above,
    bottom: middleY + size / 2 + below,
  };
}

function outside(rectangle: Rectangle, width: number, height: number): number {
  return (
    Math.max(0, -rectangle.left) +
    Math.max(0, rectangle.right - width) +
    Math.max(0, -rectangle.top) +
    Math.max(0, rectangle.bottom - height)
  );
}

function shared(one: Rectangle, other: Rectangle): number {
  const width =
    Math.min(one.right, other.right) - Math.max(one.left, other.left);
  const height =
    Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top);
  return width > 0 && height > 0 ? width * height : 0;
}

function rounded(value: number): number {
  return Math.round(value * 100) / 100;
}
