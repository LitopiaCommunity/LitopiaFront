import { crc32, deflateSync, inflateSync } from 'node:zlib';

/** An image in memory: four bytes per pixel (red, green, blue, opacity). */
export interface Picture {
  width: number;
  height: number;
  pixels: Uint8Array;
}

interface Header {
  width: number;
  height: number;
  bitDepth: number;
  colorType: number;
}

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PALETTE_TYPE = 3;
const MOST_COLORS = 256;
/** Values per pixel for each color type: gray, RGB, palette, gray and opacity, RGBA. */
const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
/** Far more than any texture of the game: guards the memory. */
const MOST_PIXELS = 1024 * 1024;

/** Reads the PNG files of Minecraft: up to 8 bits per value, not interlaced. */
export function readPng(file: Buffer): Picture {
  const chunks = readChunks(file);
  const header = readHeader(chunks);
  const values = readValues(header, Buffer.concat(chunks.get('IDAT') ?? []));
  const palette =
    header.colorType === PALETTE_TYPE
      ? readPalette(chunks)
      : grayPalette(header.bitDepth, chunks.get('tRNS')?.[0]);
  const pixels = toPixels(header, values, palette);
  return { width: header.width, height: header.height, pixels };
}

export function isOpaque({ pixels }: Picture): boolean {
  for (let index = 3; index < pixels.length; index += 4) {
    if (pixels[index] < 255) {
      return false;
    }
  }
  return true;
}

/** Writes a PNG with a palette: the lightest form for a texture. */
export function writePng({ width, height, pixels }: Picture): Buffer {
  const { colors, rows } = indexColors(width, pixels);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, PALETTE_TYPE], 8);
  return Buffer.concat([
    SIGNATURE,
    writeChunk('IHDR', header),
    writeChunk('PLTE', Buffer.from(colors.flatMap((color) => color.slice(0, 3)))),
    writeChunk('tRNS', Buffer.from(colors.map((color) => color[3]))),
    writeChunk('IDAT', deflateSync(rows, { level: 9 })),
    writeChunk('IEND', Buffer.alloc(0)),
  ]);
}

/** The colors, and for each pixel the place of its color; each row starts with its filter, none. */
function indexColors(width: number, pixels: Uint8Array) {
  const places = new Map<number, number>();
  const colors: number[][] = [];
  const count = pixels.length / 4;
  const rows = Buffer.alloc(count + count / width);
  for (let index = 0; index < count; index++) {
    const [red, green, blue, opacity] = pixels.subarray(index * 4, index * 4 + 4);
    const color = opacity ? [red, green, blue, opacity] : [0, 0, 0, 0];
    const key = ((color[0] << 24) | (color[1] << 16) | (color[2] << 8) | color[3]) >>> 0;
    let place = places.get(key);
    if (place === undefined) {
      place = colors.push(color) - 1;
      places.set(key, place);
    }
    rows[index + Math.floor(index / width) + 1] = place;
  }
  if (colors.length > MOST_COLORS) {
    throw new Error('Too many colors for a palette');
  }
  return { colors, rows };
}

function writeChunk(name: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const content = Buffer.concat([Buffer.from(name, 'latin1'), data]);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(content));
  return Buffer.concat([length, content, checksum]);
}

function readChunks(file: Buffer): Map<string, Buffer[]> {
  if (!file.subarray(0, 8).equals(SIGNATURE)) {
    throw new Error('Not a PNG file');
  }
  const chunks = new Map<string, Buffer[]>();
  let offset = 8;
  while (offset < file.length) {
    const length = file.readUInt32BE(offset);
    const name = file.toString('latin1', offset + 4, offset + 8);
    const data = file.subarray(offset + 8, offset + 8 + length);
    chunks.set(name, [...(chunks.get(name) ?? []), data]);
    offset += length + 12;
  }
  return chunks;
}

function readHeader(chunks: Map<string, Buffer[]>): Header {
  const data = chunks.get('IHDR')?.[0];
  if (data?.length !== 13) {
    throw new Error('PNG without a header');
  }
  const header = {
    width: data.readUInt32BE(0),
    height: data.readUInt32BE(4),
    bitDepth: data[8],
    colorType: data[9],
  };
  const isInterlaced = data[12] !== 0;
  const isKnown = header.colorType in CHANNELS && header.bitDepth <= 8;
  if (isInterlaced || !isKnown) {
    throw new Error('Unsupported PNG');
  }
  if (header.width * header.height > MOST_PIXELS) {
    throw new Error('PNG too large');
  }
  return header;
}

/** The values of every pixel, one byte each, as they are in the file. */
function readValues(header: Header, compressed: Buffer): Uint8Array {
  const { width, height, bitDepth } = header;
  const channels = CHANNELS[header.colorType];
  const rowLength = Math.ceil((width * channels * bitDepth) / 8);
  const size = (rowLength + 1) * height;
  const data = inflateSync(compressed, { maxOutputLength: size });
  if (data.length < size) {
    throw new Error('PNG cut short');
  }
  const step = Math.max(1, (channels * bitDepth) / 8);
  const values = new Uint8Array(width * height * channels);
  let above = new Uint8Array(rowLength);
  for (let y = 0; y < height; y++) {
    const start = y * (rowLength + 1);
    const row = data.subarray(start + 1, start + 1 + rowLength);
    undoFilter(data[start], row, above, step);
    values.set(unpackBits(row, bitDepth, width * channels), y * width * channels);
    above = row;
  }
  return values;
}

/** Each byte is written as a difference with its neighbors: left, above, above left. */
function undoFilter(filter: number, row: Uint8Array, above: Uint8Array, step: number) {
  for (let index = 0; index < row.length; index++) {
    const left = index < step ? 0 : row[index - step];
    const corner = index < step ? 0 : above[index - step];
    row[index] += predict(filter, left, above[index], corner);
  }
}

function predict(filter: number, left: number, above: number, corner: number): number {
  switch (filter) {
    case 1:
      return left;
    case 2:
      return above;
    case 3:
      return (left + above) >> 1;
    case 4:
      return closest(left, above, corner);
    default:
      return 0;
  }
}

/** The Paeth predictor of the PNG format. */
function closest(left: number, above: number, corner: number): number {
  const estimate = left + above - corner;
  const toLeft = Math.abs(estimate - left);
  const toAbove = Math.abs(estimate - above);
  const toCorner = Math.abs(estimate - corner);
  if (toLeft <= toAbove && toLeft <= toCorner) {
    return left;
  }
  return toAbove <= toCorner ? above : corner;
}

function unpackBits(row: Uint8Array, bitDepth: number, count: number): Uint8Array {
  if (bitDepth === 8) {
    return row;
  }
  const mask = (1 << bitDepth) - 1;
  return Uint8Array.from({ length: count }, (_, index) => {
    const bit = index * bitDepth;
    return (row[bit >> 3] >> (8 - bitDepth - (bit & 7))) & mask;
  });
}

function toPixels(header: Header, values: Uint8Array, palette: Buffer): Uint8Array {
  const channels = CHANNELS[header.colorType];
  const pixels = new Uint8Array(header.width * header.height * 4);
  for (let index = 0; index < pixels.length / 4; index++) {
    // The color is in the pixel, or in the palette at the place given by the pixel
    const source = channels === 1 ? palette : values;
    const start = channels === 1 ? values[index] * 4 : index * channels;
    const isGray = channels === 2;
    pixels[index * 4] = source[start];
    pixels[index * 4 + 1] = source[isGray ? start : start + 1];
    pixels[index * 4 + 2] = source[isGray ? start : start + 2];
    pixels[index * 4 + 3] = channels === 3 ? 255 : source[start + (isGray ? 1 : 3)];
  }
  return pixels;
}

/** The colors of the palette with their opacity: four bytes for each. */
function readPalette(chunks: Map<string, Buffer[]>): Buffer {
  const colors = chunks.get('PLTE')?.[0] ?? Buffer.alloc(0);
  const opacities = chunks.get('tRNS')?.[0];
  const palette = Buffer.alloc((colors.length / 3) * 4, 255);
  for (let place = 0; place < colors.length / 3; place++) {
    palette.set(colors.subarray(place * 3, place * 3 + 3), place * 4);
    palette[place * 4 + 3] = opacities?.[place] ?? 255;
  }
  return palette;
}

/** An image in shades of gray, as if it had a palette; one of the shades can stand for a hole. */
function grayPalette(bitDepth: number, hole?: Buffer): Buffer {
  const count = 1 << bitDepth;
  const palette = Buffer.alloc(count * 4, 255);
  for (let shade = 0; shade < count; shade++) {
    palette.fill((shade * 255) / (count - 1), shade * 4, shade * 4 + 3);
  }
  if (hole) {
    palette[hole.readUInt16BE(0) * 4 + 3] = 0;
  }
  return palette;
}
