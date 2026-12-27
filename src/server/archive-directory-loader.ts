import { ArchiveDirectory, DirectoryEntry } from './archive-directory';

const LOAD_TIMEOUT = 5_000;
const REFRESH_INTERVAL = 5 * 60_000;
const NOT_MODIFIED = 304;

/** Keeps in memory the directory of the archive, and follows its changes. */
export class ArchiveDirectoryLoader {
  /** The last directory read; undefined as long as the archive has never answered. */
  directory?: ArchiveDirectory;

  /** The mark that the archive gives to each content of the file. */
  private etag?: string;
  private loading?: Promise<void>;

  /**
   * @param archiveUrl where the public files of the archive are, for example https://litopia.fr/api/archive/v1
   * @param onChange called each time the directory has changed
   */
  constructor(
    private readonly archiveUrl: string,
    private readonly onChange: () => void,
  ) {}

  /** Loads the directory now, then looks for a change every five minutes. */
  start() {
    void this.refresh();
    setInterval(() => void this.refresh(), REFRESH_INTERVAL).unref();
  }

  /** Waits for the first load, five seconds at most. If the archive is down, there is no directory. */
  async getDirectory(): Promise<ArchiveDirectory | undefined> {
    if (!this.directory) {
      await this.refresh();
    }
    return this.directory;
  }

  /** Never fails: when the archive does not answer, the last directory stays. */
  refresh(): Promise<void> {
    this.loading ??= this.loadIfChanged()
      .catch((error: unknown) => {
        console.warn(`Archive directory not loaded from ${this.archiveUrl}: ${error}`);
      })
      .finally(() => {
        this.loading = undefined;
      });
    return this.loading;
  }

  private async loadIfChanged() {
    const response = await fetch(`${this.archiveUrl}/search.json`, {
      signal: AbortSignal.timeout(LOAD_TIMEOUT),
      headers: this.etag ? { 'If-None-Match': this.etag } : {},
    });
    if (response.status === NOT_MODIFIED) {
      return;
    }
    if (!response.ok) {
      throw new Error(`the archive answered ${response.status}`);
    }
    const entries = (await response.json()) as DirectoryEntry[];
    this.directory = new ArchiveDirectory(entries);
    this.etag = response.headers.get('etag') ?? undefined;
    this.onChange();
  }
}
