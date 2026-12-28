// The open book of the stories, dot by dot: its cover and its pages, its binding, its bookmark, the corner of
// the page to turn. Drawn for Litopia, with dots as large as those of the icons: few tones, in flat patches,
// never a lone speck. generate-pixel-art.mjs turns each one into a picture of src/pixel/art/.
//
// `colorAt(x, y)` gives the colour of a dot, or nothing where one sees through. The numbers of dots are also
// in anecdote-card.component.scss.

const INK = "#1f1712";
const LEATHER = {
  light: "#a05c34",
  base: "#84482a",
  dark: "#54291a",
};
const THREAD = "#f0d494";
const GOLD = {
  shine: "#ffeeb0",
  light: "#ffd25e",
  base: "#e0a22c",
  shade: "#a86c18",
};
const PAPER = {
  lifted: "#fffaf0",
  page: "#f8efd6",
  fibre: "#f1e4c0",
  aged: "#ecd9ac",
  sheet: "#e3cf9f",
  fold: "#c9ae78",
  edge: "#a98a55",
  gap: "#7d5f34",
};
const RIBBON = {
  shine: "#f4777a",
  light: "#e5484d",
  shade: "#b02a35",
  dark: "#6b1620",
};

/** How far each place of an edge has aged: by runs of a few dots. */
function agedEdge(length, seed) {
  let state = seed;
  const random = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  const depths = [];
  while (depths.length < length) {
    const depth = 1 + Math.floor(random() * 3);
    depths.push(...Array(3 + Math.floor(random() * 6)).fill(depth));
  }
  return depths.slice(0, length);
}

// ---------- the cover and the pages ----------
/** In dots. The leather around the pages, then the edges of the sheets, and what the corners need. */
const COVER = 5;
const SHEETS = 3;
const BORDER = COVER + SHEETS;
const CORNER = 12;
/** What comes back along the sides. Even, like the book: the middle falls between two dots. */
const TILE = 60;
const SIDE = CORNER * 2 + TILE;
/** Where the paper shows its fibres: from a place, to the right. */
const FIBRES = [
  [9, 7, 3],
  [38, 13, 2],
  [22, 26, 2],
  [51, 33, 3],
  [6, 44, 2],
  [33, 52, 3],
];

/** The metal that protects a corner: `ring` from the outside, `along` from the corner. */
function cornerMetal(ring, along) {
  // It ends in a point, in the middle of the leather
  const end = 11 - Math.abs(ring - 2) * 2;
  if (along > end) {
    return undefined;
  }
  if (along === end || ring === 0 || ring === COVER - 1) {
    return INK;
  }
  if (ring === 2 && along === 6) {
    return GOLD.shade;
  }
  return [GOLD.light, GOLD.base, GOLD.shade][ring - 1];
}

/** Old leather, sewn all around. The light comes from above. */
function leather(ring, along, isLit) {
  if (ring === 0 || ring === COVER - 1) {
    return INK;
  }
  if (ring === 1) {
    return isLit ? LEATHER.light : LEATHER.base;
  }
  // The thread goes in and out of the leather
  if (ring === 2) {
    return along % 6 < 3 ? THREAD : LEATHER.dark;
  }
  return isLit ? LEATHER.base : LEATHER.dark;
}

/** The edges of the sheets, one under the other, then the page. `depth` counts from the leather. */
function paper(depth, aged) {
  return (
    [PAPER.gap, PAPER.sheet, PAPER.edge][depth] ??
    (depth - SHEETS < aged ? PAPER.aged : PAPER.page)
  );
}

/** A frame for « border-image »: its corners, then what comes back between them. */
function drawBook() {
  const aged = {
    left: agedEdge(SIDE, 5),
    right: agedEdge(SIDE, 12),
    top: agedEdge(SIDE, 23),
    bottom: agedEdge(SIDE, 31),
  };
  const isFibre = (x, y) =>
    FIBRES.some(
      ([left, top, length]) =>
        y === CORNER + top && x >= CORNER + left && x < CORNER + left + length,
    );
  return {
    width: SIDE,
    height: SIDE,
    colorAt(x, y) {
      const fromX = Math.min(x, SIDE - 1 - x);
      const fromY = Math.min(y, SIDE - 1 - y);
      const isLeft = x < SIDE / 2;
      const isTop = y < SIDE / 2;
      if (fromX + fromY < 2) {
        return undefined;
      }
      if (fromX + fromY === 2) {
        return INK;
      }
      const ring = Math.min(fromX, fromY);
      if (ring < COVER) {
        const isLit = isTop
          ? fromY <= fromX || isLeft
          : isLeft && fromX < fromY;
        return (
          cornerMetal(ring, Math.max(fromX, fromY)) ??
          leather(ring, fromX < fromY ? y : x, isLit)
        );
      }
      if (isFibre(x, y)) {
        return PAPER.fibre;
      }
      const side = fromX - COVER;
      const across = fromY - COVER;
      // Above, one only sees the page, in the shade of the cover
      if (isTop && across === 0) {
        return PAPER.fold;
      }
      const depth = isTop ? side : Math.min(side, across);
      if (depth < SHEETS) {
        return paper(depth, 0);
      }
      const isAged =
        side - SHEETS < aged[isLeft ? "left" : "right"][y] ||
        (isTop ? across <= aged.top[x] : across - SHEETS < aged.bottom[x]);
      return isAged ? PAPER.aged : PAPER.page;
    },
  };
}

// ---------- the binding ----------
const SPINE_WIDTH = 14;
const THREAD_TILE = 20;
const HOLLOW = [
  "#6d4f2a",
  "#a5814c",
  PAPER.fold,
  "#dcc692",
  PAPER.aged,
  PAPER.aged,
];

/** Where the two pages meet: the back of the cover above and below, the hollow of the paper, the thread. */
function drawSpine() {
  const height = BORDER * 2 + THREAD_TILE;
  return {
    width: SPINE_WIDTH,
    height,
    colorAt(x, y) {
      const fromY = Math.min(y, height - 1 - y);
      const half = SPINE_WIDTH / 2;
      const side = x < half ? half - 1 - x : x - half;
      if (fromY < COVER) {
        if (side === half - 1 || fromY === 0 || fromY === COVER - 1) {
          return INK;
        }
        // A gold band on each side of the round back
        if (side === half - 2) {
          return [GOLD.light, GOLD.base, GOLD.shade][fromY - 1];
        }
        return side === half - 3
          ? LEATHER.dark
          : side < 2
            ? LEATHER.light
            : LEATHER.base;
      }
      const stitch = (y - BORDER + THREAD_TILE) % 10;
      if (y >= BORDER && y < BORDER + THREAD_TILE && stitch > 1 && stitch < 8) {
        // It leans, from a hole of one page to a hole of the other
        const at = half + 1 - Math.floor((stitch - 2) / 2);
        if (x === at || x === at - 1) {
          return x === at ? RIBBON.shade : RIBBON.light;
        }
      }
      return HOLLOW[side];
    },
  };
}

// ---------- the bookmark ----------
const RIBBON_WIDTH = 7;
const RIBBON_HEIGHT = 16;
/** How far its end goes in the wind, in dots: at rest, then on each side. */
const RIBBON_SWAYS = [0, -1, -3, 1, 2];
const RIBBON_ROOM = 3;
const RIBBON_FRAME = RIBBON_WIDTH + 2 * RIBBON_ROOM;

/** It comes out from under the page, goes over the cover and hangs. Side by side, how the wind bends it. */
function drawRibbon() {
  const ribbonAt = (x, y) => {
    const fromX = Math.min(x, RIBBON_WIDTH - 1 - x);
    // The end is cut like the tail of a swallow
    const end = RIBBON_HEIGHT - 1 - Math.max(0, fromX - 1);
    if (fromX < 0 || y > end) {
      return undefined;
    }
    if (fromX === 0 || y === end) {
      return INK;
    }
    if (y === 0) {
      return RIBBON.dark;
    }
    // Over the edge of the cover
    if (y === BORDER) {
      return RIBBON.shine;
    }
    if (y === BORDER + 1) {
      return RIBBON.shade;
    }
    if (y === BORDER + 3) {
      return GOLD.light;
    }
    return x === 1
      ? RIBBON.shine
      : x === RIBBON_WIDTH - 2
        ? RIBBON.shade
        : RIBBON.light;
  };
  return {
    width: RIBBON_FRAME * RIBBON_SWAYS.length,
    height: RIBBON_HEIGHT,
    colorAt(x, y) {
      const sway = RIBBON_SWAYS[Math.floor(x / RIBBON_FRAME)];
      const hanging = Math.max(0, y - BORDER) / (RIBBON_HEIGHT - 1 - BORDER);
      const shift = RIBBON_ROOM + Math.round(sway * hanging);
      return ribbonAt((x % RIBBON_FRAME) - shift, y);
    },
  };
}

// ---------- the corner of the page to turn ----------
const FOLD_SIZES = [6, 8, 10];
const FOLD_SIDE = 10;

/** Side by side: at rest, under the mouse, ready to turn. The page below shows where it is lifted. */
function drawFold() {
  return {
    width: FOLD_SIDE * FOLD_SIZES.length,
    height: FOLD_SIDE,
    colorAt(x, y) {
      const size = FOLD_SIZES[Math.floor(x / FOLD_SIDE)];
      const left = (x % FOLD_SIDE) - (FOLD_SIDE - size);
      const top = y - (FOLD_SIDE - size);
      if (left < 0 || top < 0) {
        return undefined;
      }
      const across = left + top - (size - 1);
      if (across > 0) {
        return across === 1 ? PAPER.fold : PAPER.sheet;
      }
      if (across === 0) {
        return PAPER.gap;
      }
      return left === 0 || top === 0 ? PAPER.edge : PAPER.lifted;
    },
  };
}

export const BOOK_PICTURES = {
  book: drawBook(),
  spine: drawSpine(),
  ribbon: drawRibbon(),
  fold: drawFold(),
};
