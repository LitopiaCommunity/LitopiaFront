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

const PIG_VIOLET = 0xa25bd6;
const PIG_DARK = 0x7b3fae;
const PIG_LIGHT = 0xd9a2f5;
/** The large violet pig that stands next to the cart; its eyes see the future. */
const ORACLE_PIG: PropBox[] = [
  ...[-2, 2].flatMap((x): PropBox[] => [
    { at: [x, 0, 2], size: [2.6, 3, 2.6], colors: [PIG_DARK] },
    { at: [x, 0, -3.5], size: [2.6, 3, 2.6], colors: [PIG_DARK] },
    { at: [x * 1.1, 8.6, 4.6], size: [2.2, 2, 1.2], colors: [PIG_DARK] },
    {
      at: [x, 6.4, 6.2],
      size: [1.6, 1.8, 0.8],
      colors: [0xfff2a8],
      isLit: true,
    },
  ]),
  { at: [0, 2.6, -1], size: [7, 5.6, 9], colors: [PIG_VIOLET] },
  { at: [0, 3.2, 3.2], size: [6.6, 6, 6], colors: [PIG_VIOLET] },
  { at: [0, 4, 6.4], size: [3.4, 2.2, 1.4], colors: [PIG_LIGHT] },
];

const ROTTEN = 0x7fae5b;
const PIG_PINK = 0xe59a94;
const BONE = 0xe8dcc0;
const PIG_CLOTH = 0x6b4a2a;
/** Half pig, half zombie, with a golden sword: as high as the hips of a god. */
const DANCING_PIGMAN: PropBox[] = [
  { at: [-1.2, 0, 0], size: [2.2, 5, 2.4], colors: [ROTTEN] },
  { at: [1.2, 0, 0], size: [2.2, 5, 2.4], colors: [PIG_CLOTH] },
  { at: [0, 4.6, 0], size: [4.8, 1.8, 2.8], colors: [PIG_CLOTH] },
  { at: [0, 6, 0], size: [4.6, 4.6, 2.6], colors: [PIG_PINK] },
  { at: [1.3, 7, 0.2], size: [1.8, 2.4, 2.6], colors: [ROTTEN] },
  // Its arms wide open: it turns faster than anybody
  { at: [-4.6, 8.6, 0], size: [5, 1.9, 2], colors: [PIG_PINK] },
  { at: [4.6, 8.6, 0], size: [5, 1.9, 2], colors: [ROTTEN] },
  { at: [0, 10.6, 0], size: [5.6, 5, 5], colors: [PIG_PINK] },
  { at: [1.6, 12.4, 0.1], size: [2.6, 3.4, 5.2], colors: [ROTTEN] },
  { at: [2, 12, 0.3], size: [1.4, 1.4, 5.2], colors: [BONE] },
  { at: [-0.3, 11.2, 2.7], size: [2.6, 1.6, 1], colors: [0xf2b8b0] },
  { at: [-1.7, 13, 2.4], size: [1.1, 1.1, 0.6], colors: [0x1b1b1b] },
  { at: [-6.6, 8, 0], size: [1, 9, 1.8], colors: [GOLD], isLit: true },
  { at: [-6.6, 8, 0], size: [1.4, 1.2, 4], colors: [0xc98a1b] },
];

const TILES = [0xff4f8b, 0x35d0ff, 0xffd23f, 0x8b5cff, 0x5ee06a, 0xff8a3d];
/** The tiles that wait for the next beat. */
const UNLIT = 0.12;
const FLOOR_MIDDLE = -1.5;

function dimmed(color: number): number {
  return new Color(color).multiplyScalar(UNLIT).getHex();
}

/** One tile out of two gives light, and they change places on each beat. */
function danceFloor(): PropBox[] {
  const tiles: PropBox[] = [];
  for (let column = -2; column <= 2; column++) {
    for (let row = -1; row <= 1; row++) {
      const first = column + 2 + (row + 1) * 2;
      const [color, ...others] = TILES.map((_, beat) => {
        const shown = TILES[(first + beat) % TILES.length];
        return (column + row + beat) % 2 === 0 ? shown : dimmed(shown);
      });
      tiles.push({
        at: [column * 6, -0.2, row * 4.2 + FLOOR_MIDDLE],
        size: [5.2, 0.6, 3.5],
        colors: [color, ...others],
        isLit: true,
      });
    }
  }
  return [
    {
      at: [0, -1.4, FLOOR_MIDDLE],
      size: [31, 1.5, 13.4],
      colors: [0x1d1a2b],
    },
    ...tiles,
  ];
}

const NAVY = 0x22345c;
const PLANE_RED = 0xe5492f;
const PLANE_WHITE = 0xfaf6ea;
const PORTHOLE = 0x7fe3f2;
/** Worn around the waist, its nose in front: its ground is the height of his hips. */
const PLANE: PropBox[] = [
  { at: [0, -2, 0], size: [11, 6, 12], colors: [PLANE_RED] },
  { at: [0, 0, 0], size: [11.4, 1.4, 12.2], colors: [PLANE_WHITE] },
  { at: [0, -1.5, 7.5], size: [8.6, 5, 4], colors: [PLANE_WHITE] },
  { at: [0, -0.4, 10], size: [2.6, 2.6, 1.6], colors: [GOLD] },
  { at: [0, -1, -8], size: [6.6, 4.4, 5], colors: [PLANE_RED] },
  { at: [0, 0.6, -11], size: [14, 1.2, 3.6], colors: [GOLD] },
  { at: [0, 1.4, -11.2], size: [1.6, 6.6, 3.6], colors: [PLANE_RED] },
  { at: [0, 5.4, -11.4], size: [1.9, 2, 3.4], colors: [GOLD] },
  { at: [0, 1.6, 1], size: [32, 1.4, 6], colors: [GOLD] },
  ...[-13.4, 13.4].map((x): PropBox => ({
    at: [x, 1.5, 1],
    size: [3, 1.7, 6.3],
    colors: [PLANE_RED],
  })),
  ...[-5.6, 5.6].flatMap((x) =>
    [-4, 4.6].map((z): PropBox => ({
      at: [x, 1.7, z],
      size: [0.6, 1.7, 1.7],
      colors: [PORTHOLE],
      isLit: true,
    })),
  ),
];

const PROPS: Record<PropKind, readonly PropBox[]> = {
  machine: MACHINE,
  ice: [
    { at: [0, 0, 0], size: [7, 6, 7], colors: [0x8fd4fb] },
    { at: [-1, 1, 0.3], size: [2, 4, 7], colors: [0xd9f4ff], isLit: true },
    { at: [0.3, 3.4, 0], size: [7, 1.4, 5], colors: [0xc2ebff] },
  ],
  // Held by its handle, that comes out of the fist
  mallet: [
    { at: [0, -1, 3], size: [2, 2, 10], colors: [WOOD] },
    { at: [0, -5, 9], size: [6, 10, 6], colors: [DARK_WOOD] },
    { at: [0, -4, 9], size: [6.6, 1.4, 6.6], colors: [GOLD] },
    { at: [0, 2.6, 9], size: [6.6, 1.4, 6.6], colors: [GOLD] },
  ],
  'sounding-block': [
    { at: [0, 0, 0], size: [9, 2, 8], colors: [DARK_WOOD] },
    { at: [0, 2, 0], size: [7.5, 2.5, 6.5], colors: [WOOD] },
    { at: [0, 1.6, 0], size: [8, 0.8, 7], colors: [GOLD] },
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
  'oracle-pig': ORACLE_PIG,
  'wide-stone': [{ at: [0, 0, 0], size: [22, 4, 11], colors: [DARK_STONE] }],
  stone: [{ at: [0, 0, 0], size: [18, 4, 10], colors: [STONE] }],
  snow: [
    { at: [0, 0, 0], size: [14, 3, 9], colors: [0xf4fbff] },
    { at: [0, 0, 0], size: [14.4, 1, 9.4], colors: [0xc9dbe8] },
  ],
  'dance-floor': danceFloor(),
  'dancing-pigman': DANCING_PIGMAN,
  // Its ground is the top of the head: it goes down over the hat of the skin
  'captain-cap': [
    { at: [0, -1.4, 0], size: [9.8, 2.6, 9.8], colors: [NAVY] },
    { at: [0, -0.6, 0], size: [10.1, 0.8, 10.1], colors: [GOLD] },
    { at: [0, -1.6, 5.8], size: [8.4, 0.9, 3.4], colors: [0x14161c] },
    { at: [0, 1.2, 0], size: [12, 2.4, 12], colors: [PLANE_WHITE] },
    { at: [0, 0, 5.6], size: [2.8, 2.8, 1.2], colors: [GOLD], isLit: true },
  ],
  plane: PLANE,
  // Around its middle
  propeller: [
    { at: [0, -7, 0], size: [2, 14, 0.8], colors: [DARK_WOOD] },
    { at: [0, 5.4, 0], size: [2.1, 1.7, 0.9], colors: [GOLD] },
    { at: [0, -7.1, 0], size: [2.1, 1.7, 0.9], colors: [GOLD] },
  ],
  // Upright, its ring below
  key: [
    { at: [0, 0, 0], size: [6, 1.6, 1.6], colors: [GOLD] },
    { at: [0, 3.9, 0], size: [6, 1.6, 1.6], colors: [GOLD] },
    { at: [-2.2, 1.4, 0], size: [1.6, 2.6, 1.6], colors: [GOLD] },
    { at: [2.2, 1.4, 0], size: [1.6, 2.6, 1.6], colors: [GOLD] },
    { at: [0, 5.4, 0], size: [1.6, 6.6, 1.6], colors: [GOLD] },
    { at: [1.8, 10.4, 0], size: [2.4, 1.6, 1.6], colors: [GOLD] },
    { at: [1.6, 7.8, 0], size: [2, 1.6, 1.6], colors: [GOLD] },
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
