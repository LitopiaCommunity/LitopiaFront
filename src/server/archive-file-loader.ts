const LOAD_TIMEOUT = 5_000;
const REFRESH_INTERVAL = 5 * 60_000;
const NOT_MODIFIED = 304;

/** Keeps in memory what the server needs from a public file of the archive, and follows its changes. */
export class ArchiveFileLoader<Content, Value> {
  /** What the last file read gave; undefined as long as the archive has never answered. */
  value?: Value;

  /** The mark that the archive gives to each content of the file. */
  private etag?: string;
  private loading?: Promise<void>;

  /**
   * @param url for example https://litopia.fr/api/archive/v1/search.json
   * @param read what to keep of the file
   * @param onChange called each time the file has changed
   */
  constructor(
    private readonly url: string,
    private readonly read: (content: Content) => Value,
    private readonly onChange: () => void,
  ) {}

  /** Loads the file now, then looks for a change every five minutes. */
  start() {
    void this.refresh();
    setInterval(() => void this.refresh(), REFRESH_INTERVAL).unref();
  }

  /** Waits for the first load, five seconds at most. If the archive is down, there is no value. */
  async get(): Promise<Value | undefined> {
    if (!this.value) {
      await this.refresh();
    }
    return this.value;
  }

  /** Never fails: when the archive does not answer, the last value stays. */
  refresh(): Promise<void> {
    this.loading ??= this.loadIfChanged()
      .catch((error: unknown) => {
        console.warn(`Archive file not loaded from ${this.url}: ${error}`);
      })
      .finally(() => {
        this.loading = undefined;
      });
    return this.loading;
  }

  private async loadIfChanged() {
    const response = await fetch(this.url, {
      signal: AbortSignal.timeout(LOAD_TIMEOUT),
      headers: this.etag ? { 'If-None-Match': this.etag } : {},
    });
    if (response.status === NOT_MODIFIED) {
      return;
    }
    if (!response.ok) {
      throw new Error(`the archive answered ${response.status}`);
    }
    this.value = this.read((await response.json()) as Content);
    this.etag = response.headers.get('etag') ?? undefined;
    this.onChange();
  }
}
