import { TextureNames } from './block-model';
import { isUsefulItem } from './block-models';
import { isOpaque, Picture, readPng } from './png';

/** An entry of the textures.json of BlueMap. Nothing is certain: the file comes from elsewhere. */
type BlueMapTexture = { resourcePath?: unknown; texture?: unknown } | null;

const PNG_PREFIX = 'data:image/png;base64,';
const DAY_MS = 24 * 60 * 60_000;
const MINUTE_MS = 60_000;
const LONGEST_READING_MS = 20_000;
/** The file weighs 2.5 MB. */
const LARGEST_FILE_BYTES = 10 * 1024 * 1024;

/** The textures of the game, kept as compressed as in their file. */
export class TextureSet implements TextureNames {
  constructor(private readonly files: ReadonlyMap<string, string>) {}

  has(texture: string): boolean {
    return this.files.has(texture);
  }

  read(texture: string): Picture {
    return readPng(Buffer.from(this.files.get(texture) ?? '', 'base64'));
  }

  hasHoles(texture: string): boolean {
    return !isOpaque(this.read(texture));
  }
}

/**
 * The textures of the online map, which come from the version of Minecraft of the server.
 * Read when a block is first asked for, then at most once a day.
 */
export class BlockTextures {
  private known?: TextureSet;
  private reading?: Promise<void>;
  private nextReadingAt = 0;

  constructor(private readonly blueMapUrl: string) {}

  /** Undefined when the map cannot be read. After the first time, never waits. */
  async get(): Promise<TextureSet | undefined> {
    if (!this.reading && Date.now() >= this.nextReadingAt) {
      this.reading = this.refresh();
    }
    if (!this.known) {
      await this.reading;
    }
    return this.known;
  }

  /** A failure keeps the textures already known; a new try waits for one minute. */
  private async refresh(): Promise<void> {
    try {
      this.known = await readTextures(this.blueMapUrl);
      this.nextReadingAt = Date.now() + DAY_MS;
    } catch (error) {
      console.error('Block textures cannot be read from BlueMap:', error);
      this.nextReadingAt = Date.now() + MINUTE_MS;
    }
    this.reading = undefined;
  }
}

async function readTextures(blueMapUrl: string): Promise<TextureSet> {
  const signal = AbortSignal.timeout(LONGEST_READING_MS);
  const settings = await readJson<{ maps?: string[] }>(`${blueMapUrl}/settings.json`, signal);
  const map = settings.maps?.[0];
  if (!map) {
    throw new Error('No map');
  }
  const url = `${blueMapUrl}/maps/${encodeURIComponent(map)}/textures.json`;
  const textures = await readJson<BlueMapTexture[]>(url, signal);
  const files = new Map<string, string>();
  for (const entry of textures) {
    const { resourcePath, texture } = entry ?? {};
    if (typeof resourcePath !== 'string' || typeof texture !== 'string') {
      continue;
    }
    const name = resourcePath.replace('minecraft:', '');
    if (isUseful(name) && texture.startsWith(PNG_PREFIX)) {
      files.set(name, texture.slice(PNG_PREFIX.length));
    }
  }
  if (!files.size) {
    throw new Error('No texture');
  }
  return new TextureSet(files);
}

function isUseful(name: string): boolean {
  const [folder, id] = name.split('/');
  return folder === 'block' || folder === 'entity' || (folder === 'item' && isUsefulItem(id));
}

async function readJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) {
    throw new Error(`${url} answered ${response.status}`);
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > LARGEST_FILE_BYTES) {
      throw new Error(`${url} is too large`);
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as T;
}
