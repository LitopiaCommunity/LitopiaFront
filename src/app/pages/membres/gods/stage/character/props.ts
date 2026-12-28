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
import { PropKind, PropPlace } from '../../animation/god-animation';
import { seededRandom } from '../../animation/particles';
import { pixelTexture } from '../pixel-texture';
import { createContext } from './skin-canvas';
import { dress } from './skin-box';

/** A box of a prop, that stands on the ground of the prop: lengths in pixels of a skin. */
interface PropBox {
  /** The middle of its bottom. */
  at: readonly [x: number, y: number, z: number];
  size: readonly [width: number, height: number, depth: number];
  /** Several colours: the shade of the prop goes from one to the next. */
  colors: readonly [number, ...number[]];
  /** It gives light: the shadows do not touch it. */
  isLit?: boolean;
}

const WOOD = 0x8a5a2f;
const DARK_WOOD = 0x5c3a1e;
const GOLD = 0xffc83d;
const STONE = 0x8b8b8f;
const DARK_STONE = 0x6e6e73;

const MACHINE: PropBox[] = [
  { at: [0, 0, 0], size: [10, 14, 8], colors: [0x4b5563, 0xe2452c] },
  { at: [0, 0, 0], size: [11, 1, 9], colors: [0x2b313b] },
  { at: [0, 13.5, 0], size: [11, 1, 9], colors: [0x2b313b, 0x8f2418] },
  ...[2, 5.5, 9].flatMap((y): PropBox[] => [
    { at: [0, y, 3.8], size: [8, 2.5, 1], colors: [0x20252d] },
    {
      at: [-2.5, y + 0.75, 4.2],
      size: [1, 1, 1],
      colors: [0x5dff6e, 0xffe14d],
      isLit: true,
    },
    {
      at: [-0.5, y + 0.75, 4.2],
      size: [1, 1, 1],
      colors: [0x5dff6e, 0xff3b2f],
      isLit: true,
    },
    {
      at: [2.5, y + 0.75, 4.2],
      size: [1, 1, 1],
      colors: [0x4fc3ff, 0xff3b2f],
      isLit: true,
    },
  ]),
];

function lamp(frame: number, light: number, glow: number): PropBox[] {
  return [
    { at: [0, 0.4, 0], size: [5.2, 5.2, 5.2], colors: [light], isLit: true },
    { at: [0, 0, 0], size: [6, 1, 6], colors: [frame] },
    { at: [0, 5, 0], size: [6, 1, 6], colors: [frame] },
    { at: [0, 1.6, 0], size: [2.4, 2.8, 5.6], colors: [glow], isLit: true },
    { at: [0, 1.6, 0], size: [5.6, 2.8, 2.4], colors: [glow], isLit: true },
  ];
}

const FROG_SKIN = 0x6cbf3f;
const FROG: PropBox[] = [
  { at: [0, 0.5, 0], size: [8, 4, 7], colors: [FROG_SKIN] },
  { at: [0, 0.8, 0.3], size: [6.4, 2, 7], colors: [0xe9e2a2] },
  { at: [0, 2.8, 3.3], size: [5, 0.5, 0.6], colors: [0x2f5a1d] },
  ...[-2.6, 2.6].flatMap((x): PropBox[] => [
    { at: [x, 4, 1.5], size: [2.6, 2.2, 2.6], colors: [FROG_SKIN] },
    { at: [x, 4.5, 2.7], size: [1.3, 1.3, 0.5], colors: [0x1b1b1b] },
    { at: [x * 1.5, 0, 2], size: [2.4, 1, 4], colors: [0x4f9a2c] },
    { at: [x * 1.6, 0, -2], size: [2.4, 2.4, 3.4], colors: [0x4f9a2c] },
  ]),
];

const TILES = [0xff4f8b, 0x35d0ff, 0xffd23f, 0x8b5cff, 0x5ee06a] as const;

function danceFloor(): PropBox[] {
  const tiles: PropBox[] = [];
  for (let column = -2; column <= 2; column++) {
    for (let row = -1; row <= 1; row++) {
      const first = (column + 2 + (row + 1) * 2) % TILES.length;
      const [color, ...others] = [
        ...TILES.slice(first),
        ...TILES.slice(0, first),
      ];
      tiles.push({
        at: [column * 6, -0.4, row * 5 - 2],
        size: [5.6, 0.8, 4.7],
        colors: [color, ...others],
        isLit: true,
      });
    }
  }
  return tiles;
}

const PROPS: Record<PropKind, readonly PropBox[]> = {
  machine: MACHINE,
  ice: [
    { at: [0, 0, 0], size: [7, 6, 7], colors: [0x8fd4fb] },
    { at: [-1, 1, 0.3], size: [2, 4, 7], colors: [0xd9f4ff], isLit: true },
    { at: [0.3, 3.4, 0], size: [7, 1.4, 5], colors: [0xc2ebff] },
  ],
  // Held by its handle, that comes out of the fist
  mallet: [
    { at: [0, -1, 5], size: [2, 2, 14], colors: [WOOD] },
    { at: [0, -5, 13], size: [6, 10, 6], colors: [DARK_WOOD] },
    { at: [0, -4, 13], size: [6.6, 1.4, 6.6], colors: [GOLD] },
    { at: [0, 2.6, 13], size: [6.6, 1.4, 6.6], colors: [GOLD] },
  ],
  'sounding-block': [
    { at: [0, 0, 0], size: [12, 2, 9], colors: [DARK_WOOD] },
    { at: [0, 2, 0], size: [9, 2.5, 7], colors: [WOOD] },
    { at: [0, 1.6, 0], size: [9.6, 0.8, 7.6], colors: [GOLD] },
  ],
  frog: FROG,
  'ochre-lamp': lamp(0xb9843c, 0xffd98a, 0xfff3cf),
  'green-lamp': lamp(0x5a9a58, 0xb5f5a4, 0xe9ffe0),
  'violet-lamp': lamp(0x9a63a8, 0xf0b5f2, 0xffe6ff),
  'crystal-ball': [
    {
      at: [0, 1, 0],
      size: [8, 6, 6],
      colors: [0x6b2fb3, 0xe08cff],
      isLit: true,
    },
    {
      at: [0, 1, 0],
      size: [6, 6, 8],
      colors: [0x7a3cc7, 0xeda6ff],
      isLit: true,
    },
    {
      at: [0, 0, 0],
      size: [6, 8, 6],
      colors: [0x8d4fe0, 0xffd9ff],
      isLit: true,
    },
    {
      at: [-1.6, 4.6, 3.3],
      size: [1.6, 1.6, 1],
      colors: [0xf3dcff],
      isLit: true,
    },
    { at: [0, -1.6, 0], size: [5, 1.6, 5], colors: [GOLD] },
  ],
  'wide-stone': [{ at: [0, 0, 0], size: [20, 4, 17], colors: [DARK_STONE] }],
  stone: [{ at: [0, 0, 0], size: [16, 4, 14], colors: [STONE] }],
  snow: [
    { at: [0, 0, 0], size: [13, 3, 11], colors: [0xf4fbff] },
    { at: [0, 0, 0], size: [13.4, 1, 11.4], colors: [0xc9dbe8] },
  ],
  'dance-floor': danceFloor(),
  key: [
    { at: [-3, 0, 0], size: [5, 1.2, 1.4], colors: [GOLD] },
    { at: [-3, 0, -3], size: [5, 1.2, 1.4], colors: [GOLD] },
    { at: [-4.8, 0, -1.5], size: [1.4, 1.2, 4], colors: [GOLD] },
    { at: [-1.2, 0, -1.5], size: [1.4, 1.2, 4], colors: [GOLD] },
    { at: [2.5, 0, -1.5], size: [7, 1.2, 1.4], colors: [GOLD] },
    { at: [5.2, 0, -0.2], size: [1.4, 1.2, 2], colors: [GOLD] },
    { at: [3, 0, -0.2], size: [1.4, 1.2, 1.6], colors: [GOLD] },
  ],
};

type PropMaterial = MeshBasicMaterial | MeshLambertMaterial;

/** What a character uses, built the first time that it appears. */
export class Prop {
  readonly root = new Group();
  private readonly shaded: { material: PropMaterial; colors: Color[] }[] = [];

  constructor(kind: PropKind, grain: CanvasTexture) {
    this.root.rotation.order = 'YXZ';
    for (const { at, size, colors, isLit } of PROPS[kind]) {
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
      size = 1,
      shade = 0,
    } = place ?? {};
    this.root.visible = !!place && size > 0.01;
    if (!this.root.visible) {
      return;
    }
    this.root.position.set(x, y, z);
    this.root.rotation.set(roll, turn, 0);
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
