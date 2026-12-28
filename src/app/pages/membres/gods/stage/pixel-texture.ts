import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three';

/** A picture with large, sharp pixels; its first line is at the top. */
export function pixelTexture(picture: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(picture);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false;
  return texture;
}
