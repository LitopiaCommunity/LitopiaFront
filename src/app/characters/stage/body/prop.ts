import {
  BoxGeometry,
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  RepeatWrapping,
} from 'three';
import { PropBox, PropModel } from '../../animation/prop-model';
import { PropPlace } from '../../animation/story';
import { seededRandom } from '../../animation/particles';
import { pixelTexture } from '../pixel-texture';
import { createContext } from './skin-canvas';
import { dress } from './skin-box';

type PropMaterial = MeshBasicMaterial | MeshLambertMaterial;

/** What a character uses, built the first time that it appears. */
export class Prop {
  readonly root = new Group();
  private readonly shaded: { material: PropMaterial; colors: Color[] }[] = [];

  constructor(model: PropModel, grain: CanvasTexture) {
    this.root.rotation.order = 'YXZ';
    for (const { at, size, colors, isLit } of model) {
      const settings = { color: colors[0], map: grain };
      const material = isLit
        ? new MeshBasicMaterial(settings)
        : new MeshLambertMaterial(settings);
      const box = new Mesh(grainyBox(size), material);
      box.position.set(at[0], at[1] + size[1] / 2, at[2]);
      this.root.add(box);
      if (colors.length > 1) {
        this.shaded.push({
          material,
          colors: colors.map((color) => new Color(color)),
        });
      }
    }
  }

  put(place: PropPlace | null) {
    const {
      x = 0,
      y = 0,
      z = 0,
      turn = 0,
      roll = 0,
      spin = 0,
      size = 1,
      shade = 0,
    } = place ?? {};
    this.root.visible = !!place && size > 0.01;
    if (!this.root.visible) {
      return;
    }
    this.root.position.set(x, y, z);
    this.root.rotation.set(roll, turn, spin);
    this.root.scale.setScalar(size);
    for (const { material, colors } of this.shaded) {
      const first = Math.floor(shade);
      material.color
        .copy(colors[first % colors.length])
        .lerp(colors[(first + 1) % colors.length], shade - first);
    }
  }
}

const GRAIN = 16;

/** Small differences of light from one pixel to the next: without them, a box looks like plastic. */
export function createGrain(): CanvasTexture {
  const context = createContext(GRAIN, GRAIN);
  const random = seededRandom(11);
  for (let y = 0; y < GRAIN; y++) {
    for (let x = 0; x < GRAIN; x++) {
      const light = Math.round(255 * (1 - Math.floor(random() * 4) * 0.055));
      context.fillStyle = `rgb(${light} ${light} ${light})`;
      context.fillRect(x, y, 1, 1);
    }
  }
  const texture = pixelTexture(context.canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  return texture;
}

/** One grain for one pixel of the skin. */
function grainyBox([width, height, depth]: PropBox['size']): BoxGeometry {
  const box = new BoxGeometry(width, height, depth);
  const sizes = [
    [depth, height],
    [depth, height],
    [width, depth],
    [width, depth],
    [width, height],
    [width, height],
  ] as const;
  dress(
    box,
    sizes.map(([faceWidth, faceHeight], face) => [
      face * 3,
      face * 5,
      faceWidth,
      faceHeight,
    ]),
    GRAIN,
    GRAIN,
  );
  return box;
}
