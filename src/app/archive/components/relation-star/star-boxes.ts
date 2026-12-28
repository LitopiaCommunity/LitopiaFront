import { StarBox } from './star-layout';

/** On a narrow screen, more heads would be too small for a finger: the closest ones are shown. */
export const MAX_NARROW = 8;
/** From this number of people, the closest ones make a second ring. */
const TWO_RINGS_FROM = 10;

type Shape = Pick<
  StarBox,
  | 'widths'
  | 'height'
  | 'marginY'
  | 'sectorGap'
  | 'minHead'
  | 'maxHead'
  | 'maxLabel'
  | 'roomyLabel'
>;

/**
 * From 720 px: star-graph.component.scss knows this number too. The star is as wide as the page, up to
 * the widest of `widths`: a few people stay close to the player, rather than at the two ends of the page.
 * `name` is his.
 */
export function wideBox(count: number, name: string): StarBox {
  return {
    ...wideShape(count),
    marginX: 70,
    innerRings:
      count >= TWO_RINGS_FROM ? [0.56, 0.5, 0.62, 0.53, 0.59, 0.65, 0.68] : [],
    centre: centreOf(name, 126, 104),
  };
}

function wideShape(count: number): Shape {
  if (count <= 4) {
    return {
      widths: [720],
      height: 350,
      marginY: 58,
      sectorGap: 0.2,
      minHead: 52,
      maxHead: 72,
      maxLabel: 150,
    };
  }
  if (count < TWO_RINGS_FROM) {
    return {
      widths: [880, 720, 800],
      height: 400,
      marginY: 48,
      sectorGap: 0.4,
      minHead: 40,
      maxHead: 56,
      maxLabel: 150,
    };
  }
  return count <= 14
    ? {
        widths: [880, 720, 800, 1000, 1118],
        height: 500,
        marginY: 48,
        sectorGap: 0.6,
        minHead: 36,
        maxHead: 56,
        maxLabel: 130,
      }
    : {
        widths: [720, 800, 880, 1000, 1118],
        height: 680,
        marginY: 48,
        sectorGap: 0.6,
        minHead: 36,
        maxHead: 48,
        maxLabel: 100,
        roomyLabel: 160,
      };
}

/** Below 720 px, down to the smallest phones. */
export function narrowBox(count: number, name: string): StarBox {
  return {
    widths: [290, 324, 400, 480, 560, 640],
    height: count <= 4 ? 320 : count <= 6 ? 400 : 460,
    marginX: 44,
    marginY: 46,
    innerRings: [],
    sectorGap: 0.3,
    minHead: 34,
    maxHead: 44,
    maxLabel: 84,
    centre: centreOf(name, 96, 88),
  };
}

/** His head, or his name if it is wider. */
function centreOf(name: string, maxWidth: number, height: number) {
  const width = Math.min(maxWidth, Math.max(72, name.length * 8.6));
  return { width, height };
}
