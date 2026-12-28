const SIDE = 501;

/** A tile of relief as the maps have them: a colour above, a height below, the same for every block. */
function relief(height: number): ImageData {
  const data = new Uint8ClampedArray(SIDE * SIDE * 2 * 4).fill(255);
  for (let pixel = SIDE * SIDE; pixel < SIDE * SIDE * 2; pixel++) {
    data[pixel * 4 + 1] = height >> 8;
    data[pixel * 4 + 2] = height & 255;
  }
  return { data, width: SIDE, height: SIDE * 2 } as ImageData;
}

/**
 * The relief of every map, flat, without network nor canvas. `heightNow` is asked for each tile; null: the
 * tile fails. Returns the addresses that were asked for, in order. To be undone by `vi.unstubAllGlobals()`.
 */
export function stubRelief(heightNow: () => number | null): string[] {
  const addresses: string[] = [];
  vi.stubGlobal(
    'Image',
    class {
      set src(address: string) {
        if (address) {
          addresses.push(address);
        }
      }
      async decode() {
        if (heightNow() === null) {
          throw new Error('404');
        }
      }
    },
  );
  vi.stubGlobal(
    'OffscreenCanvas',
    class {
      getContext = () => ({
        drawImage: () => undefined,
        getImageData: () => relief(heightNow() ?? 0),
      });
    },
  );
  return addresses;
}
