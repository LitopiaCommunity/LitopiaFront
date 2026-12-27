import { FicheRef, PlaceType } from '../../apis/archive-api';
import {
  countTypes,
  TypeChoice,
} from '../../archive/components/type-filter/type-filter.component';
import { simplified } from '../../archive/french-text';
import { placeType } from '../../archive/labels';

const PLACE_TYPES_PLURAL: Record<PlaceType, string> = {
  base: 'Bases',
  ville: 'Villes',
  village: 'Villages',
  shop: 'Boutiques',
  'quartier-commercant': 'Quartiers commerçants',
  monument: 'Monuments',
  ferme: 'Fermes',
  infrastructure: 'Infrastructures',
  spawn: 'Spawns',
  'lieu-event': 'Lieux d’événement',
  naturel: 'Lieux naturels',
  autre: 'Autres',
};

/** The types of these places, the most frequent first, « Autres » at the end. */
export function typeChoices(places: readonly FicheRef[]): TypeChoice[] {
  return countTypes(
    places.map(({ kind }) => kind ?? 'autre'),
    (type) => PLACE_TYPES_PLURAL[type as PlaceType] ?? placeType(type).label,
  );
}

/** The places of a type (null: all of them) whose name holds every word of the search, in any order. */
export function filterPlaces(
  places: readonly FicheRef[],
  type: string | null,
  search: string,
): FicheRef[] {
  const words = simplified(search).split(/\s+/).filter(Boolean);
  return places.filter(({ kind, name }) => {
    const simpleName = simplified(name);
    return (
      (type === null || (kind ?? 'autre') === type) &&
      words.every((word) => simpleName.includes(word))
    );
  });
}
