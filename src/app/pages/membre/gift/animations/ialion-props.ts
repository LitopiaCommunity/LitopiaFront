import type { ParticleKind } from '../../../../characters/animation/particles';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { moved } from '../../../../characters/animation/toolbox/models';

/** The side of a block of the statue. */
const BLOCK = 7;
/** Greys close to each other: the statue must be one, not a chessboard. */
const STONES = [0x8d8d92, 0x96969b, 0x87878c, 0x929297, 0x9b9b9f] as const;
const DARK_STONES = [0x66666c, 0x6e6e74, 0x606066] as const;
const ARM_STONE = STONES[4];
/** The hand is lighter than the rest: it must be seen on his clothes. */
const LIGHT_STONE = 0xb9b9bd;
const VISOR = 0xd3202b;

/** Block after block, never twice the same grey side by side. */
function wall(
  {
    columns = 1,
    rows = 1,
    depth,
  }: { columns?: number; rows?: number; depth: number },
  stones: readonly number[],
): PropModel {
  return Array.from({ length: columns * rows }, (_, rank): PropBox => {
    const column = rank % columns;
    const row = Math.floor(rank / columns);
    return {
      at: [(column - (columns - 1) / 2) * BLOCK, row * BLOCK, 0],
      size: [BLOCK, BLOCK, depth],
      colors: [stones[(column * 2 + row * 3) % stones.length]],
    };
  });
}

/**
 * The one of the picture that Abeegillr took: all in stone, a red visor on one side of the face, the bag on the
 * other side. It stands on its feet, and looks at the visitor.
 */
export const STATUE: PropModel = [
  ...moved(wall({ depth: 9 }, STONES), [-BLOCK, 0, 0]),
  ...moved(wall({ depth: 9 }, STONES), [BLOCK, 0, 0]),
  ...moved(wall({ columns: 3, rows: 5, depth: 11 }, STONES), [0, BLOCK, 0]),
  ...moved(wall({ rows: 3, depth: 8 }, DARK_STONES), [2 * BLOCK, 12, -1]),
  { at: [-3.7, 30, 5.4], size: [14.6, 7.6, 2.6], colors: [VISOR] },
  { at: [-7.4, 34.8, 6.6], size: [4.6, 1.6, 0.6], colors: [0xff9a94] },
];

/**
 * From its shoulder, behind his neck, then a big hand on the shoulder that is the farthest from the statue: over there, no stone
 * hides it. It stands on that shoulder.
 */
export const FRIENDLY_ARM: PropModel = [
  { at: [23, -4, -9], size: [8, 9, 9], colors: [ARM_STONE] },
  { at: [9.5, -1.4, -5.6], size: [25, 5, 4], colors: [ARM_STONE] },
  { at: [0, 0, -0.6], size: [6, 3.6, 10], colors: [ARM_STONE] },
  { at: [0, -2, 4.2], size: [6.2, 5.6, 3], colors: [LIGHT_STONE] },
  // Three fingers, a little apart
  { at: [-2.3, -4.6, 4.2], size: [1.7, 2.8, 2.7], colors: [LIGHT_STONE] },
  { at: [0, -5.2, 4.2], size: [1.7, 3.4, 2.7], colors: [LIGHT_STONE] },
  { at: [2.3, -4.6, 4.2], size: [1.7, 2.8, 2.7], colors: [LIGHT_STONE] },
];

/** What comes to everybody's mind. */
export const QUESTION_MARKS: ParticleKind = {
  shapes: [
    [
      '..3333..',
      '.344443.',
      '.33..43.',
      '....443.',
      '...443..',
      '...33...',
      '........',
      '...33...',
    ],
  ],
  colors: [0xffd34d, 0xfff2b0],
  size: [8, 10],
  life: [0.8, 1.1],
  speed: [14, 22],
  spread: 0.7,
  gravity: -2,
  wander: 1.5,
};
