import { atlasPath, LIVE_ATLAS_WORLD } from '../archive/fiche-path';
import { NAV_TABS } from '../layout/navigation';
import { PixelIconName } from '../pixel/icon-names';
import { comparable, startsAWord, usefulWords } from './search-ranking';

/** A page of the site that is not a fiche: « Galerie ». */
export interface SitePage {
  name: string;
  path: string;
  /** Where it is in the site: « Chroniques ». */
  detail: string;
  icon: PixelIconName;
  /** What it is also called. */
  alias?: string;
}

/** Fewer letters are more often the start of a pseudo. */
const MIN_QUERY_LENGTH = 3;

const PAGES: readonly SitePage[] = [
  ...NAV_TABS.flatMap(({ label, icon, views }) =>
    views.map((view) => ({
      name: view.label,
      path: view.path,
      detail: label,
      icon,
      // Alone in its tab, a page is known by both names: « Jouer »
      alias: views.length === 1 ? label : undefined,
    })),
  ),
  {
    name: 'Règlement',
    path: '/reglement',
    detail: 'Les règles du serveur',
    icon: 'scroll',
  },
  {
    // Not a view of its own: the Atlas of the world still played
    name: 'Carte en direct',
    path: atlasPath(LIVE_ATLAS_WORLD),
    detail: 'Carte & Lieux',
    icon: 'compass',
  },
];

/** The pages that have every word of the query in their name or in the one of their tab. */
export function searchPages(query: string): SitePage[] {
  const text = comparable(query);
  if (text.length < MIN_QUERY_LENGTH) {
    return [];
  }
  const words = usefulWords(text);
  return PAGES.filter(({ name, detail, alias = '' }) => {
    const ownName = comparable(`${name} ${alias}`);
    const wholeName = comparable(`${name} ${detail}`);
    return (
      words.some((word) => startsAWord(ownName, word)) &&
      words.every((word) => startsAWord(wholeName, word))
    );
  });
}
