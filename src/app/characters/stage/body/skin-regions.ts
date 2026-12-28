import { GetOutfit200Response } from '../../../apis/archive-api';

export type SkinModel = GetOutfit200Response.ModelEnum;

/** An unfolded box: its corner in the picture, then its sizes, all in pixels. */
export type SkinRegion = readonly [
  u: number,
  v: number,
  width: number,
  height: number,
  depth: number,
];

/** A part of the body, and what covers it. Right and left are those of the character. */
export interface DressedRegion {
  skin: SkinRegion;
  layer: SkinRegion;
}

export type BodyPart =
  'head' | 'torso' | 'rightArm' | 'leftArm' | 'rightLeg' | 'leftLeg';

const CLASSIC: Record<BodyPart, DressedRegion> = {
  head: { skin: [0, 0, 8, 8, 8], layer: [32, 0, 8, 8, 8] },
  torso: { skin: [16, 16, 8, 12, 4], layer: [16, 32, 8, 12, 4] },
  rightArm: { skin: [40, 16, 4, 12, 4], layer: [40, 32, 4, 12, 4] },
  leftArm: { skin: [32, 48, 4, 12, 4], layer: [48, 48, 4, 12, 4] },
  rightLeg: { skin: [0, 16, 4, 12, 4], layer: [0, 32, 4, 12, 4] },
  leftLeg: { skin: [16, 48, 4, 12, 4], layer: [0, 48, 4, 12, 4] },
};

export const CAPE_REGION: SkinRegion = [0, 0, 10, 16, 1];

/** The arms of the « slim » model are three pixels wide instead of four. */
export function skinRegions(model: SkinModel): Record<BodyPart, DressedRegion> {
  return model === 'slim'
    ? {
        ...CLASSIC,
        rightArm: narrowed(CLASSIC.rightArm),
        leftArm: narrowed(CLASSIC.leftArm),
      }
    : CLASSIC;
}

function narrowed({ skin, layer }: DressedRegion): DressedRegion {
  const narrow = ([u, v, , height, depth]: SkinRegion): SkinRegion => [
    u,
    v,
    3,
    height,
    depth,
  ];
  return { skin: narrow(skin), layer: narrow(layer) };
}

/** A face of a box in the picture: its top left corner, then its sizes. */
export type FaceArea = readonly [
  x: number,
  y: number,
  width: number,
  height: number,
];

/** In the order of the faces of a box of three.js: +x, -x, +y, -y, +z, -z. He looks towards +z. */
export function faceAreas([
  u,
  v,
  width,
  height,
  depth,
]: SkinRegion): readonly FaceArea[] {
  const sides = v + depth;
  return [
    [u + depth + width, sides, depth, height], // his left
    [u, sides, depth, height], // his right
    [u + depth, v, width, depth], // top
    [u + depth + width, v, width, depth], // bottom
    [u + depth, sides, width, height], // front
    [u + 2 * depth + width, sides, width, height], // back
  ];
}
