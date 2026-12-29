/**
 * The part of a row that a box takes. `beside` is a third as high as the box of two thirds that it
 * completes.
 */
export type BoxSize = 'whole' | 'two-thirds' | 'half' | 'beside' | 'third';

/** From this number of places inside, a box takes a whole row. */
const WHOLE = 20;
/** From this one, half a row. */
const HALF = 10;

/**
 * The more places a box holds, the larger it is. `counts` goes from the largest to the smallest, and the rows of
 * large boxes have no hole: one that is alone shares its row with the next box, however small.
 */
export function boxSizes(counts: readonly number[]): BoxSize[] {
  const wholes = counts.filter((count) => count >= WHOLE).length;
  const halves = counts.filter((count) => count >= HALF).length - wholes;
  const sizes = counts.map((_, index): BoxSize => {
    if (index < wholes) {
      return 'whole';
    }
    return index < wholes + halves ? 'half' : 'third';
  });
  if (halves % 2 === 1) {
    const last = wholes + halves - 1;
    const hasNext = last + 1 < counts.length;
    sizes[last] = hasNext ? 'two-thirds' : 'whole';
    if (hasNext) {
      sizes[last + 1] = 'beside';
    }
  }
  return sizes;
}
