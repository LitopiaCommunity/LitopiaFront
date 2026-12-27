import { ArchiveDirectoryLoader } from './archive-directory-loader';

const ALEX = {
  type: 'player',
  id: 'alex',
  slug: 'alex',
  name: 'Alex',
  aliases: [],
  oldIds: [],
  season: null,
};

describe('ArchiveDirectoryLoader', () => {
  /** What the archive holds; null when it is out of order. */
  let entries: object[] | null;
  let etag: string;
  let onChange: ReturnType<typeof vi.fn<() => void>>;
  let loader: ArchiveDirectoryLoader;
  let fetchFile: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    entries = [ALEX];
    etag = '"v1"';
    fetchFile = vi.fn(async (_url: string, { headers }: RequestInit) => {
      if (!entries) {
        return new Response(null, { status: 502 });
      }
      return new Headers(headers).get('If-None-Match') === etag
        ? new Response(null, { status: 304 })
        : new Response(JSON.stringify(entries), { headers: { etag } });
    });
    vi.stubGlobal('fetch', fetchFile);
    vi.spyOn(console, 'warn').mockReturnValue();
    onChange = vi.fn<() => void>();
    loader = new ArchiveDirectoryLoader('https://archive.test/v1', onChange);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('charge l’index à la première demande, une seule fois', async () => {
    const [first, second] = await Promise.all([
      loader.getDirectory(),
      loader.getDirectory(),
    ]);
    await loader.getDirectory();

    expect(first?.findById('player', 'alex')?.name).toBe('Alex');
    expect(second).toBe(first);
    expect(fetchFile).toHaveBeenCalledTimes(1);
    expect(fetchFile.mock.calls[0][0]).toBe(
      'https://archive.test/v1/search.json',
    );
  });

  it('ne recharge pas un index qui n’a pas changé', async () => {
    await loader.refresh();
    const directory = loader.directory;
    await loader.refresh();

    expect(fetchFile).toHaveBeenCalledTimes(2);
    expect(loader.directory).toBe(directory);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('suit un index qui change, et le signale', async () => {
    await loader.refresh();
    entries = [{ ...ALEX, name: 'Alexandre' }];
    etag = '"v2"';
    await loader.refresh();

    expect(loader.directory?.findById('player', 'alex')?.name).toBe('Alexandre');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('garde la dernière copie valable si l’archive tombe, puis se remet à jour', async () => {
    await loader.refresh();
    const directory = loader.directory;

    entries = null;
    await loader.refresh();
    expect(loader.directory).toBe(directory);
    expect(onChange).toHaveBeenCalledTimes(1);

    entries = [ALEX];
    etag = '"v2"';
    await loader.refresh();
    expect(loader.directory).not.toBe(directory);
  });

  it('n’a pas d’index tant que l’archive n’a jamais répondu, mais réessaie à chaque demande', async () => {
    entries = null;
    expect(await loader.getDirectory()).toBeUndefined();

    entries = [ALEX];
    expect(await loader.getDirectory()).toBeDefined();
  });

  it('regarde toutes les cinq minutes si l’archive a changé', async () => {
    vi.useFakeTimers({ toFake: ['setInterval'] });
    const refresh = vi.spyOn(loader, 'refresh').mockResolvedValue();
    loader.start();
    expect(refresh).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(10 * 60_000);
    expect(refresh).toHaveBeenCalledTimes(3);
  });
});
