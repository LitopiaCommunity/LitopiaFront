import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

/** A sickly green, for all that comes out of the statue. */
const GAS = 0xa6d83a;
const DARK_GAS = 0x55751c;
const OUTLINE = 0x141a0c;

/** One brick of a letter, in pixels of a skin. */
const BRICK = { width: 1.9, height: 2.3 };
const DEPTH = 2.2;
const BORDER = 0.6;
const ROWS = 5;

/** Drawn for this story, from top to bottom. */
const DRAWINGS = {
  B: ['## ', '# #', '## ', '# #', '## '],
  U: ['# #', '# #', '# #', '# #', '###'],
  R: ['## ', '# #', '## ', '# #', '# #'],
  P: ['###', '# #', '###', '#  ', '#  '],
} as const;

/** From one letter to the next. */
export const LETTER_STEP = 3.1 * BRICK.width;

/** « BURP », each letter around its own middle: they do not come out of the mouth together. */
export const BURP_LETTERS: readonly PropModel[] = (
  ['B', 'U', 'R', 'P'] as const
).map((name) =>
  DRAWINGS[name].flatMap((row, rank) =>
    [...row].flatMap((sign, column) =>
      sign === '#'
        ? brick(
            (column - 1) * BRICK.width,
            (ROWS / 2 - 1 - rank) * BRICK.height,
          )
        : [],
    ),
  ),
);

/** Its front gives light; the border makes it readable in front of a pale sky as well. */
function brick(x: number, y: number): PropBox[] {
  const { width, height } = BRICK;
  return [
    {
      at: [x, y - BORDER, -DEPTH / 2],
      size: [width + 2 * BORDER, height + 2 * BORDER, 1],
      colors: [OUTLINE],
    },
    { at: [x, y, 0], size: [width, height, DEPTH], colors: [DARK_GAS] },
    {
      at: [x, y, DEPTH / 2],
      size: [width, height, 0.4],
      colors: [GAS],
      isLit: true,
    },
  ];
}

const RING_PIECES = 16;

/** The wave of the burp, one unit of radius: it grows around the mouth, broken as a sound that shakes, and thin enough to see its face. */
export const BURP_WAVE: PropModel = Array.from(
  { length: RING_PIECES },
  (_, rank): PropBox => {
    const angle = (rank / RING_PIECES) * 2 * Math.PI;
    const side = rank % 2 === 0 ? 1 : 0.7;
    return {
      at: [10 * Math.cos(angle), 10 * Math.sin(angle) - side / 2, 0],
      size: [side, side, 0.8],
      colors: [GAS],
      isLit: true,
    };
  },
);

/** From its sides to its navel: each layer is a little smaller and stands out a little more, so that it is round. */
const BELLY_LAYERS = [
  [28, 9, 11],
  [26.5, 12, 14.5],
  [25, 13.6, 17],
  [23, 12.8, 19],
  [20.2, 11.2, 20.8],
  [16.4, 9, 22.2],
  [11.4, 6.2, 23.2],
] as const;

/** What swells in front of its belly and on its sides, around its middle: the same stone as the rest. */
export function bellyOf(
  [sides, front, top]: readonly [number, number, number],
  backlight: number,
): PropModel {
  return [
    ...BELLY_LAYERS.map((size, rank): PropBox => ({
      at: [0, -size[1] / 2, 0],
      size,
      colors: [rank < 3 ? sides : rank < BELLY_LAYERS.length - 1 ? front : top],
    })),
    {
      at: [0, -5, -6],
      size: [29.4, 10, 0.6],
      colors: [backlight],
      isLit: true,
    },
  ];
}

/** One puff of the cloud, around its middle: round, pale on top, and duller than the letters it goes under. */
export const PUFFS: readonly PropModel[] = [
  [0x7d9c39, 0xa3bf5c],
  [0x8cab43, 0xb5cd70],
  [0x6c8931, 0x93ae4e],
].map(([dark, pale]): PropModel => [
  { at: [0, -1.6, 0], size: [8.6, 3.2, 4], colors: [dark] },
  { at: [0, -3, 0], size: [7, 6, 5], colors: [dark] },
  { at: [0, -4.2, 0], size: [3.8, 8.4, 4], colors: [dark] },
  { at: [-0.9, 0.2, 0.6], size: [3.6, 2.4, 5], colors: [pale] },
]);

/** Alone: the hiccup only lets one bubble out. */
export const BUBBLE: ParticleKind = {
  shapes: ['swirl'],
  colors: [GAS, 0x7fae2a, 0xc3e66b],
  size: [7, 8],
  life: [0.4, 0.45],
  speed: [18, 22],
  spread: 0.4,
  gravity: -14,
  wander: 2,
};

/** The dark mist at the feet of a statue that one should not turn his back to. */
export const GLOOM: ParticleKind = {
  shapes: ['smoke'],
  colors: [0x3b3150, 0x2a2438, 0x51416b],
  size: [6, 10],
  life: [0.7, 1.1],
  speed: [2, 9],
  spread: 1.4,
  gravity: -3,
  wander: 2,
};
