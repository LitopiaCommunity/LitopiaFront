import { FicheRef } from '../../apis/archive-api';
import { capitalized, enumerate } from '../../archive/french-text';
import { placeType, placeTypePlural } from '../../archive/labels';
import { PlaceSet, placeSet, PlaceTree } from '../../archive/place-tree';
import { RefTable } from '../../archive/refs';
import { mainPlacesFirst } from './place-filter';

/** Where the players gathered. The other sets are mostly the bases of a few of them. */
const TOWN_TYPES: readonly (string | null)[] = [
  'spawn',
  'ville',
  'village',
  'quartier-commercant',
];

/** The places of a world as they stand: those that hold others, then those that stand alone. */
export interface PlaceForest {
  towns: PlaceSet[];
  /** The bases with several buildings, the hub of the Nether… */
  otherSets: PlaceSet[];
  alone: FicheRef[];
  /** How many places are in a set. */
  insideCount: number;
  /** The place that directly holds each one, by id. */
  parentOf: ReadonlyMap<string, FicheRef>;
}

export function placeForest(
  places: readonly FicheRef[],
  tree: PlaceTree,
  refs: RefTable,
): PlaceForest {
  const known = new Set(places.map(({ id }) => id));
  const parentOf = new Map<string, FicheRef>();
  for (const [id, children] of Object.entries(tree)) {
    const parent = refs.get(id);
    // Without the fiche of its set, a place is shown as one that stands alone
    if (parent && known.has(id)) {
      children.forEach((child) => parentOf.set(child, parent));
    }
  }
  const roots = places.filter(({ id }) => !parentOf.has(id));
  const holdsOthers = ({ id }: FicheRef) => !!tree[id]?.length;
  const sets = mainPlacesFirst(roots.filter(holdsOthers)).map((place) =>
    placeSet(place, tree, refs),
  );
  const isTown = ({ place }: PlaceSet) => TOWN_TYPES.includes(place.kind);
  return {
    towns: largestFirst(sets.filter(isTown)),
    otherSets: largestFirst(sets.filter((set) => !isTown(set))),
    alone: mainPlacesFirst(roots.filter((place) => !holdsOthers(place))),
    insideCount: places.length - roots.length,
    parentOf,
  };
}

function largestFirst(sets: readonly PlaceSet[]): PlaceSet[] {
  return [...sets].sort((a, b) => b.count - a.count);
}

/** « Spawn, ville et villages »: only what there is. */
export function townsTitle(towns: readonly PlaceSet[]): string {
  const counts = TOWN_TYPES.map((type) => ({
    type,
    count: towns.filter(({ place }) => place.kind === type).length,
  }));
  const names = counts
    .filter(({ count }) => count > 0)
    .map(({ type, count }) =>
      count > 1 ? placeTypePlural(type) : placeType(type).label,
    );
  return capitalized(enumerate(names.map((name) => name.toLowerCase())));
}

/** « Bases et autres ensembles » */
export function otherSetsTitle(
  sets: readonly PlaceSet[],
  hasTowns: boolean,
): string {
  const bases = sets.filter(({ place }) => place.kind === 'base').length;
  if (bases === sets.length) {
    return bases > 1 ? 'Grandes bases' : 'Grande base';
  }
  if (bases > 1) {
    return 'Grandes bases et autres ensembles';
  }
  return hasTowns ? 'Autres ensembles' : 'Ensembles';
}
