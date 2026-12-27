/** The width of the ground, and its highest hill, in blocks. */
export const COLUMNS = 120;
export const ROWS = 9;
/** Without months to draw, the hills stay low. */
const LOW_ROWS = 5;
const LOW_HILLS = 14;

/**
 * The height of each column of blocks. Every month is a hill, as high as what the archive tells of it: the
 * silhouette of a season says when it was alive.
 */
export function groundOf(counts: readonly number[], seed: string): number[] {
  return counts.length > 1
    ? hills(counts, ROWS, seed)
    : hills(lowHills(seed), LOW_ROWS, seed);
}

/** Under the grass. It also covers the side of the steps: a hill is not a pile of floating blocks. */
export function soilOf(ground: readonly number[]): number[] {
  return ground.map(
    (height, column) =>
      Math.min(
        height,
        ground[column - 1] ?? height,
        ground[column + 1] ?? height,
      ) - 1,
  );
}

/** The outline of the ground, for the « d » of an SVG path. */
export function outlineOf(heights: readonly number[]): string {
  let path = `M0 ${ROWS}`;
  let start = 0;
  heights.forEach((height, column) => {
    if (heights[column + 1] !== height) {
      path += `V${ROWS - height}h${column + 1 - start}`;
      start = column + 1;
    }
  });
  return `${path}V${ROWS}z`;
}

function hills(
  counts: readonly number[],
  rows: number,
  seed: string,
): number[] {
  const random = randomFrom(seed);
  const highest = Math.max(1, ...counts);
  let bump = 0;
  return Array.from({ length: COLUMNS }, (_, column) => {
    // Halfway between two months, halfway between their heights
    const place = ((column + 0.5) / COLUMNS) * counts.length - 0.5;
    const left = Math.max(0, Math.floor(place));
    const right = Math.min(counts.length - 1, left + 1);
    const share = Math.min(1, Math.max(0, place - left));
    const count = counts[left] * (1 - share) + counts[right] * share;
    // Nothing is flat in Minecraft
    if (column % 3 === 0) {
      bump = Math.round(random() * 2 - 1);
    }
    const height = 1 + Math.round((count / highest) * (rows - 1)) + bump;
    return Math.min(rows, Math.max(1, height));
  });
}

function lowHills(seed: string): number[] {
  const random = randomFrom(seed);
  return Array.from({ length: LOW_HILLS }, () => random());
}

/** Always the same numbers for a seed, on the server and in the browser. */
function randomFrom(seed: string): () => number {
  let state = 7;
  for (const letter of seed) {
    state = (state * 31 + letter.charCodeAt(0)) % 2147483647;
  }
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}
