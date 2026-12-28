import { CirclePlace, FicheRef, Place } from '../apis/archive-api';
import { RefTable, refsOf } from './refs';

/** The places of a world that hold others: their id, then the ids of what is directly inside. */
export type PlaceTree = Readonly<Record<string, readonly string[]>>;

export const NO_TREE: PlaceTree = {};

/** The tree of each world, by its id. */
export function placeTrees(
  places: readonly Pick<CirclePlace, 'id' | 'world' | 'parent'>[],
): Map<string, PlaceTree> {
  const trees = new Map<string, Record<string, string[]>>();
  for (const { id, world, parent } of places) {
    if (!parent) {
      continue;
    }
    const tree = trees.get(world) ?? {};
    trees.set(world, tree);
    (tree[parent] ??= []).push(id);
  }
  return trees;
}

/** The part of the tree that the page of a place shows: what is beside it, and all that it holds. */
export function branchAround(
  { id, parent }: Pick<Place, 'id' | 'parent'>,
  tree: PlaceTree,
): PlaceTree {
  const shown = [parent, id, ...insideOf(id, tree)];
  return Object.fromEntries(
    shown.flatMap((key) => (key && tree[key] ? [[key, tree[key]]] : [])),
  );
}

/** Everything that a place holds, what its own places hold included. */
export function insideOf(id: string, tree: PlaceTree): string[] {
  const found = new Set<string>();
  const visit = (parent: string) => {
    for (const child of tree[parent] ?? []) {
      // A place that would hold itself does not turn for ever
      if (child !== id && !found.has(child)) {
        found.add(child);
        visit(child);
      }
    }
  };
  visit(id);
  return [...found];
}

/** A place that holds others. */
export interface PlaceSet {
  place: FicheRef;
  /** What is inside, as far as the view names it: what is worth showing first. */
  members: FicheRef[];
  /** All that is inside, at every depth. */
  count: number;
}

export function placeSet(
  place: FicheRef,
  tree: PlaceTree,
  refs: RefTable,
): PlaceSet {
  const inside = insideOf(place.id, tree);
  // A district first, then what has a picture
  const interest = ({ id, thumb }: FicheRef) =>
    (tree[id] ? 2 : 0) + (thumb ? 1 : 0);
  return {
    place,
    members: refsOf(inside, refs).sort((a, b) => interest(b) - interest(a)),
    count: inside.length,
  };
}
