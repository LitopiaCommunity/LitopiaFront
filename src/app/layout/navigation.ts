import { LIST_PATHS } from '../archive/fiche-path';

/** A page of a tab, in the bar under the header. */
export interface NavView {
  label: string;
  /** Null: the live map, whose address comes from the configuration. */
  path: string | null;
  /** The first words of the addresses that belong to it: « membre » for /membre/dreidro. */
  folders: readonly string[];
}

export interface NavTab {
  id: 'chronicles' | 'places' | 'community' | 'play';
  label: string;
  /** For the bar of a phone, where the whole label does not fit. */
  shortLabel: string;
  /** In Material Icons. */
  icon: string;
  path: string;
  views: readonly NavView[];
  /** Declared, but without a page to show yet. */
  isHidden?: boolean;
}

/** The only place that knows the tabs. Their addresses are the final ones, never a redirection. */
const ALL_TABS: readonly NavTab[] = [
  {
    id: 'chronicles',
    label: 'Chroniques',
    shortLabel: 'Chroniques',
    icon: 'auto_stories',
    path: LIST_PATHS.chronicles,
    views: [
      {
        label: 'Récit',
        path: LIST_PATHS.chronicles,
        folders: ['chroniques', 'saisons', 'evenements'],
      },
    ],
  },
  {
    id: 'places',
    label: 'Carte & Lieux',
    shortLabel: 'Lieux',
    icon: 'map',
    path: LIST_PATHS.worlds,
    views: [
      { label: 'Lieux', path: LIST_PATHS.worlds, folders: ['lieux'] },
      {
        label: 'Télécharger les mondes',
        path: '/archives',
        folders: ['archives'],
      },
      { label: 'Carte 3D', path: null, folders: [] },
    ],
  },
  {
    id: 'community',
    label: 'Communauté',
    shortLabel: 'Communauté',
    icon: 'groups',
    path: LIST_PATHS.members,
    views: [
      {
        label: 'Membres',
        path: LIST_PATHS.members,
        folders: ['membres', 'membre'],
      },
      { label: 'Groupes', path: LIST_PATHS.groups, folders: ['groupes'] },
    ],
  },
  {
    id: 'play',
    label: 'Jouer',
    shortLabel: 'Jouer',
    icon: 'sports_esports',
    path: '/jouer',
    views: [{ label: 'Jeux', path: '/jouer', folders: ['jouer'] }],
    isHidden: true,
  },
];

export const [CHRONICLES_TAB] = ALL_TABS;
export const NAV_TABS = ALL_TABS.filter(({ isHidden }) => !isHidden);

/** The tab and the view of an address. Null for the home page, the rules, a missing page. */
export function placeInSite(
  url: string,
): { tab: NavTab; view: NavView } | null {
  const [, folder] = pathOf(url).split('/');
  for (const tab of NAV_TABS) {
    const view = tab.views.find(({ folders }) => folders.includes(folder));
    if (view) {
      return { tab, view };
    }
  }
  return null;
}

/** « s4 » for /saisons/s4?niveau=tout#lieux */
export function seasonInAddress(url: string): string | null {
  const [, folder, slug] = pathOf(url).split('/');
  return folder === 'saisons' && slug ? slug : null;
}

export function isHomePage(url: string): boolean {
  return pathOf(url) === '/';
}

function pathOf(url: string): string {
  return url.split(/[?#]/)[0];
}
