/** What has its own page in the archive. A world is the list of all the places of a season or of a creative server. */
export type FicheType =
  | 'season'
  | 'event'
  | 'place'
  | 'world'
  | 'group'
  | 'player';

/** The start of each address. No other file writes it. */
export const FICHE_FOLDERS: Record<FicheType, string> = {
  season: 'saisons',
  event: 'evenements',
  place: 'lieux',
  world: 'lieux/monde',
  group: 'groupes',
  player: 'membre',
};

/** The address of a page. The archive computes the slug: here it is only a piece of text. */
export function fichePath(type: FicheType, slug: string): string {
  return `/${FICHE_FOLDERS[type]}/${encodeURIComponent(slug)}`;
}
