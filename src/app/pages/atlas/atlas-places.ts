import { AtlasPlace, PlaceType } from '../../apis/archive-api';
import { simplified } from '../../archive/french-text';

/** Where the players gathered: what a visitor looks for first in a world. */
const WEIGHTS: Partial<Record<PlaceType, number>> = {
  ville: 60,
  spawn: 60,
  village: 40,
  'quartier-commercant': 30,
};
const WEIGHT_OF_EVENT = 4;
const WEIGHT_OF_CHILD = 3;

/** From this importance on, a place is worth a large pin on the map of a whole world. */
export const MAJOR = 20;

/** What each place holds directly, by its id. */
export type Children = ReadonlyMap<string, readonly AtlasPlace[]>;

export function childrenOf(places: readonly AtlasPlace[]): Children {
  const children = new Map<string, AtlasPlace[]>();
  for (const place of places) {
    if (place.parent) {
      children.set(place.parent, [
        ...(children.get(place.parent) ?? []),
        place,
      ]);
    }
  }
  return children;
}

export function importanceOf(place: AtlasPlace, children: Children): number {
  return (
    (WEIGHTS[place.type] ?? 0) +
    place.eventCount * WEIGHT_OF_EVENT +
    (children.get(place.id)?.length ?? 0) * WEIGHT_OF_CHILD
  );
}

/** The most important ones, those that have a picture first. */
export function landmarksOf(
  places: readonly AtlasPlace[],
  max: number,
): AtlasPlace[] {
  const children = childrenOf(places);
  return places
    .map((place) => ({ place, importance: importanceOf(place, children) }))
    .filter(({ importance }) => importance > 0)
    .sort(
      (a, b) =>
        Number(!!b.place.thumb) - Number(!!a.place.thumb) ||
        b.importance - a.importance,
    )
    .slice(0, max)
    .map(({ place }) => place);
}

/** A line of the list, moved to the right under the place that holds it. */
export interface PlaceRow {
  place: AtlasPlace;
  depth: number;
}

/**
 * The places as a tree, flattened. A place whose parent is not among them (in another dimension, or of a
 * type that is hidden) stands at the root. `main`: the towns, and what holds other places.
 */
export function placeRows(places: readonly AtlasPlace[]): {
  main: PlaceRow[];
  others: PlaceRow[];
} {
  const ids = new Set(places.map(({ id }) => id));
  const children = childrenOf(places);
  const rowsUnder = (place: AtlasPlace, depth: number): PlaceRow[] => [
    { place, depth },
    ...(children.get(place.id) ?? []).flatMap((child) =>
      rowsUnder(child, depth + 1),
    ),
  ];
  const roots = places.filter(({ parent }) => !parent || !ids.has(parent));
  const isMain = ({ id, type }: AtlasPlace) =>
    type in WEIGHTS || children.has(id);
  return {
    main: roots
      .filter(isMain)
      .sort((a, b) => importanceOf(b, children) - importanceOf(a, children))
      .flatMap((place) => rowsUnder(place, 0)),
    others: roots
      .filter((place) => !isMain(place))
      .flatMap((place) => rowsUnder(place, 0)),
  };
}

/** The places whose name holds every word, in any order. */
export function searchPlaces(
  places: readonly AtlasPlace[],
  search: string,
): AtlasPlace[] {
  const words = simplified(search).split(/\s+/).filter(Boolean);
  return places.filter(({ name }) => {
    const simpleName = simplified(name);
    return words.every((word) => simpleName.includes(word));
  });
}
