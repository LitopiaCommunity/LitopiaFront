import { isOpaque, Picture, readPng, writePng } from './png';

// Written by another program, 2 by 2 pixels: red and holes on 1 bit per pixel, then colors without a palette
const TWO_COLORS =
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACAQMAAABIeJ9nAAAABlBMVEVMaXH/AAAkxJXwAAAAAXRSTlMAQObYZgAAAAlwSFlzAAAD6AAAA+gBtXtSawAAAAxJREFUCJljaGBwAAABxADBzXsYoAAAAABJRU5ErkJggg==';
const MANY_COLORS =
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAFklEQVQImWPkOiHHwMDIwsTA4Gf5GAANtwJjYXuemwAAAABJRU5ErkJggg==';

describe('png', () => {
  const picture: Picture = {
    width: 2,
    height: 2,
    pixels: Uint8Array.from([255, 0, 0, 255, 0, 255, 0, 255, 9, 8, 7, 100, 0, 0, 0, 0]),
  };

  it('relit ce qu’il écrit, transparence comprise', () => {
    const read = readPng(writePng(picture));
    expect([read.width, read.height]).toEqual([2, 2]);
    expect(Array.from(read.pixels)).toEqual(Array.from(picture.pixels));
  });

  it('lit les fichiers d’un autre programme', () => {
    const twoColors = readPng(Buffer.from(TWO_COLORS, 'base64')).pixels;
    const opacities = [3, 7, 11, 15].map((index) => twoColors[index]);
    expect(opacities).toEqual([255, 0, 0, 255]);
    expect(Array.from(twoColors.subarray(0, 4))).toEqual([255, 0, 0, 255]);

    const manyColors = readPng(Buffer.from(MANY_COLORS, 'base64')).pixels;
    expect(Array.from(manyColors)).toEqual([
      10, 200, 30, 255, 10, 200, 31, 255, 12, 200, 30, 255, 90, 1, 2, 255,
    ]);
  });

  it('reconnaît une image pleine', () => {
    expect(isOpaque(picture)).toBe(false);
    expect(isOpaque({ width: 1, height: 1, pixels: Uint8Array.from([1, 2, 3, 255]) })).toBe(true);
  });

  it('refuse ce qui n’est pas une image, ou une image démesurée', () => {
    expect(() => readPng(Buffer.from('bonjour'))).toThrow('Not a PNG');
    const huge = writePng(picture);
    huge.writeUInt32BE(1_000_000, 16);
    expect(() => readPng(huge)).toThrow('too large');
  });
});
