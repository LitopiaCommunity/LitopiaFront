import { Circle } from '../circle-tree';

/** In pixels, the side of a dot: --pixel-dot, that the edges of the buttons are made of. */
export const DOT = 2;

/** A circle made of dots: where its box starts, and its width, in dots from the corner of the drawing. */
export interface Disc {
  left: number;
  top: number;
  size: number;
}

/** « 0xAABBGGRR »: a dot, as the canvas of a browser keeps it. */
export type Dot = number;

/** A ring of a disc. The light comes from the top left, as on the blocks of the site. */
export interface Band {
  width: number;
  lit: Dot;
  shade: Dot;
}

/** The dots of a drawing, line after line. */
export interface DotGrid {
  dots: Uint32Array;
  width: number;
  height: number;
}

/** The same shape wherever the circle is: whole dots only. @param scale dots in a unit of the circles */
export function discOf({ x, y, r }: Circle, scale: number): Disc {
  const size = Math.max(1, Math.round(2 * r * scale));
  return {
    left: Math.round(x * scale - size / 2),
    top: Math.round(y * scale - size / 2),
    size,
  };
}

/** What is left of a disc, inside a ring. */
export function inside({ left, top, size }: Disc, ring: number): Disc {
  return { left: left + ring, top: top + ring, size: size - 2 * ring };
}

/** Its first dot on a line, and the one after its last. Null where it has none. */
function lineOf(size: number, line: number): [number, number] | null {
  const radius = size / 2;
  const down = line + 0.5 - radius;
  const across2 = radius ** 2 - down ** 2;
  if (across2 < 0) {
    return null;
  }
  const start = Math.ceil(radius - Math.sqrt(across2) - 0.5);
  return [start, size - start];
}

/** A full disc, of two colours on each side of its diagonal. */
export function fillDisc(
  { dots, width, height }: DotGrid,
  { left, top, size }: Disc,
  lit: Dot,
  shade = lit,
) {
  const last = Math.min(height, top + size);
  for (let y = Math.max(0, top); y < last; y++) {
    const line = lineOf(size, y - top);
    if (!line) {
      continue;
    }
    const start = Math.max(0, left + line[0]);
    const end = Math.min(width, left + line[1]);
    if (end <= start) {
      continue;
    }
    const row = y * width;
    if (lit === shade) {
      dots.fill(lit, row + start, row + end);
      continue;
    }
    const diagonal = left + size - 1 - (y - top);
    const middle = Math.max(start, Math.min(end, diagonal));
    dots.fill(lit, row + start, row + middle);
    dots.fill(shade, row + middle, row + end);
  }
}

/** Rings, from the outside to the inside, then what they hold. */
export function paintDisc(
  grid: DotGrid,
  disc: Disc,
  bands: readonly Band[],
  floor: Dot,
) {
  let rest = disc;
  for (const { width, lit, shade } of bands) {
    fillDisc(grid, rest, lit, shade);
    rest = inside(rest, width);
    if (rest.size <= 0) {
      return;
    }
  }
  fillDisc(grid, rest, floor);
}

/** In dots: a dash and the gap after it. */
const DASH = 7;

/** A dotted ring, over what is already there. */
export function dashDisc(
  { dots, width, height }: DotGrid,
  disc: Disc,
  ring: number,
  color: Dot,
) {
  const { left, top, size } = disc;
  const radius = size / 2;
  const dashes = Math.max(4, Math.round((Math.PI * size) / DASH));
  const last = Math.min(height, top + size);
  for (let y = Math.max(0, top); y < last; y++) {
    const line = lineOf(size, y - top);
    if (!line) {
      continue;
    }
    const hole = lineOf(size - 2 * ring, y - top - ring);
    for (let x = line[0]; x < line[1]; x++) {
      if (hole && x === hole[0] + ring) {
        x = hole[1] + ring;
      }
      const column = left + x;
      if (x >= line[1] || column < 0 || column >= width) {
        continue;
      }
      const angle = Math.atan2(y - top + 0.5 - radius, x + 0.5 - radius);
      const turn = (angle / (2 * Math.PI) + 1) * dashes;
      if (turn % 1 < 0.55) {
        dots[y * width + column] = color;
      }
    }
  }
}

const outlines = new Map<number, string>();

/** The steps of a disc, for a clip-path in parts of its box: a picture is cut like what is around it. */
export function outlineOf(size: number): string {
  let outline = outlines.get(size);
  if (outline === undefined) {
    const right: string[] = [];
    const left: string[] = [];
    for (let line = 0; line < size; line++) {
      const [start, end] = lineOf(size, line) ?? [size / 2, size / 2];
      const [above, under] = [line, line + 1].map((y) => part(y, size));
      right.push(`${part(end, size)} ${above}`, `${part(end, size)} ${under}`);
      left.unshift(
        `${part(start, size)} ${under}`,
        `${part(start, size)} ${above}`,
      );
    }
    outline = `M${[...right, ...left].join('L')}Z`;
    outlines.set(size, outline);
  }
  return outline;
}

function part(dots: number, size: number): string {
  return String(+(dots / size).toFixed(4));
}
