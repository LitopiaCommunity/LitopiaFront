import { Dimension, Place } from '../../apis/archive-api';

/**
 * BlueMap only shows the world that is open now. For the older seasons, the archive publishes the tiles
 * of their maps, but no page that shows them yet.
 */
const LIVE_SEASON = 'ultime';
const LIVE_MAPS: Partial<Record<Dimension, string>> = {
  overworld: 'litopias9',
  nether: 'litopias9_the_nether',
  end: 'litopias9_the_end',
};

/** In blocks, for a place whose height is not known. */
const USUAL_HEIGHT = 70;
/** From the south, tilted, at 200 blocks: distance, rotation, angle, tilt, orthographic, mode. */
const VIEW = '200:0:0.9:0:0:perspective';

/** The address of a place on the live map; null when it cannot be seen there. */
export function liveMapUrl(
  { season, coord }: Pick<Place, 'season' | 'coord'>,
  blueMapUrl: string,
): string | null {
  const map = coord && LIVE_MAPS[coord.dimension];
  if (season !== LIVE_SEASON || !map) {
    return null;
  }
  const position = [coord.x, coord.y ?? USUAL_HEIGHT, coord.z].join(':');
  return `${blueMapUrl.replace(/\/$/, '')}/#${map}:${position}:${VIEW}`;
}
