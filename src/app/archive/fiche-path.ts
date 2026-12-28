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
  timeline: '/chroniques/frise',
  gallery: '/chroniques/galerie',
  worlds: '/lieux',
  /** Reserved: no place can have « cercles » for a slug. */
  circles: '/lieux/cercles',
  groups: '/groupes',
  members: '/membres',
  /** All the ties between the players. */
  network: '/reseau',
};

/**
 * The timeline with its zoom, its rows and its filters. Not one of the lists: the search engines have the
 * simple one, that says the same.
 */
export const ADVANCED_TIMELINE_PATH = '/chroniques/frise/avancee';

/** The address of a page. The archive computes the slug: here it is only a piece of text. */
export function fichePath(type: FicheType, slug: string): string {
  return `/${FICHE_FOLDERS[type]}/${encodeURIComponent(slug)}`;
}

/**
 * Whether this end of an address can be a slug. With a slash in it (« ..%2Findex »),
 * the archive would answer with another file than the view of a fiche.
 */
export function isSlug(text: string): boolean {
  return text !== '' && !/[/\\]/.test(text);
}

/** /carte: the map of a world, with all its places. */
export const ATLAS_FOLDER = 'carte';
/** Where /carte leads: the season with the most places. */
export const FIRST_ATLAS_WORLD = 's4';

/** The season that is being played: its Atlas shows the live map. */
export const LIVE_ATLAS_WORLD = 'ultime';

/** The state of the page goes after it: ?dimension=&lieu=&toit= */
export function atlasPath(world: string): string {
  return `/${ATLAS_FOLDER}/${encodeURIComponent(world)}`;
}

/** The list of all the places of a season or of a creative server. */
export function worldPath(id: string): string {
  return fichePath('world', id);
}
