import { stubRelief } from '../../../testing/fake-relief';
import { groundOf, heightIn, liveGroundOf } from './ground';

const SIDE = 501;

/** The relief of a tile: transparent, but for one block of this height. */
function relief(x: number, z: number, height: number) {
  const data = new Uint8ClampedArray(SIDE * SIDE * 2 * 4);
  const written = height < 0 ? height + 65_535 : height;
  data[(z * SIDE + x) * 4 + 3] = 255;
  data[((z + SIDE) * SIDE + x) * 4 + 1] = written >> 8;
  data[((z + SIDE) * SIDE + x) * 4 + 2] = written & 255;
  return { data, width: SIDE } as Pick<ImageData, 'data' | 'width'>;
}

describe('le sol d’une carte', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Every address that an image is given, in order. */
  function stubImage(decode: () => Promise<void>): string[] {
    const addresses: string[] = [];
    vi.stubGlobal(
      'Image',
      class {
        decode = decode;
        set src(address: string) {
          addresses.push(address);
        }
      },
    );
    return addresses;
  }

  it('lit la hauteur, même sous zéro, et rien là où la carte est vide', () => {
    expect(heightIn(relief(12, 34, 300), 12, 34)).toBe(300);
    expect(heightIn(relief(12, 34, -40), 12, 34)).toBe(-40);
    expect(heightIn(relief(12, 34, 300), 13, 34)).toBeNull();
  });

  it('demande chaque tuile une fois, et se passe de celle qui manque', async () => {
    const addresses = stubImage(() => Promise.reject(new Error('404')));
    const groundAt = groundOf('/maps', 'litopia_s4_overworld');
    expect(await groundAt(-6_100, 1_030)).toBeNull();
    expect(await groundAt(-6_200, 1_040)).toBeNull();
    expect(addresses.filter(Boolean)).toEqual([
      '/maps/litopia_s4_overworld/tiles/1/x-1/3/z2.png',
    ]);
  });

  it('n’attend pas une tuile qui ne vient jamais', async () => {
    vi.useFakeTimers();
    const addresses = stubImage(() => new Promise(() => undefined));
    const height = groundOf('/maps', 'litopia_s4_overworld')(0, 0);
    await vi.advanceTimersByTimeAsync(3_000);
    expect(await height).toBeNull();
    // Its download is stopped
    expect(addresses.at(-1)).toBe('');
  });

  describe('sous une caméra qui voyage', () => {
    let height: number | null;
    let addresses: string[];

    beforeEach(() => {
      vi.useFakeTimers();
      height = 80;
      addresses = stubRelief(() => height);
    });

    it('dit la hauteur dès que la tuile est là, sans la redemander', async () => {
      const groundAt = liveGroundOf('/maps', 'overworld');
      expect(groundAt(10.5, -3.2)).toBeNull();
      await vi.advanceTimersByTimeAsync(0);
      expect(groundAt(10.5, -3.2)).toBe(80);
      expect(groundAt(400, -400)).toBe(80);
      expect(addresses).toEqual(['/maps/overworld/tiles/1/x0/z-1.png']);
    });

    it('oublie les tuiles qu’elle a laissées loin derrière elle', async () => {
      const groundAt = liveGroundOf('/maps', 'overworld');
      for (let column = 0; column < 7; column++) {
        groundAt(column * 500, 0);
        // Under the player: always in use
        groundAt(0, 0);
      }
      await vi.advanceTimersByTimeAsync(0);
      expect(addresses).toHaveLength(7);
      expect(groundAt(0, 0)).toBe(80);
      expect(groundAt(3_000, 0)).toBe(80);
      expect(addresses).toHaveLength(7);
      expect(groundAt(500, 0)).toBeNull();
      expect(addresses).toHaveLength(8);
    });

    it('compte pour zéro, comme le moteur, un sol que la carte n’a pas dessiné', async () => {
      height = null;
      const groundAt = liveGroundOf('/maps', 'overworld');
      expect(groundAt(12_000, 0)).toBeNull();
      await vi.advanceTimersByTimeAsync(0);
      expect(groundAt(12_000, 0)).toBe(0);
    });

    it('redemande plus tard une tuile qui a échoué', async () => {
      height = null;
      const groundAt = liveGroundOf('/maps', 'overworld');
      groundAt(0, 0);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(groundAt(0, 0)).toBe(0);
      expect(addresses).toHaveLength(1);

      height = 80;
      await vi.advanceTimersByTimeAsync(20_000);
      groundAt(0, 0);
      await vi.advanceTimersByTimeAsync(0);
      expect(groundAt(0, 0)).toBe(80);
      expect(addresses).toHaveLength(2);
    });
  });
});
