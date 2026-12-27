import { fichePath, FicheType } from '../app/archive/fiche-path';
import { SITE_URL } from '../app/utils/seo.service';
import { ArchiveDirectory } from './archive-directory';

const PAGES = [
  '/',
  '/chroniques/recit',
  '/lieux',
  '/groupes',
  '/membres',
  '/archives',
  '/reglement',
];

/** One file per kind of page: the Search Console then tells how each of them is indexed. */
const SITEMAPS = new Map<string, (directory: ArchiveDirectory) => string[]>([
  ['pages', () => PAGES],
  ['saisons', (directory) => fichePaths(directory, 'season')],
  ['evenements', (directory) => fichePaths(directory, 'event')],
  ['mondes', worldPaths],
  ['lieux', (directory) => fichePaths(directory, 'place')],
  ['groupes', (directory) => fichePaths(directory, 'group')],
  ['membres', (directory) => fichePaths(directory, 'player')],
]);

/** /sitemap.xml: the list of the other files. */
export function sitemapIndex(): string {
  const files = [...SITEMAPS.keys()].map((name) => `/sitemaps/${name}.xml`);
  return xml('sitemapindex', 'sitemap', files);
}

/** /sitemaps/<name>.xml; null if there is no such file. */
export function sitemapFile(
  name: string,
  directory: ArchiveDirectory,
): string | null {
  const pathsOf = SITEMAPS.get(name);
  return pathsOf ? xml('urlset', 'url', pathsOf(directory)) : null;
}

function fichePaths(directory: ArchiveDirectory, type: FicheType): string[] {
  return directory.entries
    .filter((entry) => entry.type === type)
    .map((entry) => fichePath(type, entry.slug));
}

/** The seasons and creative worlds that have at least one place. */
function worldPaths(directory: ArchiveDirectory): string[] {
  const worlds = directory.entries
    .filter((entry) => entry.type === 'place')
    .map((entry) => entry.season)
    .filter((world) => world !== null);
  return [...new Set(worlds)].map((world) => fichePath('world', world));
}

/** The paths are already encoded: they hold no character that XML reserves. */
function xml(root: string, item: string, paths: string[]): string {
  const lines = paths.map(
    (path) => `  <${item}><loc>${SITE_URL}${path}</loc></${item}>`,
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...lines,
    `</${root}>`,
    '',
  ].join('\n');
}
