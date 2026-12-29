import { PlaceType } from '../../../apis/archive-api';
import { fichePath } from '../../../archive/fiche-path';
import { formatNumber, typeset } from '../../../archive/french-text';
import { Circle } from '../circle-tree';

/** A place as the lists under the circles name it, with all that it holds. */
export interface ListedPlace {
  id: string;
  name: string;
  type: PlaceType;
  path: string;
  /** How many places it holds, at every depth. */
  count: string;
  places: readonly ListedPlace[];
}

/** What a circle holds: first the places that hold others, in the order of the circles, then the rest by name. */
export function listedPlaces({ children }: Circle): ListedPlace[] {
  const places = children.map((circle) => ({
    id: circle.id,
    name: typeset(circle.name),
    type: circle.type ?? 'autre',
    path: fichePath('place', circle.id),
    count: formatNumber(circle.placeCount),
    places: listedPlaces(circle),
  }));
  return [
    ...places.filter(holdsOthers),
    ...places
      .filter((place) => !holdsOthers(place))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr', { numeric: true })),
  ];
}

export function holdsOthers({ places }: ListedPlace): boolean {
  return places.length > 0;
}
