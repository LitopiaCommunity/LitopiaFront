import { FicheRef } from '../../../apis/archive-api';
import { PlaceBranch } from '../../place-branch';
import { boxSizes, BoxSize } from './box-size';

/** The pictures of a large box, beside its own. A narrow box hides the last. */
const GLIMPSES = 6;

/** A place that holds others, as its box shows it. */
export interface PlaceBox {
  place: FicheRef;
  /** All the places inside. */
  count: number;
  size: BoxSize;
  /** The place whose picture the box shows: itself, or else one of those inside. */
  cover: FicheRef | null;
  /** Others inside whose pictures the box shows. */
  glimpses: FicheRef[];
  inside: BoxContent;
}

export interface BoxContent {
  boxes: PlaceBox[];
  /** The places that hold nothing. */
  alone: FicheRef[];
}

export function boxContent({
  sets,
  alone,
}: Pick<PlaceBranch, 'sets' | 'alone'>): BoxContent {
  const sizes = boxSizes(sets.map(({ count }) => count));
  return {
    boxes: sets.map((set, index) => {
      const [cover = null, ...others] = picturedPlaces(set);
      return {
        place: set.place,
        count: set.count,
        size: sizes[index],
        cover,
        glimpses: others.slice(0, GLIMPSES),
        inside: boxContent(set),
      };
    }),
    alone,
  };
}

/** The place, then those inside, the nearest first. Each picture comes once. */
function picturedPlaces(branch: PlaceBranch): FicheRef[] {
  const byPicture = new Map<string, FicheRef>();
  let level = [branch];
  let places = [branch.place];
  while (places.length > 0) {
    for (const place of places) {
      if (place.thumb && !byPicture.has(place.thumb)) {
        byPicture.set(place.thumb, place);
      }
    }
    places = level.flatMap(({ sets, alone }) => [
      ...sets.map((set) => set.place),
      ...alone,
    ]);
    level = level.flatMap(({ sets }) => sets);
  }
  return [...byPicture.values()];
}
