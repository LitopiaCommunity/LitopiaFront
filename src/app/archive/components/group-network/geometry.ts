/** The sizes of the drawing of the ties between groups, in pixels. */

/** A size of drawing. */
export interface Format {
  /** The smallest width at which it is used. */
  width: number;
  /** The room of a name. */
  nodeWidth: number;
  /** The width of a letter, with some margin. */
  letter: number;
  isWide: boolean;
}

export const NARROW: Format = {
  width: 300,
  nodeWidth: 94,
  letter: 7,
  isWide: false,
};
export const WIDE: Format = {
  width: 580,
  nodeWidth: 130,
  letter: 7.8,
  isWide: true,
};
/** For all the groups together. On a phone, it slides under the finger. */
export const WEB: Format = { ...WIDE, width: 680 };

/** The hexagon is above the name, and the ordinate of a group is the one of its hexagon. */
const HEXAGON = 40;
const LINE_HEIGHT = 17;
/** The small line under the name: « allié ». */
const DETAIL_HEIGHT = 16;

export interface LaidGroup {
  id: string;
  name: string;
}

/** A place in pixels, for the width of the format. */
export interface Spot {
  x: number;
  y: number;
}

/** A group with the room it takes: `above` and `below` its ordinate. */
export interface Sized extends LaidGroup {
  width: number;
  above: number;
  below: number;
}

export function sizeOf(group: LaidGroup, format: Format): Sized {
  const textHeight = linesOf(group.name, format) * LINE_HEIGHT;
  return {
    ...group,
    width: format.nodeWidth,
    above: HEXAGON / 2,
    below: HEXAGON / 2 + textHeight + DETAIL_HEIGHT,
  };
}

/** Whether two groups are too close to be read. */
export function overlap(
  one: Sized,
  at: Spot,
  other: Sized,
  otherAt: Spot,
  gap = 0,
): boolean {
  return (
    Math.abs(at.x - otherAt.x) < (one.width + other.width) / 2 + gap &&
    at.y - one.above < otherAt.y + other.below + gap &&
    otherAt.y - other.above < at.y + one.below + gap
  );
}

/** As the browser cuts them: between two words, or inside one that is too long. */
function linesOf(name: string, { nodeWidth, letter }: Format): number {
  const max = Math.floor(nodeWidth / letter);
  let lines = 1;
  let length = 0;
  for (const word of name.split(/[ \u200b-]+/)) {
    if (length > 0 && length + 1 + word.length > max) {
      lines++;
      length = 0;
    }
    length += (length > 0 ? 1 : 0) + word.length;
    lines += Math.floor((length - 1) / max);
    length = ((length - 1) % max) + 1;
  }
  return lines;
}
