import { PlaceType } from '../../../apis/archive-api';
import { PALETTE, PLACE_DRAWINGS } from './place-icon-drawings';

/** The side of an icon, in dots, with its outline. Sharp at the multiples of it: 16, 32, 48 px. */
export const ICON_SIDE = 16;

const OUTLINE = PALETTE.K;

export const PLACE_TYPES = Object.keys(PLACE_DRAWINGS) as PlaceType[];

/** A type added to the archive after this site is « autre ». */
export function knownType(type: PlaceType): PlaceType {
  return type in PLACE_DRAWINGS ? type : 'autre';
}

/** Everything of one colour in an icon, as the path of an SVG. */
export interface IconLayer {
  color: string;
  path: string;
}

const LAYERS = new Map<PlaceType, readonly IconLayer[]>();

export function placeIconLayers(type: PlaceType): readonly IconLayer[] {
  const known = knownType(type);
  const layers = LAYERS.get(known) ?? layersOf(PLACE_DRAWINGS[known]);
  LAYERS.set(known, layers);
  return layers;
}

/** The icon as an image, for `background-image`: a map shows hundreds of them. */
export function placeIconImage(type: PlaceType): string {
  const paths = placeIconLayers(type)
    .map(({ color, path }) => `<path fill="${color}" d="${path}"/>`)
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIDE}" height="${ICON_SIDE}"` +
    ` viewBox="0 0 ${ICON_SIDE} ${ICON_SIDE}" shape-rendering="crispEdges">${paths}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** One layer per colour: its runs of dots are rectangles one dot high. */
function layersOf(drawing: string): IconLayer[] {
  const paths = new Map<string, string>();
  outlined(drawing.trim().split('\n')).forEach((row, y) => {
    row.forEach((color, x) => {
      if (color && color !== row[x - 1]) {
        const end = row.findIndex((other, at) => at > x && other !== color);
        const length = (end < 0 ? row.length : end) - x;
        const run = `M${x} ${y}h${length}v1h-${length}z`;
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
  const dots = Array.from({ length: ICON_SIDE }, (_, index) => index);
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
