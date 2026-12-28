// The open book of the stories, dot by dot: its cover and its pages, its binding, its bookmark, the corner of
// the page to turn. Drawn for Litopia. generate-pixel-art.mjs turns each one into a picture of
// src/pixel/art/.
//
// `colorAt(x, y)` gives the colour of a dot, or nothing where one sees through.

const INK = '#1f1210';
const LEATHER = {
  shine: '#c07a48',
  light: '#a05c34',
  base: '#84482a',
  shade: '#6d3920',
  dark: '#4c2415',
};
const GOLD = {
  shine: '#ffeeb0',
  light: '#ffd25e',
  base: '#e0a22c',
  shade: '#a86c18',
  dark: '#6b4210',
};
const PAPER = {
  page: '#f8efd6',
  fibre: '#f3e6c4',
  aged: '#ecd9ac',
  sheet: '#e3cf9f',
  fold: '#c9ae78',
  edge: '#a98a55',
  gap: '#7d5f34',
};
const RIBBON = {
  shine: '#f4777a',
  light: '#e5484d',
  base: '#c4313a',
  shade: '#9c2530',
  dark: '#6b1620',
};

/** Numbers between 0 and 1, the same ones at every run. */
function chance(seed) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** A number between 0 and 1 for each dot. */
function noise(width, height, seed) {
  const random = chance(seed);
  const values = Array.from({ length: width * height }, random);
  return (x, y) => values[y * width + x];
}

/** How far each place of an edge is worn: by runs of a few dots, like torn paper. */
function wornEdge(length, seed) {
  const random = chance(seed);
  const depths = [];
  while (depths.length < length) {
    const depth = Math.floor(random() ** 1.6 * 3);
    depths.push(...Array(2 + Math.floor(random() * 5)).fill(depth));
  }
  return depths.slice(0, length);
}

// ---------- the cover and the pages ----------
/** In dots. The leather around the pages, then the edges of the sheets, and what the corners need. */
const COVER = 8;
const SHEETS = 6;
const BORDER = COVER + SHEETS;
const CORNER = 22;
/** What comes back along the sides: wide enough for the eye not to see it. */
const TILE = 64;
const SIDE = CORNER * 2 + TILE;

/** The metal that protects a corner: `ring` from the outside, `along` from the corner. */
function cornerMetal(ring, along, grain) {
  // It ends in a point, in the middle of the leather
  const end = 20 - Math.floor(Math.abs(ring - 3.5)) * 2;
  if (along > end) {
    return undefined;
  }
  if (along === end || ring === 0 || ring === COVER - 1) {
    return INK;
  }
  const isRivet = (ring === 3 || ring === 4) && (along === 13 || along === 14);
  if (isRivet) {
    return ring === 3 && along === 13 ? GOLD.shine : GOLD.dark;
  }
  // A line is engraved all along
  if (ring === 5 && along > 5 && along < 17) {
    return GOLD.shade;
  }
  if (ring === 1) {
    return grain > 0.75 ? GOLD.shine : GOLD.light;
  }
  if (ring === COVER - 2 || along === end - 1) {
    return GOLD.shade;
  }
  return grain < 0.12 ? GOLD.shade : grain > 0.86 ? GOLD.light : GOLD.base;
}

/** Old leather, sewn all around. The light comes from above. */
function leather(ring, along, isLit, grain) {
  if (ring === 0) {
    return INK;
  }
  if (ring === COVER - 1) {
    return INK;
  }
  if (ring === 1) {
    const [worn, usual] = isLit
      ? [LEATHER.shine, LEATHER.light]
      : [LEATHER.shade, LEATHER.dark];
    return grain > 0.7 ? worn : usual;
  }
  if (ring === 4) {
    // The thread goes in and out of the leather
    const stitch = along % 8;
    return stitch < 4 ? (stitch === 0 ? '#d9b26a' : '#f0d494') : LEATHER.dark;
  }
  if (ring === COVER - 2) {
    return LEATHER.dark;
  }
  return grain < 0.16
    ? LEATHER.shade
    : grain > 0.9
      ? LEATHER.light
      : LEATHER.base;
}

/** The edges of the sheets, one under the other, then the page. `depth` counts from the leather. */
function paper(depth, worn, grain) {
  const inside = depth - SHEETS + 1 - worn;
  if (inside < 0) {
    if (depth === 0) {
      return PAPER.gap;
    }
    const isGap = depth % 2 === 0;
    // The sheets are not all as long
    return (isGap && grain > 0.14) || (!isGap && grain < 0.1)
      ? PAPER.edge
      : depth < 3
        ? PAPER.fold
        : PAPER.sheet;
  }
  return inside === 0 ? PAPER.edge : agedPage(inside, grain);
}

/** The older the paper, the nearer its edge. */
function agedPage(inside, grain) {
  if (grain < 0.62 - inside * 0.085) {
    return inside < 3 && grain < 0.2 ? PAPER.sheet : PAPER.aged;
  }
  return grain > 0.955 ? PAPER.fibre : PAPER.page;
}

/** A frame for « border-image »: its corners, then what comes back between them. */
function drawBook() {
  const grain = noise(SIDE, SIDE, 28);
  const worn = {
    left: wornEdge(SIDE, 5),
    right: wornEdge(SIDE, 12),
    bottom: wornEdge(SIDE, 31),
  };
  return {
    width: SIDE,
    height: SIDE,
    colorAt(x, y) {
      const fromX = Math.min(x, SIDE - 1 - x);
      const fromY = Math.min(y, SIDE - 1 - y);
      const isLeft = x < SIDE / 2;
      const isTop = y < SIDE / 2;
      const corner = fromX + fromY;
      if (corner < 3) {
        return undefined;
      }
      const ring = Math.min(fromX, fromY);
      const shade = grain(x, y);
      if (ring < COVER) {
        const along = Math.max(fromX, fromY);
        if (corner === 3) {
          return INK;
        }
        const isLit = isTop
          ? fromY <= fromX || isLeft
          : isLeft && fromX < fromY;
        // The thread is even between the corners
        const place = (fromX < fromY ? y : x) - CORNER + 8 * 8;
        return (
          cornerMetal(ring, along, shade) ?? leather(ring, place, isLit, shade)
        );
      }
      const side = paper(
        fromX - COVER,
        isLeft ? worn.left[y] : worn.right[y],
        shade,
      );
      // Above, one only sees the page, in the shade of the cover
      const across =
        isTop && fromY === COVER
          ? PAPER.fold
          : isTop && fromY === COVER + 1
            ? PAPER.sheet
            : isTop
              ? agedPage(fromY - COVER - 1, shade)
              : paper(fromY - COVER, worn.bottom[x], shade);
      const isNearerSide = fromX - COVER < (isTop ? SHEETS : fromY - COVER);
      const isDeep = fromX >= CORNER && fromY >= CORNER;
      if (isDeep) {
        return shade > 0.965 ? PAPER.fibre : PAPER.page;
      }
      if (isNearerSide) {
        return side;
      }
      return fromX < fromY || (isTop && fromX < CORNER && across === PAPER.page)
        ? side
        : across;
    },
  };
}

// ---------- the binding ----------
const SPINE_WIDTH = 22;
const THREAD_TILE = 24;
const HOLLOW = [
  '#6d4f2a',
  '#a5814c',
  '#c4a772',
  '#d3b984',
  '#dfc997',
  '#e6d4a6',
  '#ecddb4',
];

/** Where the two pages meet: the back of the cover above and below, the hollow of the paper, the thread. */
function drawSpine() {
  const height = BORDER * 2 + THREAD_TILE;
  const grain = noise(SPINE_WIDTH, height, 9);
  return {
    width: SPINE_WIDTH,
    height,
    colorAt(x, y) {
      const fromY = Math.min(y, height - 1 - y);
      const half = SPINE_WIDTH / 2;
      const side = x < half ? half - 1 - x : x - half;
      const shade = grain(x, y);
      if (fromY < COVER) {
        if (side > 8) {
          return undefined;
        }
        if (side === 8 || fromY === 0 || fromY === COVER - 1) {
          return INK;
        }
        // A gold band on each side of the round back
        if (side === 6 || side === 7) {
          return fromY === 1
            ? GOLD.shine
            : side === 7 || fromY === COVER - 2
              ? GOLD.shade
              : GOLD.base;
        }
        if (side === 5) {
          return LEATHER.dark;
        }
        return side < 2
          ? shade > 0.7
            ? LEATHER.shine
            : LEATHER.light
          : side < 4 && shade > 0.2
            ? LEATHER.base
            : LEATHER.shade;
      }
      const stitch = (y - BORDER + THREAD_TILE) % 12;
      const isInside = y >= BORDER && y < BORDER + THREAD_TILE;
      if (isInside && stitch > 1 && stitch < 9) {
        // It leans, from a hole of one page to a hole of the other
        const at = half + 1 - Math.floor((stitch - 2) / 2.4);
        if (x === at || x === at - 1) {
          return x === at ? RIBBON.shade : RIBBON.light;
        }
        if (x === at + 1) {
          return HOLLOW[0];
        }
      }
      if (side < HOLLOW.length) {
        return shade > 0.8 && side > 1 ? HOLLOW[side - 1] : HOLLOW[side];
      }
      return shade < 0.75 - (side - HOLLOW.length) * 0.2
        ? HOLLOW.at(-1)
        : undefined;
    },
  };
}

// ---------- the bookmark ----------
const RIBBON_WIDTH = 10;
const RIBBON_HEIGHT = 27;

/** It comes out from under the page, goes over the cover and hangs. */
function drawRibbon() {
  const grain = noise(RIBBON_WIDTH, RIBBON_HEIGHT, 17);
  /** Where it goes over the edge of the cover. */
  const bend = BORDER;
  const isCloth = (x, y) => {
    const fromX = Math.min(x, RIBBON_WIDTH - 1 - x);
    // The end is cut like the tail of a swallow
    return (
      fromX > 0 && y >= 0 && y < RIBBON_HEIGHT - 1 - Math.max(0, fromX - 1)
    );
  };
  return {
    width: RIBBON_WIDTH,
    height: RIBBON_HEIGHT,
    colorAt(x, y) {
      if (!isCloth(x, y)) {
        return isCloth(x - 1, y) || isCloth(x + 1, y) || isCloth(x, y - 1)
          ? INK
          : undefined;
      }
      if (y < 2) {
        return RIBBON.dark;
      }
      if (y === bend) {
        return RIBBON.shine;
      }
      if (y === bend + 1 || y === bend + 2) {
        return RIBBON.shade;
      }
      // Two gold threads
      if (y === 20 || y === 18) {
        return x === 1 ? GOLD.light : x === 8 ? GOLD.shade : GOLD.base;
      }
      if (x === 1) {
        return RIBBON.shine;
      }
      if (x === RIBBON_WIDTH - 2) {
        return RIBBON.shade;
      }
      return grain(x, y) < 0.18 ? RIBBON.base : RIBBON.light;
    },
  };
}

// ---------- the corner of the page to turn ----------
const FOLD_SIZES = [9, 12, 16];
const FOLD_SIDE = 16;

/** Side by side: at rest, under the mouse, ready to turn. The page below shows where it is lifted. */
function drawFold() {
  const grain = noise(FOLD_SIDE * FOLD_SIZES.length, FOLD_SIDE, 3);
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
        return across < 3 ? PAPER.fold : PAPER.sheet;
      }
      if (across === 0) {
        return PAPER.gap;
      }
      if (left === 0 || top === 0) {
        return PAPER.edge;
      }
      return across === -1 || grain(x, y) < 0.15 ? PAPER.fibre : '#fffaf0';
    },
  };
}

export const BOOK_PICTURES = {
  book: drawBook(),
  spine: drawSpine(),
  ribbon: drawRibbon(),
  fold: drawFold(),
};
