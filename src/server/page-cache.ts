export interface RenderedPage {
  status: number;
  /** False: something is missing, that the next rendering may have. */
  isComplete: boolean;
  /** In bytes: kept as text, a page would take twice the memory. */
  html: Buffer;
}

interface CachedPage extends RenderedPage {
  expiresAt: number;
}

const DEFAULT_LIMITS = {
  /** In bytes, all pages together. */
  maxSize: 40 * 1024 * 1024,
  /** In milliseconds. */
  maxAge: 10 * 60_000,
};

/** The pages already rendered, by path. Only the complete pages with status 200 are kept. */
export class PageCache {
  /** From the least to the most recently asked. */
  private readonly pages = new Map<string, CachedPage>();
  private readonly renderings = new Map<string, Promise<RenderedPage>>();
  private size = 0;

  constructor(
    private readonly render: (path: string) => Promise<RenderedPage>,
    private readonly limits = DEFAULT_LIMITS,
  ) {}

  /** The page kept in memory, if it is still fresh. */
  find(path: string): RenderedPage | undefined {
    const page = this.pages.get(path);
    if (!page) {
      return undefined;
    }
    this.remove(path);
    if (page.expiresAt <= Date.now()) {
      return undefined;
    }
    this.add(path, page);
    return page;
  }

  /** Renders the page and keeps it. Simultaneous requests share one rendering. */
  renderAndKeep(path: string): Promise<RenderedPage> {
    const current = this.renderings.get(path);
    if (current) {
      return current;
    }

    const rendering = this.render(path)
      .then((page) => {
        // After clear(), this rendering is no longer the expected one: it may show old content
        const isExpected = this.renderings.get(path) === rendering;
        if (page.status === 200 && page.isComplete && isExpected) {
          this.keep(path, page);
        }
        return page;
      })
      .finally(() => {
        if (this.renderings.get(path) === rendering) {
          this.renderings.delete(path);
        }
      });
    this.renderings.set(path, rendering);
    return rendering;
  }

  /** Forgets everything, including the renderings in progress. */
  clear() {
    this.pages.clear();
    this.renderings.clear();
    this.size = 0;
  }

  private keep(path: string, page: RenderedPage) {
    this.remove(path);
    this.add(path, { ...page, expiresAt: Date.now() + this.limits.maxAge });
    for (const oldestPath of this.pages.keys()) {
      if (this.size <= this.limits.maxSize) {
        return;
      }
      this.remove(oldestPath);
    }
  }

  private add(path: string, page: CachedPage) {
    this.pages.set(path, page);
    this.size += page.html.length;
  }

  private remove(path: string) {
    this.size -= this.pages.get(path)?.html.length ?? 0;
    this.pages.delete(path);
  }
}
