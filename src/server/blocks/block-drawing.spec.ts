import { GRAY, HOLE, plainTexture, plantTexture, texture } from '../../testing/block-textures';
import { BlockModel } from './block-model';
import { drawBlock } from './block-drawing';
import { readPng } from './png';

describe('drawBlock', () => {
  const draw = (model: BlockModel, files: Record<string, string>) =>
    drawBlock(model, (name) => readPng(Buffer.from(files[name], 'base64')));

  /** The images in the drawing, read again. */
  const imagesOf = (svg: string) =>
    [...svg.matchAll(/base64,([^"]+)/g)].map(([, data]) =>
      readPng(Buffer.from(data, 'base64')),
    );
  const firstPixel = (svg: string) => Array.from(imagesOf(svg)[0].pixels.subarray(0, 4));

  function cube(name: string, isDense = false): BlockModel {
    const paint = [{ texture: name, isDense }];
    const faces = { top: paint, left: paint, right: paint };
    return { boxes: [{ from: [0, 0, 0], to: [16, 16, 16], faces }] };
  }

  it('dessine trois faces, avec une seule image quand elles sont pareilles', () => {
    const svg = draw(cube('block/stone'), { 'block/stone': plainTexture() });
    expect(svg.match(/<use /g)?.length).toBe(3);
    expect(imagesOf(svg).length).toBe(1);
    expect(svg).toContain('image-rendering="pixelated"');
    expect(svg).toContain('opacity="0.2"');
    expect(svg).toContain('opacity="0.42"');
  });

  it('teinte l’herbe comme dans les plaines, et rien d’autre', () => {
    const files = { 'block/grass_block_top': plainTexture(), 'block/stone': plainTexture() };
    expect(firstPixel(draw(cube('block/grass_block_top'), files))).toEqual([113, 148, 69, 255]);
    expect(firstPixel(draw(cube('block/stone'), files))).toEqual(GRAY);
  });

  it('assombrit les trous entre les feuilles', () => {
    const files = { 'block/cherry_leaves': texture((x) => (x === 0 ? HOLE : GRAY)) };
    expect(firstPixel(draw(cube('block/cherry_leaves', true), files))).toEqual([100, 100, 100, 255]);
  });

  it('n’ombre pas les trous d’un bloc ajouré', () => {
    const svg = draw(cube('block/spawner'), { 'block/spawner': plantTexture() });
    expect(svg).not.toContain('opacity=');
    expect(imagesOf(svg).length).toBe(3);
  });

  it('ne garde que la première image d’une texture animée', () => {
    const files = { 'block/fire_0': texture((_, y) => (y < 16 ? GRAY : [255, 0, 0, 255]), 512) };
    const svg = draw({ flat: [{ texture: 'block/fire_0' }] }, files);
    const [image] = imagesOf(svg);
    expect([image.width, image.height]).toEqual([16, 16]);
    expect(Array.from(image.pixels.subarray(-4))).toEqual(GRAY);
  });
});
