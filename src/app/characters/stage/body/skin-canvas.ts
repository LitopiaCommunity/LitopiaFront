import type { GuestColors } from '../../animation/story';
import {
  FaceArea,
  faceAreas,
  SkinModel,
  SkinRegion,
  skinRegions,
} from './skin-regions';

export const SKIN_SIZE = 64;
/** Before Minecraft 1.8, a skin only had half of its height: one arm and one leg. */
const OLD_SKIN_HEIGHT = 32;
/** From this opacity on, Minecraft takes a pixel for a full one. */
const OPAQUE = 128;
/** Right behind the right arm: what a slim skin leaves empty. */
const ONLY_CLASSIC: FaceArea = [54, 20, 2, 12];

/** Among the faces of a box. */
const FRONT = 4;
const PUPIL = 0x241a2e;

type Picture = HTMLImageElement | HTMLCanvasElement;

export function isOldSkin({ height }: { height: number }): boolean {
  return height === OLD_SKIN_HEIGHT;
}

/** A copy of the skin in the format of today, ready to dress the character. */
export function prepareSkin(picture: Picture): HTMLCanvasElement {
  const context = createContext(SKIN_SIZE, SKIN_SIZE);
  context.drawImage(picture, 0, 0);
  if (isOldSkin(picture)) {
    const { rightArm, leftArm, rightLeg, leftLeg, head } =
      skinRegions('classic');
    copyMirrored(context, picture, rightArm.skin, leftArm.skin);
    copyMirrored(context, picture, rightLeg.skin, leftLeg.skin);
    dropSolidHat(context, head.layer);
  }
  return context.canvas;
}

/** No detail, but a face that opens its eyes on the visitor. */
export function drawPlainSkin({
  skin,
  hair,
  clothes,
}: GuestColors): HTMLCanvasElement {
  const context = createContext(SKIN_SIZE, SKIN_SIZE);
  const fill = (color: number, area: FaceArea) => {
    context.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    context.fillRect(...area);
  };
  const { head, ...limbs } = skinRegions('classic');
  faceAreas(head.skin).forEach((area) => fill(hair, area));
  for (const { skin: region } of Object.values(limbs)) {
    faceAreas(region).forEach((area) => fill(clothes, area));
  }
  const [x, y, width, height] = faceAreas(head.skin)[FRONT];
  fill(skin, [x, y + 2, width, height - 2]);
  fill(PUPIL, [x + 1, y + 4, 1, 1]);
  fill(PUPIL, [x + width - 2, y + 4, 1, 1]);
  return context.canvas;
}

/** For an archive that does not tell it yet. */
export function guessModel(skin: HTMLCanvasElement): SkinModel {
  const context = skin.getContext('2d');
  return context && opacities(context, ONLY_CLASSIC).every((part) => part === 0)
    ? 'slim'
    : 'classic';
}

export function createContext(
  width: number,
  height: number,
): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    throw new Error('This browser cannot draw a skin.');
  }
  context.imageSmoothingEnabled = false;
  return context;
}

/** The left limbs of an old skin are the right ones, turned over: their two sides are exchanged as well. */
function copyMirrored(
  context: CanvasRenderingContext2D,
  picture: Picture,
  from: SkinRegion,
  to: SkinRegion,
) {
  const [left, right, ...others] = faceAreas(to);
  const targets = [right, left, ...others];
  faceAreas(from).forEach(([x, y, width, height], face) => {
    const [toX, toY] = targets[face];
    context.save();
    context.translate(toX + width, toY);
    context.scale(-1, 1);
    context.drawImage(picture, x, y, width, height, 0, 0, width, height);
    context.restore();
  });
}

/** Many old skins have an opaque hat, that Minecraft ignores: it would hide the head. */
function dropSolidHat(
  context: CanvasRenderingContext2D,
  [u, v, width, height, depth]: SkinRegion,
) {
  const area: FaceArea = [u, v, 2 * (width + depth), height + depth];
  if (opacities(context, area).every((part) => part >= OPAQUE)) {
    context.clearRect(...area);
  }
}

function opacities(
  context: CanvasRenderingContext2D,
  area: FaceArea,
): number[] {
  const { data } = context.getImageData(...area);
  return Array.from({ length: data.length / 4 }, (_, i) => data[i * 4 + 3]);
}
