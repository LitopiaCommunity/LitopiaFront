import { BoxGeometry } from 'three';
import { FaceArea, faceAreas, SkinRegion } from './skin-regions';

/**
 * In pixels of the picture. A face stops a little before the edge of its region: smoothed, its border would
 * take a dot of the next region here and there.
 */
const MARGIN = 0.12;

/** A box dressed with a region of a picture. `swell`: how much larger than its pixels it is. */
export function skinBox(
  region: SkinRegion,
  [pictureWidth, pictureHeight]: readonly [width: number, height: number],
  swell = 0,
): BoxGeometry {
  const [, , width, height, depth] = region;
  const box = new BoxGeometry(width + swell, height + swell, depth + swell);
  dress(box, faceAreas(region), pictureWidth, pictureHeight);
  return box;
}

export function dress(
  box: BoxGeometry,
  areas: readonly FaceArea[],
  pictureWidth: number,
  pictureHeight: number,
) {
  const uvs = box.getAttribute('uv');
  areas.forEach(([x, y, width, height], face) => {
    const left = (x + MARGIN) / pictureWidth;
    const right = (x + width - MARGIN) / pictureWidth;
    const top = (y + MARGIN) / pictureHeight;
    const bottom = (y + height - MARGIN) / pictureHeight;
    uvs.setXY(face * 4, left, top);
    uvs.setXY(face * 4 + 1, right, top);
    uvs.setXY(face * 4 + 2, left, bottom);
    uvs.setXY(face * 4 + 3, right, bottom);
  });
}
