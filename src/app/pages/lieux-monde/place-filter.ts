import { FicheRef } from '../../apis/archive-api';
import {
  countTypes,
  TypeChoice,
} from '../../archive/components/type-filter/type-filter.component';
import { simplified } from '../../archive/french-text';
import { placeTypePlural } from '../../archive/labels';
import { picturedFirst } from '../../archive/refs';

/** What a visitor looks for first in a world: where the players gathered, then what they built. */
const FIRST_TYPES: readonly (string | null)[] = [
  'spawn',
  'ville',
  'village',
  'quartier-commercant',
  'lieu-event',
  'monument',
  'base',
];

/** Those that have a picture first, then the spawn and the towns. The same types keep their order. */
export function mainPlacesFirst(places: readonly FicheRef[]): FicheRef[] {
  const typeRank = ({ kind }: FicheRef) => {
    const rank = FIRST_TYPES.indexOf(kind);
    return rank < 0 ? FIRST_TYPES.length : rank;
  };
  return picturedFirst([...places].sort((a, b) => typeRank(a) - typeRank(b)));
}

/** The types of these places, the most frequent first, « Autres » at the end. */
export function typeChoices(places: readonly FicheRef[]): TypeChoice[] {
  return countTypes(
    places.map(({ kind }) => kind ?? 'autre'),
    placeTypePlural,
  );
}

/** The places of one type, of which the page only shows a few. */
export interface PlaceShelf extends TypeChoice {
  places: FicheRef[];
}

/** Two rows of three. */
const SHELF_SIZE = 6;

/** What a visitor looks for first, then the largest types, « Autres » at the end. */
export function shelvesByType(places: readonly FicheRef[]): PlaceShelf[] {
  const rank = (type: string) => {
    const index = FIRST_TYPES.indexOf(type);
    return index < 0 ? FIRST_TYPES.length : index;
  };
  return typeChoices(places)
    .sort((a, b) => rank(a.type) - rank(b.type))
    .map((choice) => ({
      ...choice,
      places: spreadOut(filterPlaces(places, choice.type, '')),
    }));
}

/**
 * Taken all along the list, that is by name: three copies of the same labyrinth follow each other in it.
 * Those with a picture, if there are enough of them.
 */
function spreadOut(places: readonly FicheRef[]): FicheRef[] {
  const pictured = places.filter(({ thumb }) => thumb);
  const from = pictured.length < SHELF_SIZE ? picturedFirst(places) : pictured;
  const step = Math.max(1, from.length / SHELF_SIZE);
  return Array.from(
    { length: Math.min(SHELF_SIZE, from.length) },
    (_, index) => from[Math.floor(index * step)],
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
