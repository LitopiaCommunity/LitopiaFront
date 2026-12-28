import { loadGuestOutfit, loadOutfit } from './character-outfit';

const FILES = { outfit: '/outfit.json', skin: '/skin.png', cape: '/cape.png' };

describe('loadOutfit', () => {
  /** The size of each picture that the archive has. */
  let pictures: Record<string, [width: number, height: number]>;
  let asked: string[];

  beforeEach(() => {
    asked = [];
    pictures = { '/skin.png': [64, 64], '/cape.png': [64, 32] };
    vi.stubGlobal(
      'Image',
      class {
        onload?: () => void;
        onerror?: () => void;
        naturalWidth = 0;
        naturalHeight = 0;
        width = 0;
        height = 0;
        set src(address: string) {
          asked.push(address);
          const size = pictures[address];
          if (size) {
            [this.naturalWidth, this.naturalHeight] = size;
            [this.width, this.height] = size;
          }
          queueMicrotask(() => (size ? this.onload?.() : this.onerror?.()));
        }
      },
    );
    const context = {
      drawImage: vi.fn(),
      fillRect: vi.fn(),
      getImageData: () => ({ data: new Uint8ClampedArray(96) }),
      canvas: { getContext: () => context },
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function answer(body: unknown, ok = true) {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) }),
    );
  }

  it('habille un joueur de son skin et de sa cape', async () => {
    answer({ model: 'classic', isDefault: false, hasCape: true });
    const outfit = await loadOutfit(FILES);
    expect(outfit.model).toBe('classic');
    expect(outfit.cape).not.toBeNull();
  });

  it('ne demande pas la cape de celui qui n’en a pas', async () => {
    answer({ model: 'slim', isDefault: false, hasCape: false });
    const outfit = await loadOutfit(FILES);
    expect(outfit).toMatchObject({ model: 'slim', cape: null });
    expect(asked).toEqual(['/skin.png']);
  });

  it('se passe d’outfit.json : carrure devinée, pas de cape', async () => {
    answer(null, false);
    expect(await loadOutfit(FILES)).toMatchObject({
      model: 'slim',
      cape: null,
    });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await loadOutfit(FILES)).toMatchObject({
      model: 'slim',
      cape: null,
    });
  });

  it('garde un dieu dont la cape manque, mais pas sans skin', async () => {
    answer({ model: 'classic', hasCape: true });
    pictures = { '/skin.png': [64, 64] };
    expect((await loadOutfit(FILES)).cape).toBeNull();
    pictures = { '/skin.png': [128, 128] };
    await expect(loadOutfit(FILES)).rejects.toThrow('Not a skin');
    pictures = {};
    await expect(loadOutfit(FILES)).rejects.toThrow('No picture');
  });

  describe('pour un invité', () => {
    const COLORS = { skin: 0xffd9a0, hair: 0xf5a055, clothes: 0x8a4a2a };

    it('prend son vrai skin et sa vraie cape', async () => {
      answer({ model: 'slim', hasCape: true });
      const outfit = await loadGuestOutfit(FILES, COLORS);
      expect(outfit.model).toBe('slim');
      expect(outfit.cape).not.toBeNull();
    });

    it('vient en couleurs unies quand son skin manque ou n’arrive pas', async () => {
      const plain = { model: 'classic', cape: null };
      answer({ model: 'slim', hasCape: true });
      pictures = {};
      expect(await loadGuestOutfit(FILES, COLORS)).toMatchObject(plain);
      expect(await loadGuestOutfit(undefined, COLORS)).toMatchObject(plain);

      vi.useFakeTimers();
      vi.stubGlobal('Image', class {});
      const late = loadGuestOutfit(FILES, COLORS);
      await vi.advanceTimersByTimeAsync(5_000);
      expect(await late).toMatchObject(plain);
      vi.useRealTimers();
    });
  });
});
