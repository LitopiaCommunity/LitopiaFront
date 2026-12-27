import { FicheRef } from '../apis/archive-api';
import { ficheDate } from './dates';
import { FICHE_TYPES, groupType, placeType } from './labels';

/**
 * Every fiche that a view names, by id. The lists and the texts of a view only hold ids:
 * this table gives their names and their addresses.
 */
export type RefTable = ReadonlyMap<string, FicheRef>;

export function refTable(refs: readonly FicheRef[]): RefTable {
  return new Map(refs.map((ref) => [ref.id, ref]));
}

/** In the order of the ids. An id without a fiche is left out. */
export function refsOf(ids: readonly string[], table: RefTable): FicheRef[] {
  return ids.map((id) => table.get(id)).filter((ref) => ref !== undefined);
}

export function namesOf(ids: readonly string[], table: RefTable): string[] {
  return refsOf(ids, table).map((ref) => ref.name);
}

/** What tells a fiche from another one of the same name: « Base · Saison 4 ». */
export function refDetail(ref: FicheRef): string {
  return [ownDetail(ref), ref.seasonName].filter(Boolean).join(' · ');
}

function ownDetail(ref: FicheRef): string {
  switch (ref.type) {
    case 'place':
      return placeType(ref.kind).label;
    case 'group':
      return groupType(ref.kind).label;
    case 'event':
    case 'season':
      return ficheDate(ref);
    default:
      return FICHE_TYPES[ref.type];
  }
}
