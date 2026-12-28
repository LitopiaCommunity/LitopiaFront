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

/** In letters. Litopixel is wide: a name takes two lines rather than half of the map. */
const LONGEST_LINE = 18;

/** A name on one or two lines of about the same length, cut after a word when it is longer. */
export function nameLines(name: string): string[] {
  const words = name.trim().split(/\s+/);
  const whole = words.join(' ');
  if (whole.length <= LONGEST_LINE) {
    return [whole];
  }
  const [best] = words
    .slice(1)
    .map((_, index) => [
      words.slice(0, index + 1).join(' '),
      words.slice(index + 1).join(' '),
    ])
    .filter((lines) => longest(lines) <= LONGEST_LINE)
    .sort((one, other) => longest(one) - longest(other));
  return best ?? cutLines(words);
}

function longest(lines: readonly string[]): number {
  return Math.max(...lines.map(({ length }) => length));
}

/** Two lines as full as they can be, for a name that does not hold in them. */
function cutLines(words: readonly string[]): string[] {
  const first = fill(words);
  const others = words.slice(first.length);
  const second = fill(others);
  return second.length === others.length
    ? [first, second].filter(({ length }) => length > 0).map(cutWord)
    : [cutWord(first), withEllipsis(second)];
}

/** The first words that hold on a line; at least one. */
function fill(words: readonly string[]): readonly string[] {
  const end = words.findIndex(
    (_, index) =>
      index > 0 && words.slice(0, index + 1).join(' ').length > LONGEST_LINE,
  );
  return end < 0 ? words : words.slice(0, end);
}

/** Only a word alone is longer than its line. */
function cutWord(words: readonly string[]): string {
  const line = words.join(' ');
  return line.length > LONGEST_LINE
    ? `${line.slice(0, LONGEST_LINE - 1)}…`
    : line;
}

/** What says nothing before an ellipsis. */
const LINK_WORDS = /^(de|du|des|le|la|les|et|à|au|aux|en|sur|pour|un|une|&)$/i;

function withEllipsis(words: readonly string[]): string {
  const kept = [...words];
  while (
    kept.length > 1 &&
    (LINK_WORDS.test(kept.at(-1)!) || kept.join(' ').length >= LONGEST_LINE)
  ) {
    kept.pop();
  }
  const line = kept.join(' ').slice(0, LONGEST_LINE - 1);
  return `${line.replace(/[\s,;:.(–-]+$/, '')}…`;
}

/** In dots of Litopixel, with the space after it. */
const LETTER = 6;
const NARROW_LETTER = 4;
const NARROW = /[\s'’.,:;!|()ijlI-]/;

/** In dots: how wide the longest line of a name is. Reading it on the page would take a layout per name. */
export function widthInDots(lines: readonly string[]): number {
  return Math.max(
    0,
    ...lines.map((line) =>
      [...line].reduce(
        (width, letter) =>
          width + (NARROW.test(letter) ? NARROW_LETTER : LETTER),
        0,
      ),
    ),
  );
}
