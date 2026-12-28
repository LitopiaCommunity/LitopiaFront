import events from '../testing/archive/v1/events.json';
import media from '../testing/archive/v1/media.json';
import players from '../testing/archive/v1/pages/players.json';
import { testDirectory } from '../testing/archive/directory';
import { TimelineLinksLoader } from './timeline-links-loader';

const FILES: Record<string, unknown> = {
  '/v1/events.json': events,
  '/v1/media.json': media,
  '/v1/pages/players.json': players,
};

describe('TimelineLinksLoader', () => {
  const getDirectory = vi.fn(async () => testDirectory());
  const treeOf = vi.fn();
  let loader: TimelineLinksLoader;

  beforeEach(() => {
    treeOf.mockResolvedValue({});
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const file = FILES[new URL(url).pathname];
        return new Response(file ? JSON.stringify(file) : null, {
          status: file ? 200 : 404,
        });
      }),
    );
    vi.spyOn(console, 'warn').mockReturnValue();
    loader = new TimelineLinksLoader(
      'https://archive.test/v1',
      { getDirectory },
      { treeOf },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('réunit les fichiers de l’archive, une seule fois', async () => {
    const links = await loader.get();
    expect(Object.keys(links!.events)).toEqual(events.map(({ id }) => id));
    expect(await loader.get()).toBe(links);
    expect(fetch).toHaveBeenCalledTimes(3);

    loader.forget();
    expect(await loader.get()).not.toBe(links);
  });

  it('ne garde pas ce qui manque de l’arborescence des lieux', async () => {
    treeOf.mockResolvedValue(undefined);
    const links = await loader.get();
    expect(links).toBeDefined();
    expect(await loader.get()).not.toBe(links);
  });

  it('ne garde pas ce que l’archive a changé pendant le calcul', async () => {
    await loader.get();
    loader.forget();
    treeOf.mockImplementationOnce(async () => {
      loader.forget();
      return {};
    });
    const links = await loader.get();
    expect(links).toBeDefined();
    expect(await loader.get()).not.toBe(links);
  });

  it('dit qu’il ne sait pas quand l’archive ne répond pas', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 502 })),
    );
    expect(await loader.get()).toBeUndefined();
  });
});
