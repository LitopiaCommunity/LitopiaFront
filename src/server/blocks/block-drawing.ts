import { Area, BlockModel, Box, Paint, Point } from './block-model';
import { isOpaque, Picture, writePng } from './png';

/** Gives the image of a texture; fails when it cannot be read. */
export type ReadTexture = (texture: string) => Picture;

type Color = [red: number, green: number, blue: number];
type Place = [x: number, y: number];
type Side = 'top' | 'left' | 'right';

const GRASS = '#91bd59';
const FOLIAGE = '#77ab2f';
const STEM = '#e0c71c';

/** Gray in the files of the game, which colors them for each biome: here, the plains. */
const TINTS: Record<string, string> = {
  'block/acacia_leaves': FOLIAGE,
  'block/attached_melon_stem': STEM,
  'block/attached_pumpkin_stem': STEM,
  'block/birch_leaves': '#80a755',
  'block/bush': GRASS,
  'block/dark_oak_leaves': FOLIAGE,
  'block/fern': GRASS,
  'block/grass_block_side_overlay': GRASS,
  'block/grass_block_top': GRASS,
  'block/jungle_leaves': FOLIAGE,
  'block/large_fern_top': GRASS,
  'block/lily_pad': '#71c35c',
  'block/mangrove_leaves': '#92c648',
  'block/melon_stem': STEM,
  'block/oak_leaves': FOLIAGE,
  'block/pumpkin_stem': STEM,
  'block/short_grass': GRASS,
  'block/spruce_leaves': '#619961',
  'block/tall_grass_top': GRASS,
  'block/vine': FOLIAGE,
  'block/water_still': '#3f76e4',
};

/** The light on each face, as in the inventory of the game. */
const LIGHTS: Record<Side, number> = { top: 1, left: 0.8, right: 0.58 };
/** Between the leaves: their mean color, darker. */
const HOLE_LIGHT = 0.5;

/** The drawing is 32 by 36: at 36 pixels high, a pixel of the texture is one pixel wide. */
const HALF_WIDTH = 16;
const HEIGHT_SCALE = 1.25;

/** The SVG image of a block. */
export function drawBlock(model: BlockModel, readTexture: ReadTexture): string {
  const textures = new TextureStore(readTexture);
  return 'flat' in model
    ? drawFlat(model.flat, textures)
    : drawBoxes(model.boxes, textures);
}

function drawFlat(paints: Paint[], textures: TextureStore): string {
  const layers = paints.map((paint) => {
    const { id, width, height } = textures.add(textures.cut(paint, [0, 0, 16, 16]));
    const [x, y, atWidth, atHeight] = paint.at ?? [0, 0, 16, 16];
    return drawUse(id, [atWidth / width, 0, 0, atHeight / height, x, y]);
  });
  return toSvg('-1 -1 18 18', textures, layers.join(''));
}

function drawBoxes(boxes: Box[], textures: TextureStore): string {
  const faces = boxes.flatMap((box) => [
    drawFace(box, 'top', textures),
    drawFace(box, 'left', textures),
    drawFace(box, 'right', textures),
  ]);
  // A low block goes up, to stay in the middle of the image
  const height = Math.max(...boxes.map((box) => box.to[1]));
  const shift = ((16 - height) * HEIGHT_SCALE) / 2;
  return toSvg(`0 ${shift} 32 36`, textures, faces.join(''));
}

function drawFace(box: Box, side: Side, textures: TextureStore): string {
  const paints = box.faces[side];
  if (!paints.length) {
    return '';
  }
  const { corners, area } = placeFace(box, side);
  const [start, endOfWidth, endOfHeight] = corners.map((corner) => project(corner, box.tilt));
  const [, , width, height] = area;
  const matrix = [
    (endOfWidth[0] - start[0]) / width,
    (endOfWidth[1] - start[1]) / width,
    (endOfHeight[0] - start[0]) / height,
    (endOfHeight[1] - start[1]) / height,
    ...start,
  ];
  const cuts = paints.map((paint) => textures.cut(paint, area));
  const isSolid = isOpaque(cuts[0]);
  if (!isSolid) {
    cuts.forEach((cut) => darken(cut, LIGHTS[side]));
  }
  const layers = cuts.map((cut) => {
    const { id } = textures.add(cut);
    return drawUse(id, [width / cut.width, 0, 0, height / cut.height, 0, 0]);
  });
  const shade = isSolid ? drawShade(width, height, 1 - LIGHTS[side]) : '';
  return `<g transform="${toTransform(matrix)}">${layers.join('')}${shade}</g>`;
}

/** Lighter than a second darker texture, but it would also cover the holes. */
function drawShade(width: number, height: number, darkness: number): string {
  const opacity = +darkness.toFixed(2);
  return opacity ? `<path d="M0 0h${width}v${height}H0z" opacity="${opacity}"/>` : '';
}

function drawUse(id: string, matrix: number[]): string {
  const transform = toTransform(matrix);
  const isPlain = transform === 'matrix(1 0 0 1 0 0)';
  return `<use href="#${id}"${isPlain ? '' : ` transform="${transform}"`}/>`;
}

/** The start of the face, the end of its first row, the end of its first column; its texture. */
function placeFace({ from, to }: Box, side: Side): { corners: Point[]; area: Area } {
  const [x0, y0, z0] = from;
  const [x1, y1, z1] = to;
  switch (side) {
    case 'top':
      return {
        corners: [[x0, y1, z0], [x1, y1, z0], [x0, y1, z1]],
        area: [x0, z0, x1 - x0, z1 - z0],
      };
    case 'left':
      return {
        corners: [[x0, y1, z1], [x1, y1, z1], [x0, y0, z1]],
        area: [x0, 16 - y1, x1 - x0, y1 - y0],
      };
    case 'right':
      return {
        corners: [[x1, y1, z1], [x1, y1, z0], [x1, y0, z1]],
        area: [16 - z1, 16 - y1, z1 - z0, y1 - y0],
      };
  }
}

/** The place in the image of a point of the block, seen from above one of its edges. */
function project(point: Point, tilt = 0): Place {
  const [x, y, z] = lean(point, tilt);
  return [HALF_WIDTH + x - z, (x + z) / 2 + (16 - y) * HEIGHT_SCALE];
}

/** Turns around the middle of the block. */
function lean([x, y, z]: Point, degrees: number): Point {
  const angle = (degrees * Math.PI) / 180;
  const up = y - 8;
  const front = z - 8;
  return [
    x,
    8 + up * Math.cos(angle) - front * Math.sin(angle),
    8 + up * Math.sin(angle) + front * Math.cos(angle),
  ];
}

function toTransform(matrix: number[]): string {
  return `matrix(${matrix.map((value) => +value.toFixed(3)).join(' ')})`;
}

function toSvg(viewBox: string, textures: TextureStore, content: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">` +
    `<defs>${textures.toImages()}</defs>${content}</svg>`
  );
}

interface StoredTexture {
  id: string;
  width: number;
  height: number;
}

/** The textures of one drawing: each is written once, even when several faces show it. */
class TextureStore {
  private readonly stored = new Map<string, StoredTexture>();
  private readonly pictures = new Map<string, Picture>();

  constructor(private readonly readTexture: ReadTexture) {}

  /** The part of a texture that is painted, in its colors. */
  cut(paint: Paint, faceArea: Area): Picture {
    const part = crop(this.read(paint.texture), paint.area ?? faceArea, paint.upsideDown);
    colorize(part, TINTS[paint.texture]);
    colorize(part, paint.dye);
    if (paint.isDense) {
      fillHoles(part);
    }
    return part;
  }

  private read(texture: string): Picture {
    const picture = this.pictures.get(texture) ?? this.readTexture(texture);
    this.pictures.set(texture, picture);
    return picture;
  }

  add(picture: Picture): StoredTexture {
    const data = writePng(picture).toString('base64');
    const { width, height } = picture;
    const stored = this.stored.get(data) ?? { id: `t${this.stored.size}`, width, height };
    this.stored.set(data, stored);
    return stored;
  }

  toImages(): string {
    return [...this.stored]
      .map(
        ([data, { id, width, height }]) =>
          `<image id="${id}" width="${width}" height="${height}" ` +
          `image-rendering="pixelated" href="data:image/png;base64,${data}"/>`,
      )
      .join('');
  }
}

/** An animated texture has its images one below the other: the first one is at the top. */
function crop(picture: Picture, area: Area, upsideDown = false): Picture {
  const [left, top, width, height] = area;
  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const line = top + (upsideDown ? height - 1 - y : y);
    const start = (line * picture.width + left) * 4;
    pixels.set(picture.pixels.subarray(start, start + width * 4), y * width * 4);
  }
  return { width, height, pixels };
}

function colorize(picture: Picture, color: string | undefined) {
  if (color) {
    const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
    multiply(picture, channels.map((channel) => channel / 255) as Color);
  }
}

function darken(picture: Picture, light: number) {
  multiply(picture, [light, light, light]);
}

function multiply({ pixels }: Picture, [red, green, blue]: Color) {
  for (let index = 0; index < pixels.length; index += 4) {
    pixels[index] *= red;
    pixels[index + 1] *= green;
    pixels[index + 2] *= blue;
  }
}

function fillHoles({ pixels }: Picture) {
  const color = meanColor(pixels).map((value) => value * HOLE_LIGHT);
  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] === 0) {
      pixels.set([...color, 255], index);
    }
  }
}

function meanColor(pixels: Uint8Array): Color {
  const sums: Color = [0, 0, 0];
  let count = 0;
  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] > 0) {
      sums.forEach((_, channel) => (sums[channel] += pixels[index + channel]));
      count++;
    }
  }
  return sums.map((sum) => sum / Math.max(count, 1)) as Color;
}
