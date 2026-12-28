import { PlaceType } from '../../../apis/archive-api';

/** The side of a drawing, in pixels. */
export const ICON_SIDE = 9;

/** One drawing per type of place, pixel by pixel, as the items of the game. */
const DRAWINGS: Record<PlaceType, readonly string[]> = {
  // A house
  base: [
    '....#....',
    '...###...',
    '..#####..',
    '.#######.',
    '#########',
    '.##.#.##.',
    '.#######.',
    '.###.###.',
    '.###.###.',
  ],
  // A castle
  ville: [
    '#.#...#.#',
    '###...###',
    '###...###',
    '###.#.###',
    '#########',
    '#########',
    '###...###',
    '###...###',
    '###...###',
  ],
  // Two houses
  village: [
    '..#......',
    '.###.....',
    '#####.#..',
    '.###.###.',
    '.######..',
    '.##.#####',
    '....#.#.#',
    '....##.##',
    '....##.##',
  ],
  // An emerald
  shop: [
    '...###...',
    '..#...#..',
    '.#.###.#.',
    '.#.###.#.',
    '.#.###.#.',
    '.#.###.#.',
    '.#.###.#.',
    '..#...#..',
    '...###...',
  ],
  // A stall and its awning
  'quartier-commercant': [
    '#########',
    '#.#.#.#.#',
    '#.#.#.#.#',
    '#########',
    '.#.....#.',
    '.#.....#.',
    '.#######.',
    '.#######.',
    '.#.....#.',
  ],
  // A column
  monument: [
    '.#######.',
    '..#####..',
    '..#.#.#..',
    '..#.#.#..',
    '..#.#.#..',
    '..#.#.#..',
    '..#####..',
    '.#######.',
    '#########',
  ],
  // Wheat
  ferme: [
    '....#....',
    '..#.#.#..',
    '.##.#.##.',
    '.#..#..#.',
    '..#.#.#..',
    '.##.#.##.',
    '...###...',
    '....#....',
    '....#....',
  ],
  // A pickaxe
  infrastructure: [
    '..####...',
    '.....##..',
    '......##.',
    '.....#.##',
    '....#..##',
    '...#....#',
    '..#.....#',
    '.#.......',
    '#........',
  ],
  // The four directions
  spawn: [
    '....#....',
    '...###...',
    '....#....',
    '.#..#..#.',
    '####.####',
    '.#..#..#.',
    '....#....',
    '...###...',
    '....#....',
  ],
  // A flag
  'lieu-event': [
    '.#.......',
    '.######..',
    '.########',
    '.#######.',
    '.######..',
    '.#.......',
    '.#.......',
    '.#.......',
    '###......',
  ],
  // A tree
  naturel: [
    '...###...',
    '..#####..',
    '.#######.',
    '.#######.',
    '.#######.',
    '...#.#...',
    '....#....',
    '....#....',
    '...###...',
  ],
  // A chest
  autre: [
    '.........',
    '.#######.',
    '#########',
    '#########',
    '####.####',
    '.........',
    '####.####',
    '#########',
    '#########',
  ],
};

/** Under a dark drawing, on the map as in the lists. */
const COLORS: Record<PlaceType, string> = {
  base: '#6fc3df',
  ville: '#f0a04b',
  village: '#e6c86e',
  shop: '#5fd68a',
  'quartier-commercant': '#c99bf0',
  monument: '#ff8f80',
  ferme: '#c5dc6a',
  infrastructure: '#b3bcd8',
  spawn: '#ffffff',
  'lieu-event': '#ff9fd0',
  naturel: '#6cc7a4',
  autre: '#c9b49a',
};

/** A type added to the archive after this site is « autre ». */
export function placeColor(type: PlaceType): string {
  return COLORS[type] ?? COLORS.autre;
}

/** The drawing as the path of an SVG: one rectangle per run of pixels. */
export function placeIconPath(type: PlaceType): string {
  return (DRAWINGS[type] ?? DRAWINGS.autre)
    .flatMap((row, y) =>
      [...row.matchAll(/#+/g)].map(
        ({ 0: run, index }) => `M${index} ${y}h${run.length}v1h-${run.length}z`,
      ),
    )
    .join('');
}
