import { FicheRef, PlaceType } from '../../apis/archive-api';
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

/** A type of place that a world has, and how many. */
export interface TypeChoice {
  type: string;
  label: string;
  count: number;
}

/** The types of these places, the most frequent first, « Autres » at the end. */
export function typeChoices(places: readonly FicheRef[]): TypeChoice[] {
  const counts = new Map<string, number>();
  for (const { kind } of places) {
    const type = kind ?? 'autre';
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return [...counts]
    .map(([type, count]) => ({
      type,
      label: PLACE_TYPES_PLURAL[type as PlaceType] ?? placeType(type).label,
      count,
    }))
    .sort(
      (a, b) =>
        Number(a.type === 'autre') - Number(b.type === 'autre') ||
        b.count - a.count,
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

/** Each half keeps its order. */
export function picturedFirst(places: readonly FicheRef[]): FicheRef[] {
  return [
    ...places.filter(({ thumb }) => thumb),
    ...places.filter(({ thumb }) => !thumb),
  ];
}
