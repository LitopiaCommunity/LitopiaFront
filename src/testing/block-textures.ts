import { writePng } from '../server/blocks/png';

type Pixel = [red: number, green: number, blue: number, opacity: number];

export const GRAY: Pixel = [200, 200, 200, 255];
export const HOLE: Pixel = [0, 0, 0, 0];

/** A texture of 16 by 16 pixels, or of several images one below the other. */
export function texture(colorAt: (x: number, y: number) => Pixel, height = 16): string {
  const pixels = new Uint8Array(16 * height * 4);
  for (let index = 0; index < 16 * height; index++) {
    pixels.set(colorAt(index % 16, Math.floor(index / 16)), index * 4);
  }
  return writePng({ width: 16, height, pixels }).toString('base64');
}

export function plainTexture(color: Pixel = GRAY): string {
  return texture(() => color);
}

/** One pixel out of two is empty. */
export function plantTexture(color: Pixel = GRAY): string {
  return texture((x, y) => ((x + y) % 2 ? HOLE : color));
}
