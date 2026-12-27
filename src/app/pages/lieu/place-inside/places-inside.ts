import { FicheRef } from '../../../apis/archive-api';
import { FicheCardItem } from '../../../archive/components/fiche-cards/fiche-cards.component';
import { countTypes } from '../../../archive/components/type-filter/type-filter.component';
import { placeType, placeTypePlural } from '../../../archive/labels';
import { PlaceSet, placeSet, PlaceTree } from '../../../archive/place-tree';
import { refTable } from '../../../archive/refs';

/** Up to this number of places, they are all together: a title for each type would cut them up. */
const FEW_PLACES = 9;
/** With fewer places than this, a type has no title of its own. */
const MIN_OF_TYPE = 3;

export interface PlacesOfType {
  /** Null: nothing to tell them from. */
  title: string | null;
  cards: FicheCardItem[];
}

export interface PlacesInside {
  /** The districts: places that hold others in their turn. */
  districts: PlaceSet[];
  groups: PlacesOfType[];
}

/** What a place holds: its districts, then its houses, its monuments… */
export function placesInside(
  children: readonly FicheRef[],
  tree: PlaceTree,
): PlacesInside {
  const refs = refTable(children);
  const districts = children
    .filter(({ id }) => tree[id]?.length)
    .map((place) => placeSet(place, tree, refs))
    .sort((a, b) => b.count - a.count);
  const others = children.filter(({ id }) => !tree[id]?.length);
  return { districts, groups: groupsOf(others, districts.length > 0) };
}

function groupsOf(
  places: readonly FicheRef[],
  hasDistricts: boolean,
): PlacesOfType[] {
  if (places.length === 0) {
    return [];
  }
  const kindOf = ({ kind }: FicheRef) => kind ?? 'autre';
  const titled =
    places.length > FEW_PLACES
      ? countTypes(places.map(kindOf), placeTypePlural).filter(
          ({ type, count }) => type !== 'autre' && count >= MIN_OF_TYPE,
        )
      : [];
  const rest = places.filter(
    (place) => !titled.some(({ type }) => type === kindOf(place)),
  );
  const groups: PlacesOfType[] = titled.map(({ type, label }) => ({
    title: label,
    cards: cardsOf(places.filter((place) => kindOf(place) === type)),
  }));
  if (rest.length > 0) {
    const isAfterOthers = hasDistricts || titled.length > 0;
    groups.push({
      title: isAfterOthers ? 'Et aussi' : null,
      cards: cardsOf(rest),
    });
  }
  // A single title over all the places says nothing more than the one of the section
  return groups.length === 1 && !hasDistricts
    ? [{ ...groups[0], title: null }]
    : groups;
}

function cardsOf(places: readonly FicheRef[]): FicheCardItem[] {
  return places.map((fiche) => ({
    fiche,
    detail: placeType(fiche.kind).label,
  }));
}
