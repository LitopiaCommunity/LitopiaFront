import { FicheType } from '../apis/archive-api';

/** The start of each address. No other file writes it. */
export const FICHE_FOLDERS: Record<FicheType, string> = {
  season: 'saisons',
  event: 'evenements',
  place: 'lieux',
  world: 'lieux/monde',
  group: 'groupes',
  player: 'membre',
};

/** The pages that list the fiches. */
export const LIST_PATHS = {
  chronicles: '/chroniques/recit',
  worlds: '/lieux',
  groups: '/groupes',
  members: '/membres',
};

/** The address of a page. The archive computes the slug: here it is only a piece of text. */
export function fichePath(type: FicheType, slug: string): string {
  return `/${FICHE_FOLDERS[type]}/${encodeURIComponent(slug)}`;
}

/** The list of all the places of a season or of a creative server. */
export function worldPath(id: string): string {
  return fichePath('world', id);
}
