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

/** The wave of the burp, one unit of radius: it grows around the mouth, broken as a sound that shakes. */
export const BURP_WAVE: PropModel = Array.from(
  { length: RING_PIECES },
  (_, rank): PropBox => {
    const angle = (rank / RING_PIECES) * 2 * Math.PI;
    const side = rank % 2 === 0 ? 1.5 : 1;
    return {
      at: [10 * Math.cos(angle), 10 * Math.sin(angle) - side / 2, 0],
      size: [side, side, 0.8],
      colors: [GAS],
      isLit: true,
    };
  },
);

/** What swells in front of its belly and on its sides, around its middle: the closer, the paler. */
export function bellyOf(
  [sides, front, top]: readonly [number, number, number],
  backlight: number,
): PropModel {
  return [
    { at: [0, -5.5, 0], size: [25.6, 11, 17], colors: [sides] },
    { at: [0, -7, 0], size: [21.5, 14, 21], colors: [front] },
    { at: [0, -4.5, 0], size: [15, 9, 24], colors: [top] },
    {
      at: [0, -5.8, -8.6],
      size: [27, 12, 0.6],
      colors: [backlight],
      isLit: true,
    },
  ];
}

/** It smells as far as his neighbours. */
export const STENCH: ParticleKind = {
  shapes: ['smoke'],
  colors: [GAS, 0x7fae2a, 0xc3e66b],
  size: [5, 9],
  life: [0.5, 0.85],
  speed: [8, 22],
  spread: 1.5,
  gravity: -14,
  wander: 2,
};

/** Alone: the hiccup only lets one bubble out. */
export const BUBBLE: ParticleKind = {
  ...STENCH,
  shapes: ['swirl'],
  size: [7, 8],
  life: [0.4, 0.45],
  speed: [18, 22],
  spread: 0.4,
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
