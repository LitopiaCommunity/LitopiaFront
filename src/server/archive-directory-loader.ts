import { ArchiveDirectory, DirectoryEntry } from './archive-directory';
import { ArchiveFileLoader } from './archive-file-loader';

/** Keeps in memory the directory of the archive, and follows its changes. */
export class ArchiveDirectoryLoader extends ArchiveFileLoader<
  DirectoryEntry[],
  ArchiveDirectory
> {
  /**
   * @param archiveUrl where the public files of the archive are, for example https://litopia.fr/api/archive/v1
   * @param onChange called each time the directory has changed
   */
  constructor(archiveUrl: string, onChange: () => void) {
    super(
      `${archiveUrl}/search.json`,
      (entries) => new ArchiveDirectory(entries),
      onChange,
    );
  }

  /** The last directory read; undefined as long as the archive has never answered. */
  get directory(): ArchiveDirectory | undefined {
    return this.value;
  }

  /** Waits for the first load, five seconds at most. If the archive is down, there is no directory. */
  getDirectory(): Promise<ArchiveDirectory | undefined> {
    return this.get();
  }
}
