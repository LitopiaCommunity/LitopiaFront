import { PlaceTreesLoader } from './place-trees-loader';

const PLACES = [
  { id: 'spawn', world: 's4', parent: null },
  { id: 'maison', world: 's4', parent: 'spawn' },
];

describe('PlaceTreesLoader', () => {
  let fetchFile: ReturnType<typeof vi.fn>;
  let loader: PlaceTreesLoader;

  beforeEach(() => {
    fetchFile = vi.fn(
      async () => new Response(JSON.stringify({ places: PLACES })),
    );
    vi.stubGlobal('fetch', fetchFile);
    vi.spyOn(console, 'warn').mockReturnValue();
    loader = new PlaceTreesLoader('https://archive.test/v1', () => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('donne l’arborescence d’un monde, vide s’il n’en a pas', async () => {
    expect(await loader.treeOf('s4')).toEqual({ spawn: ['maison'] });
    expect(await loader.treeOf('crea-2019-2021')).toEqual({});
    expect(fetchFile).toHaveBeenCalledTimes(1);
    expect(fetchFile.mock.calls[0][0]).toBe(
      'https://archive.test/v1/pages/circles.json',
    );
  });

  it('dit qu’il ne sait pas quand l’archive ne répond pas', async () => {
    fetchFile.mockResolvedValue(new Response(null, { status: 502 }));

    expect(await loader.treeOf('s4')).toBeUndefined();
  });
});
