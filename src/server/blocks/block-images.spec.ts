import type { Request, Response } from 'express';
import { plainTexture } from '../../testing/block-textures';
import { blockImages } from './block-images';

const MAP_URL = 'https://carte.test';

describe('blockImages', () => {
  const download = vi.fn<typeof fetch>();
  let images: ReturnType<typeof blockImages>;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.stubGlobal('fetch', download);
    vi.spyOn(console, 'error').mockReturnValue(undefined);
    download.mockReset();
    download.mockImplementation(async (url) => answerMap(String(url)));
    images = blockImages(`${MAP_URL}/`);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function answerMap(url: string) {
    const texture = `data:image/png;base64,${plainTexture()}`;
    return Response.json(
      url.endsWith('/settings.json')
        ? { maps: ['saison9', 'nether'] }
        : [{ resourcePath: 'minecraft:block/stone', texture }],
    );
  }

  /** What the visitor receives. */
  async function ask(file: string) {
    const answer = { status: 200, type: '', cache: '', body: '' };
    const response = {
      set: (_name: string, value: string) => (answer.cache = value),
      sendStatus: (status: number) => (answer.status = status),
      type: (type: string) => {
        answer.type = type;
        return { send: (body: string) => (answer.body = body) };
      },
    };
    const request = { params: { file } } as unknown as Request;
    await images(request, response as unknown as Response, vi.fn());
    return answer;
  }

  const addresses = () => download.mock.calls.map(([url]) => String(url));

  it('sert l’image d’un bloc, à garder une semaine', async () => {
    const answer = await ask('stone.svg');
    expect(answer.status).toBe(200);
    expect(answer.type).toBe('image/svg+xml');
    expect(answer.cache).toBe('public, max-age=604800');
    expect(answer.body).toMatch(/^<svg /);
  });

  it('ne lit la carte qu’une fois, même pour plusieurs demandes en même temps', async () => {
    expect(download).not.toHaveBeenCalled();
    await Promise.all([ask('stone.svg'), ask('stone.svg'), ask('dirt.svg')]);
    await ask('stone.svg');
    expect(addresses()).toEqual([
      `${MAP_URL}/settings.json`,
      `${MAP_URL}/maps/saison9/textures.json`,
    ]);
  });

  it('refuse un identifiant qui n’en est pas un, sans rien lire', async () => {
    const refused = [
      'stone.png',
      'Stone.svg',
      '../stone.svg',
      'minecraft:stone.svg',
      'stone.svg.svg',
      '.svg',
      `${'a'.repeat(65)}.svg`,
    ];
    for (const file of refused) {
      expect((await ask(file)).status, file).toBe(404);
    }
    expect(download).not.toHaveBeenCalled();
  });

  it('répond 404 pour un bloc inconnu, sans le garder longtemps', async () => {
    const answer = await ask('bloc_inconnu.svg');
    expect(answer.status).toBe(404);
    expect(answer.cache).toBe('public, max-age=60');
  });

  it('retient une panne une minute, puis réessaie', async () => {
    download.mockRejectedValue(new Error('panne'));
    const answer = await ask('stone.svg');
    expect(answer.status).toBe(503);
    expect(answer.cache).toBe('public, max-age=60');
    await ask('stone.svg');
    expect(download).toHaveBeenCalledTimes(1);

    download.mockImplementation(async (url) => answerMap(String(url)));
    vi.setSystemTime(Date.now() + 61_000);
    expect((await ask('stone.svg')).status).toBe(200);
  });

  it('garde les textures connues quand la relecture du lendemain échoue', async () => {
    await ask('stone.svg');
    download.mockRejectedValue(new Error('panne'));
    vi.setSystemTime(Date.now() + 25 * 60 * 60_000);
    expect((await ask('stone.svg')).status).toBe(200);
    expect(download).toHaveBeenCalledTimes(3);
  });

  it('abandonne un fichier trop gros', async () => {
    download.mockResolvedValue(new Response(new Uint8Array(11 * 1024 * 1024)));
    expect((await ask('stone.svg')).status).toBe(503);
  });
});
