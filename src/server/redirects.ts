import { FicheType } from '../app/apis/archive-api';
import {
  ATLAS_FOLDER,
  atlasPath,
  FICHE_FOLDERS,
  fichePath,
  FIRST_ATLAS_WORLD,
  isSlug,
  LIST_PATHS,
} from '../app/archive/fiche-path';
import { ArchiveDirectory, DirectoryEntry } from './archive-directory';

/** The pages that have moved, or that only open another one. */
const MOVED_PAGES = new Map([
  ['/chroniques', LIST_PATHS.chronicles],
  ['/saisons', LIST_PATHS.chronicles],
  ['/evenements', LIST_PATHS.chronicles],
  ['/membre', LIST_PATHS.members],
  ['/communaute', LIST_PATHS.members],
  ['/nous-rejoindre', '/archives'],
  ['/nous-rejoindre/1', '/archives'],
  ['/nous-rejoindre/2', '/archives'],
  ['/nous-rejoindre/3', '/archives'],
]);

/** The pages that open another one for now: it may be another one tomorrow. */
const OPENING_PAGES = new Map([
  [`/${ATLAS_FOLDER}`, atlasPath(FIRST_ATLAS_WORLD)],
]);

const OLD_PROFILE_FOLDER = 'membres/profile';

const TYPE_OF_FOLDER = new Map<string, FicheType>([
  ...(Object.keys(FICHE_FOLDERS) as FicheType[]).map(
    (type): [string, FicheType] => [FICHE_FOLDERS[type], type],
  ),
  [OLD_PROFILE_FOLDER, 'player'],
]);

interface FicheAddress {
  folder: string;
  type: FicheType;
  /** The end of the address, decoded: a slug, an id, or the name of a player. */
  end: string;
}

/** Whether this address is one of a fiche: only the directory can then tell if it has moved. */
export function isFichePath(path: string): boolean {
  return parseFichePath(path) !== null;
}

/** The new address of a page that has moved; null if the page is to be shown where it is. */
export function resolveRedirect(
  path: string,
  directory: ArchiveDirectory | undefined,
): string | null {
  const movedPage = MOVED_PAGES.get(path) ?? OPENING_PAGES.get(path);
  if (movedPage) {
    return movedPage;
  }

  const address = parseFichePath(path);
  if (!address || !directory) {
    return null;
  }
  const target = currentPath(address, directory);
  return target === path ? null : target;
}

/** 301 for good, 302 for a page that can lead elsewhere later. */
export function redirectStatus(path: string): 301 | 302 {
  return OPENING_PAGES.has(path) ? 302 : 301;
}

/** The final address of a fiche; null if nobody knows it. */
function currentPath(
  { folder, type, end }: FicheAddress,
  directory: ArchiveDirectory,
): string | null {
  const entry = findFiche(type, end, directory);
  if (entry) {
    return fichePath(type, entry.slug);
  }
  // A member without a fiche in the archive keeps a page, under the exact nickname
  return folder === OLD_PROFILE_FOLDER ? fichePath('player', end) : null;
}

function findFiche(
  type: FicheType,
  end: string,
  directory: ArchiveDirectory,
): DirectoryEntry | undefined {
  const entry =
    directory.findBySlug(type, end) ?? directory.findById(type, end);
  if (entry) {
    return entry;
  }
  switch (type) {
    case 'event':
      return findEventByStart(end, directory);
    case 'player':
      return directory.findPlayerByName(end);
    default:
      return undefined;
  }
}

/** c011-an-old-title → c011: the longest known id that starts the address, cut at a hyphen. */
function findEventByStart(
  end: string,
  directory: ArchiveDirectory,
): DirectoryEntry | undefined {
  let hyphen = end.lastIndexOf('-');
  while (hyphen > 0) {
    const entry = directory.findById('event', end.slice(0, hyphen));
    if (entry) {
      return entry;
    }
    hyphen = end.lastIndexOf('-', hyphen - 1);
  }
  return undefined;
}

function parseFichePath(path: string): FicheAddress | null {
  const lastSlash = path.lastIndexOf('/');
  const folder = path.slice(1, lastSlash);
  const type = TYPE_OF_FOLDER.get(folder);
  const end = decode(path.slice(lastSlash + 1));
  return type && end && isSlug(end) ? { folder, type, end } : null;
}

/** Null for a malformed address, such as /membre/%E0. */
function decode(text: string): string | null {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}
