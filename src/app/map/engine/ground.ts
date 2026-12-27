import { firstValueFrom, from, timeout } from 'rxjs';

/** In milliseconds: the map can open without the ground, it does not wait for it. */
const PATIENCE = 2_500;
/** In blocks, the side of a tile of the relief. */
const TILE = 500;
/** One line and one column more: each tile shares its edges with the next ones. */
const IMAGE = { width: TILE + 1, height: 2 * (TILE + 1) };

export type GroundHeight = (x: number, z: number) => Promise<number | null>;

/**
 * Reads the height of the ground in the relief of a map; null where nothing was drawn. The top half of a
 * tile holds the colours, its bottom half the heights, in green and blue.
 */
export function groundOf(mapFolder: string, mapId: string): GroundHeight {
  const tiles = new Map<string, Promise<ImageData | null>>();
  return async (x, z) => {
    const column = Math.floor(x / TILE);
    const row = Math.floor(z / TILE);
    const url = `${mapFolder}/${mapId}/tiles/1/x${digits(column)}/z${digits(row)}.png`;
    let tile = tiles.get(url);
    if (!tile) {
      tile = readPixels(url);
      tiles.set(url, tile);
    }
    const pixels = await tile;
    return (
      pixels &&
      heightIn(
        pixels,
        Math.floor(x - column * TILE),
        Math.floor(z - row * TILE),
      )
    );
  };
}

export function heightIn(
  { data, width }: Pick<ImageData, 'data' | 'width'>,
  x: number,
  z: number,
): number | null {
  const alpha = data[(z * width + x) * 4 + 3];
  if (alpha === 0) {
    return null;
  }
  const offset = ((z + TILE + 1) * width + x) * 4;
  const height = data[offset + 1] * 256 + data[offset + 2];
  return height >= 32_768 ? height - 65_535 : height;
}

/** BlueMap cuts long numbers in folders: -12 is « -1/2 ». */
function digits(value: number): string {
  return `${value < 0 ? '-' : ''}${[...String(Math.abs(value))].join('/')}`;
}

/** Null for a tile that is missing or late: the camera then does without the ground. */
async function readPixels(url: string): Promise<ImageData | null> {
  const image = new Image();
  try {
    image.crossOrigin = 'anonymous';
    image.src = url;
    await firstValueFrom(from(image.decode()).pipe(timeout(PATIENCE)));
    const canvas = new OffscreenCanvas(IMAGE.width, IMAGE.height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context?.drawImage(image, 0, 0);
    return context?.getImageData(0, 0, IMAGE.width, IMAGE.height) ?? null;
  } catch {
    // Stops the download, if it goes on
    image.src = '';
    return null;
  }
}
