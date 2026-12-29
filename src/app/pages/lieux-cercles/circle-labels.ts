import { Circle } from './circle-tree';
import { View } from './circle-view';

/** The width of a text on one line, in pixels. The letters of 16 px are those of the titles, Litopixel. */
export type TextWidth = (text: string, fontSize: number) => number;

/** The only size where Litopixel is sharp and still small. */
export const PIXEL_FONT_SIZE = 16;

/** The part of the page that shows the circles, in pixels: a square, and what spills over on each side. */
export interface Frame {
  width: number;
  height: number;
}

/** A name on the circles, in pixels from the centre of the frame. */
export interface CircleLabel {
  id: string;
  lines: string[];
  /** Its middle. */
  x: number;
  y: number;
  fontSize: number;
  /** `edge`: on the edge of a circle that holds others. `picture`: on the picture of a place. */
  kind: 'world' | 'edge' | 'inside' | 'picture';
}

const FONT_SIZES = {
  world: 13,
  edge: 13,
  inside: 12,
  picture: 12,
};
/** In pixels: in a smaller square, the wide letters of Litopixel would leave no room for some seasons. */
const MIN_SIDE_FOR_PIXELS = 500;
const LINE_HEIGHT = 1.25;
/** What the frame of a name adds to it, on both sides together. */
const FRAME_WIDTH = 18;
const FRAME_HEIGHT = 8;
/** Between two names. */
const GAP = 3;
/** In pixels: in a smaller circle, no name would fit. */
const MIN_RADIUS = 16;
/** A smaller picture would disappear under a name. */
const MIN_RADIUS_ON_PICTURE = 46;
/** Below the current level, how many levels are named: more would hide the circles. */
const MAX_LEVELS = 2;
const MAX_LINES = 4;
const MAX_LABELS = 70;

/** In pixels: from this radius, the picture of a place can be recognised. */
const MIN_PICTURE_RADIUS = 14;
const MAX_PICTURES = 48;

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function sideOf({ width, height }: Frame): number {
  return Math.min(width, height);
}

/** Where a circle is, in pixels from the centre of the frame. */
export function onScreen({ x, y, r }: Circle, view: View, frame: Frame) {
  const scale = sideOf(frame) / view.width;
  return { x: (x - view.x) * scale, y: (y - view.y) * scale, r: r * scale };
}

/**
 * The names that fit: inside their circle, or on its edge when it holds others, and never on another name.
 * The worlds come first, then the largest circles.
 */
export function circleLabels(
  circles: readonly Circle[],
  around: Circle,
  view: View,
  frame: Frame,
  textWidth: TextWidth,
): CircleLabel[] {
  const labels: CircleLabel[] = [];
  const taken: Box[] = [];
  const candidates = circles
    .filter(
      ({ kind, depth }) =>
        kind === 'world' || depth <= around.depth + MAX_LEVELS,
    )
    .sort((a, b) => rank(a) - rank(b) || b.r - a.r);
  const worlds = candidates
    .filter(({ kind }) => kind === 'world')
    .map((world) => ({ id: world.id, ...onScreen(world, view, frame) }));
  const worldFontSize =
    sideOf(frame) < MIN_SIDE_FOR_PIXELS ? FONT_SIZES.world : PIXEL_FONT_SIZE;
  for (const circle of candidates) {
    const at = onScreen(circle, view, frame);
    const isNamed = circle.kind === 'world' || at.r >= MIN_RADIUS;
    const label = isNamed && labelOf(circle, at, worldFontSize, textWidth);
    if (!label) {
      continue;
    }
    // A world has several places for its name, so that the smallest ones are named too
    const choices =
      circle.kind === 'world' ? aroundWorld(label, at, textWidth) : [label];
    for (const choice of choices) {
      const box = boxOf(choice, textWidth);
      const isFree = !taken.some((other) => overlap(box, other));
      // Off its circle, a name on another world would seem to be its own
      const isOnCircle =
        choice.x === at.x && Math.abs(choice.y - at.y) < at.r + 1;
      const isClear =
        isOnCircle ||
        !worlds.some((world) => world.id !== circle.id && covers(box, world));
      if (isWithin(box, frame) && isFree && isClear) {
        labels.push(choice);
        taken.push(box);
        break;
      }
    }
    if (labels.length === MAX_LABELS) {
      break;
    }
  }
  return labels;
}

/** The places whose picture can be seen, the largest first. */
export function picturedCircles(
  circles: readonly Circle[],
  view: View,
  frame: Frame,
): Circle[] {
  return circles
    .filter((circle) => {
      if (!circle.place?.thumb || circle.children.length > 0) {
        return false;
      }
      const { x, y, r } = onScreen(circle, view, frame);
      return (
        r >= MIN_PICTURE_RADIUS &&
        Math.abs(x) < frame.width / 2 + r &&
        Math.abs(y) < frame.height / 2 + r
      );
    })
    .sort((a, b) => b.r - a.r)
    .slice(0, MAX_PICTURES);
}

function rank({ kind, children }: Circle): number {
  return kind === 'world' ? 0 : children.length > 0 ? 1 : 2;
}

function labelOf(
  { id, kind, name, place, children }: Circle,
  { x, y, r }: { x: number; y: number; r: number },
  worldFontSize: number,
  textWidth: TextWidth,
): CircleLabel | null {
  if (kind === 'world' || children.length > 0) {
    const fontSize = kind === 'world' ? worldFontSize : FONT_SIZES.edge;
    // A world is always named, however small it is
    const lines =
      kind === 'world'
        ? [name]
        : onEdge(name, 2 * r - FRAME_WIDTH, (text) =>
            textWidth(text, fontSize),
          );
    if (!lines) {
      return null;
    }
    return {
      id,
      lines,
      x,
      y: y - r,
      fontSize,
      kind: kind === 'world' ? 'world' : 'edge',
    };
  }
  const isPictured = !!place?.thumb;
  if (isPictured && r < MIN_RADIUS_ON_PICTURE) {
    return null;
  }
  const label = isPictured ? 'picture' : 'inside';
  const fontSize = FONT_SIZES[label];
  // At the bottom of a picture, to leave it in sight
  const below = isPictured ? r * 0.45 : 0;
  const lines = linesIn(name, r, below, fontSize, textWidth);
  return lines && { id, lines, x, y: y + below, fontSize, kind: label };
}

/** Cuts a name between its words so that it holds in a circle, `below` its centre. Null if it cannot. */
function linesIn(
  name: string,
  radius: number,
  below: number,
  fontSize: number,
  textWidth: TextWidth,
): string[] | null {
  const maxLines = below > 0 ? 2 : MAX_LINES;
  for (let count = 1; count <= maxLines; count++) {
    const half = below + (count * fontSize * LINE_HEIGHT) / 2;
    if (half >= radius) {
      return null;
    }
    // As wide as the circle at its first and last lines, where it is the narrowest
    const room = 2 * Math.sqrt(radius ** 2 - half ** 2) - 8;
    const lines = wrapped(name, room, (text) => textWidth(text, fontSize));
    if (lines && lines.length <= count) {
      return lines;
    }
  }
  return null;
}

/** On one line or, in a smaller circle, on two of about the same width: more would hide what it holds. */
function onEdge(
  name: string,
  room: number,
  widthOf: (text: string) => number,
): string[] | null {
  if (widthOf(name) <= room) {
    return [name];
  }
  const words = name.split(' ');
  let best: string[] | null = null;
  let least = room;
  for (let count = 1; count < words.length; count++) {
    const lines = [
      words.slice(0, count).join(' '),
      words.slice(count).join(' '),
    ];
    const width = Math.max(...lines.map(widthOf));
    if (width <= least) {
      best = lines;
      least = width;
    }
  }
  return best;
}

function wrapped(
  name: string,
  room: number,
  widthOf: (text: string) => number,
): string[] | null {
  const lines: string[] = [];
  for (const word of name.split(' ')) {
    if (widthOf(word) > room) {
      return null;
    }
    const last = lines.at(-1);
    if (last !== undefined && widthOf(`${last} ${word}`) <= room) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/** On its edge at the top, at the bottom, then beside it, above it and under it. */
function aroundWorld(
  label: CircleLabel,
  { x, y, r }: { x: number; y: number; r: number },
  textWidth: TextWidth,
): CircleLabel[] {
  const aside =
    r + (textWidth(label.lines[0], label.fontSize) + FRAME_WIDTH) / 2 + GAP;
  const outside = (label.fontSize * LINE_HEIGHT + FRAME_HEIGHT) / 2 + GAP;
  return [
    label,
    { ...label, y: y + r },
    { ...label, x: x - aside, y },
    { ...label, x: x + aside, y },
    { ...label, y: y - r - outside },
    { ...label, y: y + r + outside },
  ];
}

function boxOf(
  { lines, x, y, fontSize, kind }: CircleLabel,
  textWidth: TextWidth,
): Box {
  const isFramed = kind === 'world' || kind === 'edge';
  const width =
    Math.max(...lines.map((line) => textWidth(line, fontSize))) +
    (isFramed ? FRAME_WIDTH : 0);
  const height =
    lines.length * fontSize * LINE_HEIGHT + (isFramed ? FRAME_HEIGHT : 0);
  return {
    left: x - width / 2,
    right: x + width / 2,
    top: y - height / 2,
    bottom: y + height / 2,
  };
}

function isWithin(box: Box, { width, height }: Frame): boolean {
  return (
    box.left >= -width / 2 &&
    box.right <= width / 2 &&
    box.top >= -height / 2 &&
    box.bottom <= height / 2
  );
}

function covers(
  { left, right, top, bottom }: Box,
  { x, y, r }: { x: number; y: number; r: number },
): boolean {
  const dx = x - Math.max(left, Math.min(right, x));
  const dy = y - Math.max(top, Math.min(bottom, y));
  return Math.hypot(dx, dy) < r;
}

function overlap(a: Box, b: Box): boolean {
  return (
    a.left < b.right + GAP &&
    b.left < a.right + GAP &&
    a.top < b.bottom + GAP &&
    b.top < a.bottom + GAP
  );
}
