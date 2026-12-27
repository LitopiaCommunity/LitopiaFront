import { ArchiveDirectory, DirectoryEntry } from './archive-directory';

const LOAD_TIMEOUT = 5_000;
const REFRESH_INTERVAL = 5 * 60_000;

/** Keeps in memory the directory of the archive, and follows its changes. */
export class ArchiveDirectoryLoader {
  /** The last directory read; undefined as long as the archive has never answered. */
  directory?: ArchiveDirectory;

  private version?: string;
  private loading?: Promise<void>;

  /**
   * @param archiveUrl where the public files of the archive are, for example https://litopia.fr/api/archive/v1
   * @param onChange called each time the archive has changed
   */
  constructor(
    private readonly archiveUrl: string,
    private readonly onChange: () => void,
  ) {}

  /** Loads the directory now, then looks for a new version every five minutes. */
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
    const signal = AbortSignal.timeout(LOAD_TIMEOUT);
    // The version is read first: if the archive changes in between, the next refresh sees it
    const { version } = await this.read<{ version: string }>('index.json', signal);
    if (version === this.version) {
      return;
    }
    const entries = await this.read<DirectoryEntry[]>('search.json', signal);
    this.directory = new ArchiveDirectory(entries);
    this.version = version;
    this.onChange();
  }

  private async read<Content>(file: string, signal: AbortSignal): Promise<Content> {
    const response = await fetch(`${this.archiveUrl}/${file}`, { signal });
    if (!response.ok) {
      throw new Error(`${file} answered ${response.status}`);
    }
    return (await response.json()) as Content;
  }
}
