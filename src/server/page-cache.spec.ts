import { PageCache, RenderedPage } from './page-cache';

const MINUTE = 60_000;

function page(html: string, status = 200, isComplete = true): RenderedPage {
  return { status, isComplete, html: Buffer.from(html) };
}

describe('PageCache', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['Date'] }));
  afterEach(() => void vi.useRealTimers());

  it('garde une page dix minutes', async () => {
    const cache = new PageCache(async (path) => page(path));
    expect(cache.find('/')).toBeUndefined();

    await cache.renderAndKeep('/');
    vi.advanceTimersByTime(9 * MINUTE);
    expect(cache.find('/')?.html.toString()).toBe('/');

    // Lire une page ne prolonge pas sa vie
    vi.advanceTimersByTime(MINUTE);
    expect(cache.find('/')).toBeUndefined();
  });

  it('ne garde ni une page absente ni une panne', async () => {
    const cache = new PageCache(async (path) =>
      page(path, path === '/absente' ? 404 : 503),
    );
    expect((await cache.renderAndKeep('/absente')).status).toBe(404);
    expect((await cache.renderAndKeep('/panne')).status).toBe(503);

    expect(cache.find('/absente')).toBeUndefined();
    expect(cache.find('/panne')).toBeUndefined();
  });

  it('ne garde pas une page à laquelle il manque quelque chose', async () => {
    const cache = new PageCache(async (path) => page(path, 200, false));
    expect((await cache.renderAndKeep('/')).status).toBe(200);
    expect(cache.find('/')).toBeUndefined();
  });

  it('partage un rendu entre deux demandes simultanées', async () => {
    const render = vi.fn(async (path: string) => page(path));
    const cache = new PageCache(render);

    await Promise.all([cache.renderAndKeep('/'), cache.renderAndKeep('/')]);
    expect(render).toHaveBeenCalledTimes(1);
  });

  it('retente un rendu qui a échoué', async () => {
    const render = vi
      .fn<(path: string) => Promise<RenderedPage>>()
      .mockRejectedValueOnce(new Error('panne'))
      .mockResolvedValue(page('/'));
    const cache = new PageCache(render);

    await expect(cache.renderAndKeep('/')).rejects.toThrow('panne');
    expect((await cache.renderAndKeep('/')).status).toBe(200);
  });

  it('retire les pages demandées il y a le plus longtemps quand la place manque', async () => {
    const cache = new PageCache(async () => page('1234'), {
      maxSize: 10,
      maxAge: MINUTE,
    });
    await cache.renderAndKeep('/a');
    await cache.renderAndKeep('/b');
    cache.find('/a');
    await cache.renderAndKeep('/c');

    expect(cache.find('/a')).toBeDefined();
    expect(cache.find('/b')).toBeUndefined();
    expect(cache.find('/c')).toBeDefined();
  });

  it('une fois vidé, ne garde pas un rendu commencé avant', async () => {
    let finish: (page: RenderedPage) => void = () => undefined;
    const cache = new PageCache(
      () => new Promise<RenderedPage>((resolve) => (finish = resolve)),
    );
    const rendering = cache.renderAndKeep('/');
    cache.clear();
    finish(page('ancien contenu'));

    expect((await rendering).status).toBe(200);
    expect(cache.find('/')).toBeUndefined();
  });
});
