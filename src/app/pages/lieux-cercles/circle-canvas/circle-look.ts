import { SEASON_COLORS } from '../../../archive/season-colors';
import { FAMILIES, Family, familyOf } from '../circle-family';
import { Circle, isLost } from '../circle-tree';
import { Band, Dot } from './dot-disc';

/** Red, green and blue, from 0 to 255. */
export type Color = readonly [number, number, number];

/** The colours of the theme, and those of the families. */
export interface Palette {
  /** The hollow that the circles stand in. */
  ground: Color;
  card: Color;
  edge: Color;
  text: Color;
  families: Record<Family, Color>;
}

/** What the visitor does with a circle. */
export interface CircleState {
  isHovered: boolean;
  isChosen: boolean;
  isFocused: boolean;
  /** Another family is asked for. */
  isDimmed: boolean;
}

/** How a circle is painted, for its size. */
export interface CircleLook {
  bands: Band[];
  floor: Dot;
  /** A ring of dashes, instead of the bands. */
  dash: { width: number; color: Dot } | null;
}

const WHITE: Color = [255, 255, 255];
const BLACK: Color = [0, 0, 0];

/** In dots: from this width, a circle has an edge. The smaller ones are only a spot of colour. */
const WITH_EDGE = 8;
/** From this width, its ring is thicker. */
const LARGE = 40;

export function mix(from: Color, to: Color, part: number): Color {
  return [0, 1, 2].map(
    (index) => from[index] + (to[index] - from[index]) * part,
  ) as unknown as Color;
}

export function dotOf([red, green, blue]: Color): Dot {
  return (
    ((255 << 24) |
      (Math.round(blue) << 16) |
      (Math.round(green) << 8) |
      Math.round(red)) >>>
    0
  );
}

/** In dots, the ring of a place that holds nothing: its picture starts after it. */
export function ringOf(size: number): number {
  return size >= LARGE ? 3 : size >= WITH_EDGE ? 2 : 0;
}

/**
 * The seasons are blocks that stand in the hollow; what holds other places is dug in them; a place that holds
 * nothing is a token, in relief.
 */
export function lookOf(
  circle: Circle,
  size: number,
  palette: Palette,
  state: CircleState,
): CircleLook {
  const { ground, card } = palette;
  const own = colorOf(circle, palette);
  if (circle.kind === 'world' || circle.children.length > 0) {
    return holderLook(circle, own, size, palette, state);
  }
  const under = circle.parent ? floorOf(circle.parent, palette) : ground;
  const color = state.isDimmed ? mix(under, own, 0.14) : own;
  const lift = state.isHovered ? 0.2 : 0;
  const ring = ringOf(size);
  if (isLost(circle)) {
    return {
      bands: isMarked(state) ? marks(ring, palette, state) : [],
      floor: dotOf(mix(under, color, (ring > 0 ? 0.12 : 0.5) + lift)),
      dash:
        ring > 0 && !isMarked(state)
          ? { width: ring - 1, color: dotOf(color) }
          : null,
    };
  }
  if (ring === 0) {
    return {
      bands: size >= 4 ? [relief(color, 1, 0.25)] : [],
      floor: dotOf(mix(color, WHITE, lift)),
      dash: null,
    };
  }
  const face = mix(state.isDimmed ? under : card, color, 0.42 + lift);
  return {
    bands: isMarked(state)
      ? marks(ring, palette, state)
      : [
          state.isDimmed
            ? flat(mix(under, palette.edge, 0.3), 1)
            : flat(palette.edge, 1),
          relief(color, ring - 1, 0.35),
        ],
    floor: dotOf(face),
    dash: null,
  };
}

/** The side of a season, that shows under it as under a button. In dots. */
export function standOf(size: number): number {
  return size >= LARGE ? 3 : size >= 16 ? 2 : 1;
}

function holderLook(
  circle: Circle,
  color: Color,
  size: number,
  palette: Palette,
  state: CircleState,
): CircleLook {
  const isWorld = circle.kind === 'world';
  const bottom = floorOf(circle, palette);
  const floor = mix(bottom, color, state.isHovered ? 0.12 : 0);
  const edge = size >= 12 ? 1 : 0;
  const rim = isWorld
    ? size >= 60
      ? 3
      : size >= 20
        ? 2
        : 1
    : size >= 60
      ? 2
      : 1;
  const bands = isMarked(state)
    ? marks(edge + rim, palette, state)
    : [
        ...(edge ? [flat(palette.edge, edge)] : []),
        relief(color, rim, state.isHovered ? 0.5 : 0.35),
      ];
  // The ring casts its shadow in it: it is dug
  if (size >= 16) {
    bands.push({
      width: isWorld && size >= LARGE ? 2 : 1,
      lit: dotOf(mix(floor, BLACK, 0.4)),
      shade: dotOf(floor),
    });
  }
  return { bands, floor: dotOf(floor), dash: null };
}

function floorOf(circle: Circle, palette: Palette): Color {
  const color = colorOf(circle, palette);
  if (circle.kind === 'all') {
    return palette.ground;
  }
  return circle.kind === 'world'
    ? mix(palette.card, color, 0.14)
    : mix(palette.ground, color, 0.24);
}

function colorOf({ kind, type, world }: Circle, { families }: Palette): Color {
  const season = kind === 'world' && world ? hexOf(world.id) : null;
  return season ?? families[familyOf(type) ?? 'other'];
}

const seasons = new Map<string, Color | null>();

function hexOf(world: string): Color | null {
  let color = seasons.get(world);
  if (color === undefined) {
    const hex = (SEASON_COLORS as Record<string, string>)[world];
    const value = hex ? parseInt(hex.slice(1), 16) : null;
    color =
      value === null ? null : [value >> 16, (value >> 8) & 255, value & 255];
    seasons.set(world, color);
  }
  return color;
}

function isMarked({ isChosen, isFocused }: CircleState): boolean {
  return isChosen || isFocused;
}

/** Of the colour of the text, as wide as the ring that they replace. */
function marks(ring: number, { text, edge }: Palette, state: CircleState) {
  const width = state.isFocused ? ring : Math.min(ring, 2);
  return [
    flat(text, Math.max(1, width)),
    ...(ring > width ? [flat(edge, ring - width)] : []),
  ];
}

function flat(color: Color, width: number): Band {
  const dot = dotOf(color);
  return { width, lit: dot, shade: dot };
}

function relief(color: Color, width: number, strength: number): Band {
  return {
    width,
    lit: dotOf(mix(color, WHITE, strength)),
    shade: dotOf(mix(color, BLACK, strength)),
  };
}

/** @param read the value of a property of the styles */
export function paletteOf(read: (name: string) => Color): Palette {
  return {
    ground: read('background-color'),
    card: read('--litopia-card'),
    edge: read('--pixel-edge'),
    text: read('--litopia-text'),
    families: Object.fromEntries(
      FAMILIES.map(({ family }) => [family, read(`--family-${family}`)]),
    ) as Record<Family, Color>,
  };
}
