import { PixelIconName } from '../pixel/icon-names';
import {
  ATLAS_FOLDER,
  atlasPath,
  FIRST_ATLAS_WORLD,
  LIVE_ATLAS_WORLD,
  LIST_PATHS,
} from '../archive/fiche-path';

/** A page of a tab, in the bar under the header. */
export interface NavView {
  label: string;
  /** On a phone, where the whole label does not fit. */
  shortLabel?: string;
  path: string;
  /** How the addresses that belong to it start: « membre » for /membre/dreidro. The longest one wins. */
  folders: readonly string[];
}

export interface NavTab {
  id: 'chronicles' | 'places' | 'community' | 'play';
  label: string;
  /** For the bar of a phone, where the whole label does not fit. */
  shortLabel: string;
  /** In tools/pixel/icon-drawings.mjs. */
  icon: PixelIconName;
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
    icon: 'book',
    path: LIST_PATHS.chronicles,
    views: [
      {
        label: 'Récit',
        path: LIST_PATHS.chronicles,
        folders: ['chroniques', 'saisons', 'evenements'],
      },
      {
        label: 'Frise chronologique',
        shortLabel: 'Frise',
        path: LIST_PATHS.timeline,
        folders: ['chroniques/frise'],
      },
      {
        label: 'Galerie',
        path: LIST_PATHS.gallery,
        folders: ['chroniques/galerie'],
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
        label: 'Atlas',
        path: atlasPath(FIRST_ATLAS_WORLD),
        folders: [ATLAS_FOLDER],
      },
      {
        label: 'Carte en direct',
        shortLabel: 'En direct',
        path: atlasPath(LIVE_ATLAS_WORLD),
        folders: [atlasPath(LIVE_ATLAS_WORLD).slice(1)],
      },
      {
        label: 'Cercles',
        path: LIST_PATHS.circles,
        folders: ['lieux/cercles'],
      },
      {
        label: 'Télécharger les mondes',
        shortLabel: 'Télécharger',
        path: '/archives',
        folders: ['archives'],
      },
    ],
  },
  {
    id: 'community',
    label: 'Communauté',
    shortLabel: 'Communauté',
    icon: 'group',
    path: LIST_PATHS.members,
    views: [
      {
        label: 'Membres',
        path: LIST_PATHS.members,
        folders: ['membres', 'membre'],
      },
      { label: 'Groupes', path: LIST_PATHS.groups, folders: ['groupes'] },
      { label: 'Réseau', path: LIST_PATHS.network, folders: ['reseau'] },
    ],
  },
  {
    id: 'play',
    label: 'Jouer',
    shortLabel: 'Jouer',
    icon: 'gamepad',
    path: '/jouer',
    views: [{ label: 'Litopia Elytra', path: '/jouer', folders: ['jouer'] }],
  },
];

export const [CHRONICLES_TAB] = ALL_TABS;
export const NAV_TABS = ALL_TABS.filter(({ isHidden }) => !isHidden);

/** The tab and the view of an address. Null for the home page, the rules, a missing page. */
export function placeInSite(
  url: string,
): { tab: NavTab; view: NavView } | null {
  const words = pathOf(url).split('/').slice(1);
  // /lieux/cercles belongs to « Cercles », and not to « Lieux »
  for (let count = words.length; count > 0; count--) {
    const start = words.slice(0, count).join('/');
    for (const tab of NAV_TABS) {
      const view = tab.views.find(({ folders }) => folders.includes(start));
      if (view) {
        return { tab, view };
      }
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
