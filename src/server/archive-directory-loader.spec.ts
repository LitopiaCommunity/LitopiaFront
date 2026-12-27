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
  let files: Record<string, unknown>;
  let onChange: ReturnType<typeof vi.fn<() => void>>;
  let loader: ArchiveDirectoryLoader;
  let fetchFile: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    files = { 'index.json': { version: 'v1' }, 'search.json': [ALEX] };
    fetchFile = vi.fn(async (url: string) => {
      const content = files[url.replace('https://archive.test/v1/', '')];
      return content
        ? new Response(JSON.stringify(content))
        : new Response(null, { status: 502 });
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
    expect(fetchFile).toHaveBeenCalledTimes(2);
  });

  it('ne recharge pas l’index si la version est la même', async () => {
    await loader.refresh();
    await loader.refresh();

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(fetchFile).toHaveBeenCalledTimes(3);
  });

  it('suit une nouvelle version, et le signale', async () => {
    await loader.refresh();
    files = {
      'index.json': { version: 'v2' },
      'search.json': [{ ...ALEX, name: 'Alexandre' }],
    };
    await loader.refresh();

    expect(loader.directory?.findById('player', 'alex')?.name).toBe('Alexandre');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('garde la dernière copie valable si l’archive tombe, puis se remet à jour', async () => {
    await loader.refresh();
    const directory = loader.directory;

    files = { 'index.json': { version: 'v2' } };
    await loader.refresh();
    expect(loader.directory).toBe(directory);
    expect(onChange).toHaveBeenCalledTimes(1);

    files['search.json'] = [ALEX];
    await loader.refresh();
    expect(loader.directory).not.toBe(directory);
  });

  it('n’a pas d’index tant que l’archive n’a jamais répondu, mais réessaie à chaque demande', async () => {
    const search = files['search.json'];
    delete files['search.json'];
    expect(await loader.getDirectory()).toBeUndefined();

    files['search.json'] = search;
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
