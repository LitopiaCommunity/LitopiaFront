import { firstValueFrom, from, timeout } from 'rxjs';

/** In milliseconds: the map can open without the ground, it does not wait for it. */
const PATIENCE = 2_500;
/** In blocks, the side of a tile of the relief. */
const TILE = 500;
/** One line and one column more: each tile shares its edges with the next ones. */
const IMAGE = { width: TILE + 1, height: 2 * (TILE + 1) };

/** While a camera moves: it does not wait for a tile, but can be shown one that comes late. */
const LIVE_PATIENCE = 15_000;
/** In milliseconds: a tile that has failed is asked for again after this time. */
const RETRY = 30_000;
/** Each tile takes 2 MB: only those around the camera, and in front of it, are kept. */
const KEPT = 6;

export type GroundHeight = (x: number, z: number) => Promise<number | null>;
/**
 * The same, at once: null while the tile is on its way. Where nothing was drawn, the ground is at the height
 * zero, as for the engine.
 */
export type LiveGroundHeight = (x: number, z: number) => number | null;

/**
 * Reads the height of the ground in the relief of a map; null where nothing was drawn. The top half of a
 * tile holds the colours, its bottom half the heights, in green and blue.
 */
export function groundOf(mapFolder: string, mapId: string): GroundHeight {
  const tiles = new Map<string, Promise<ImageData | null>>();
  return async (x, z) => {
    const { column, row } = tileAt(x, z);
    const url = urlOf(mapFolder, mapId, column, row);
    let tile = tiles.get(url);
    if (!tile) {
      tile = readPixels(url, PATIENCE);
      tiles.set(url, tile);
    }
    const pixels = await tile;
    return pixels && heightIn(pixels, x - column * TILE, z - row * TILE);
  };
}

/** For a camera that travels for a long time, and asks at each frame. */
export function liveGroundOf(
  mapFolder: string,
  mapId: string,
): LiveGroundHeight {
  /** The one that was read last is at the end. */
  const tiles = new Map<string, LiveTile>();
  return (x, z) => {
    const { column, row } = tileAt(x, z);
    const key = `${column},${row}`;
    let tile = tiles.get(key);
    if (!tile || Date.now() >= tile.staleAt) {
      tile = loadLiveTile(urlOf(mapFolder, mapId, column, row));
    }
    tiles.delete(key);
    tiles.set(key, tile);
    if (tiles.size > KEPT) {
      const [oldest] = tiles.keys();
      tiles.delete(oldest);
    }
    const { pixels, isAnswered } = tile;
    if (!isAnswered) {
      return null;
    }
    return (pixels && heightIn(pixels, x - column * TILE, z - row * TILE)) ?? 0;
  };
}

interface LiveTile {
  pixels: ImageData | null;
  /** Also when there is no such tile. */
  isAnswered: boolean;
  /** When it is asked for again. */
  staleAt: number;
}

function loadLiveTile(url: string): LiveTile {
  const tile: LiveTile = {
    pixels: null,
    isAnswered: false,
    staleAt: Infinity,
  };
  void readPixels(url, LIVE_PATIENCE).then((pixels) => {
    tile.pixels = pixels;
    tile.isAnswered = true;
    tile.staleAt = pixels ? Infinity : Date.now() + RETRY;
  });
  return tile;
}

function tileAt(x: number, z: number) {
  return { column: Math.floor(x / TILE), row: Math.floor(z / TILE) };
}

function urlOf(folder: string, mapId: string, column: number, row: number) {
  return `${folder}/${mapId}/tiles/1/x${digits(column)}/z${digits(row)}.png`;
}

export function heightIn(
  { data, width }: Pick<ImageData, 'data' | 'width'>,
  x: number,
  z: number,
): number | null {
  const column = Math.floor(x);
  const row = Math.floor(z);
  const alpha = data[(row * width + column) * 4 + 3];
  if (alpha === 0) {
    return null;
  }
  const offset = ((row + TILE + 1) * width + column) * 4;
  const height = data[offset + 1] * 256 + data[offset + 2];
  return height >= 32_768 ? height - 65_535 : height;
}

/** BlueMap cuts long numbers in folders: -12 is « -1/2 ». */
function digits(value: number): string {
  return `${value < 0 ? '-' : ''}${[...String(Math.abs(value))].join('/')}`;
}

/** Null for a tile that is missing or late: the camera then does without the ground. */
async function readPixels(
  url: string,
  patience: number,
): Promise<ImageData | null> {
  const image = new Image();
  try {
    image.crossOrigin = 'anonymous';
    image.src = url;
    await firstValueFrom(from(image.decode()).pipe(timeout(patience)));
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
