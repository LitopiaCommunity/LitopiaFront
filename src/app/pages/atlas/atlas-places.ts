import { AtlasPlace, PlaceType } from '../../apis/archive-api';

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
/** From this one on, it is a landmark: its pin is the largest. */
export const TOWN = 40;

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

/** Where people gathered, whatever it holds. */
export function isTown({ type }: AtlasPlace): boolean {
  return type in WEIGHTS;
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
