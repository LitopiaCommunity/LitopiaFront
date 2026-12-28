import { PlaceType } from '../../../apis/archive-api';
import { PALETTE, PLACE_DRAWINGS } from './place-icon-drawings';

/** The side of a drawing, in dots, with its outline. */
const DRAWING_SIDE = 16;
/** Around it, the dark edge of its slot, then a line of its colour. */
const SLOT_EDGE = 2;
/** The side of the slot, in dots. Sharp at the multiples of it: 20, 40, 60 px. */
export const ICON_SIDE = DRAWING_SIDE + 2 * SLOT_EDGE;

const OUTLINE = PALETTE.K;

export const PLACE_TYPES = Object.keys(PLACE_DRAWINGS) as PlaceType[];

/** A type added to the archive after this site is « autre ». */
export function knownType(type: PlaceType): PlaceType {
  return type in PLACE_DRAWINGS ? type : 'autre';
}

/**
 * The ground of the slot of each type. The hues are those of the families of the circles
 * (lieux-cercles/_families.scss), that colour-blind people tell apart; inside a family, one is light, another
 * is dark.
 */
export const SLOT_COLORS: Readonly<Record<PlaceType, string>> = {
  base: '#d28e05',
  village: '#8a5410',
  ville: '#ffcb5c',
  shop: '#e24d8b',
  'quartier-commercant': '#8f2a63',
  ferme: '#0b8f5a',
  infrastructure: '#7fd6a8',
  spawn: '#338ced',
  monument: '#1f4f9c',
  'lieu-event': '#a5d3ff',
  naturel: '#c3cad3',
  autre: '#6f7883',
};

/** Everything of one colour in an icon, as the path of an SVG. */
export interface IconLayer {
  color: string;
  /** Of the light and the shade, over the ground of the slot. */
  opacity?: number;
  path: string;
}

const LAYERS = new Map<PlaceType, readonly IconLayer[]>();

export function placeIconLayers(type: PlaceType): readonly IconLayer[] {
  const known = knownType(type);
  const layers = LAYERS.get(known) ?? [
    ...slotLayers(SLOT_COLORS[known]),
    ...layersOf(PLACE_DRAWINGS[known]),
  ];
  LAYERS.set(known, layers);
  return layers;
}

/** The icon as an image, for `background-image`: a map shows hundreds of them. */
export function placeIconImage(type: PlaceType): string {
  const paths = placeIconLayers(type)
    .map(
      ({ color, opacity = 1, path }) =>
        `<path fill="${color}" fill-opacity="${opacity}" d="${path}"/>`,
    )
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIDE}" height="${ICON_SIDE}"` +
    ` viewBox="0 0 ${ICON_SIDE} ${ICON_SIDE}" shape-rendering="crispEdges">${paths}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** A slot of an inventory: a dark edge, a ground, the light on its top left and the shade on its bottom right. */
function slotLayers(ground: string): IconLayer[] {
  const inner = ICON_SIDE - 2;
  const line = inner - 1;
  return [
    { color: OUTLINE, path: `M0 0h${ICON_SIDE}v${ICON_SIDE}h-${ICON_SIDE}z` },
    { color: ground, path: `M1 1h${inner}v${inner}h-${inner}z` },
    {
      color: '#ffffff',
      opacity: 0.4,
      path: `M1 1h${line}v1h-${line - 1}v${line - 1}h-1z`,
    },
    {
      color: '#000000',
      opacity: 0.3,
      path: `M${inner} 2h1v${line}h-${line}v-1h${line - 1}z`,
    },
  ];
}

/** One layer per colour: its runs of dots are rectangles one dot high, inside the edge of the slot. */
function layersOf(drawing: string): IconLayer[] {
  const paths = new Map<string, string>();
  outlined(drawing.trim().split('\n')).forEach((row, y) => {
    row.forEach((color, x) => {
      if (color && color !== row[x - 1]) {
        const end = row.findIndex((other, at) => at > x && other !== color);
        const length = (end < 0 ? row.length : end) - x;
        const run = `M${x + SLOT_EDGE} ${y + SLOT_EDGE}h${length}v1h-${length}z`;
        paths.set(color, (paths.get(color) ?? '') + run);
      }
    });
  });
  return [...paths].map(([color, path]) => ({ color, path }));
}

/** The colours of a drawing in its square, with a dark dot wherever a coloured one touches the void. */
function outlined(rows: readonly string[]): (string | null)[][] {
  const colorAt = (x: number, y: number) =>
    PALETTE[rows[y - 1]?.[x - 1] as keyof typeof PALETTE] ?? null;
  const dots = Array.from({ length: DRAWING_SIDE }, (_, index) => index);
  return dots.map((y) =>
    dots.map((x) => {
      const isBeside = [
        colorAt(x - 1, y),
        colorAt(x + 1, y),
        colorAt(x, y - 1),
        colorAt(x, y + 1),
      ].some(Boolean);
      return colorAt(x, y) ?? (isBeside ? OUTLINE : null);
    }),
  );
}
