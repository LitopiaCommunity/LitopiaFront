import { FicheRef } from '../apis/archive-api';
import { insideOf, PlaceTree } from './place-tree';
import { RefTable, refsOf } from './refs';

/** A place and all that it holds, at every depth. */
export interface PlaceBranch {
  place: FicheRef;
  /** All the places inside. */
  count: number;
  /** Those that hold others in their turn, the largest first. */
  sets: PlaceBranch[];
  /** Those that hold nothing, by name. */
  alone: FicheRef[];
}

export function placeBranch(
  place: FicheRef,
  tree: PlaceTree,
  refs: RefTable,
): PlaceBranch {
  return branchOf(place, tree, refs, []);
}

/** The places of a list, as if a place held them all: `count` is not needed. */
export function sortedBranches(
  places: readonly FicheRef[],
  tree: PlaceTree,
  refs: RefTable,
  above: readonly string[] = [],
): Pick<PlaceBranch, 'sets' | 'alone'> {
  // A place that would hold itself does not turn for ever
  const shown = places.filter(({ id }) => !above.includes(id));
  const holdsOthers = ({ id }: FicheRef) => !!tree[id]?.length;
  return {
    sets: shown
      .filter(holdsOthers)
      .map((place) => branchOf(place, tree, refs, above))
      .sort((a, b) => b.count - a.count || byName(a.place, b.place)),
    alone: shown.filter((place) => !holdsOthers(place)).sort(byName),
  };
}

function branchOf(
  place: FicheRef,
  tree: PlaceTree,
  refs: RefTable,
  above: readonly string[],
): PlaceBranch {
  const children = refsOf(tree[place.id] ?? [], refs);
  return {
    place,
    count: insideOf(place.id, tree).length,
    ...sortedBranches(children, tree, refs, [...above, place.id]),
  };
}

function byName(a: FicheRef, b: FicheRef): number {
  return a.name.localeCompare(b.name, 'fr');
}
