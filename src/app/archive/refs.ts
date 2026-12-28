import { EventCard, FicheRef, GroupCard } from '../apis/archive-api';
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

/** Those that have a picture, then the others. Each half keeps its order. */
export function picturedFirst(fiches: readonly FicheRef[]): FicheRef[] {
  return [
    ...fiches.filter(({ thumb }) => thumb),
    ...fiches.filter(({ thumb }) => !thumb),
  ];
}

export function namesOf(ids: readonly string[], table: RefTable): string[] {
  return refsOf(ids, table).map((ref) => ref.name);
}

/** An event of a list, as the links and their preview want it. */
export function eventRef(event: EventCard): FicheRef {
  const { id, slug, title, season, thumb, picture, summary } = event;
  return {
    type: 'event',
    id,
    slug,
    name: title,
    kind: null,
    season,
    seasonName: null,
    date: event.date,
    datePrecision: event.datePrecision,
    // With its end, that a ref does not have
    dateLabel: ficheDate(event),
    thumb,
    picture,
    mcUuid: null,
    summary,
  };
}

/** A group of a list, in the same way. */
export function groupRef(group: GroupCard): FicheRef {
  const { id, slug, name, type, thumb, picture, summary } = group;
  return {
    type: 'group',
    id,
    slug,
    name,
    kind: type,
    season: null,
    seasonName: null,
    date: null,
    datePrecision: null,
    dateLabel: null,
    thumb,
    picture,
    mcUuid: null,
    summary,
  };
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
