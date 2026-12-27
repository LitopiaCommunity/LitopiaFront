import { ArchiveDirectory, DirectoryEntry } from '../../server/archive-directory';
import searchIndex from './v1/search.json';

/** The real fiches of v1/search.json, as the server keeps them. */
export function testDirectory(): ArchiveDirectory {
  return new ArchiveDirectory(searchIndex as DirectoryEntry[]);
}
