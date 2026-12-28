import type { ParticleKind } from '../../../../characters/animation/particles';
import type { PropModel } from '../../../../characters/animation/prop-model';

/** The colours of the skin of mathemathique. */
const HAIR = 0xffd21c;
const SHADED_HAIR = 0xe3ba00;
const SKIN = 0xe8a262;
const SHADED_SKIN = 0xd58c4a;
const EYES = 0x0000e0;
const EYE_WHITE = 0xf4f4f4;
const STRAP = 0x33291f;
const LENS = 0xedd094;

const BRICK = 0x85858a;
const DARK_BRICK = 0x66666b;
const MOSS = 0x6f8a45;

/** The head of mathemathique on a wall of mossy stone, as in the room of the party. Its middle is that of the stone. */
export const TROPHY: PropModel = [
  { at: [0, -6.5, -4.6], size: [13, 13, 1.6], colors: [DARK_BRICK] },
  { at: [-3.2, 0.3, -4.2], size: [6, 5.7, 1.6], colors: [BRICK] },
  { at: [3.4, 0.3, -4.2], size: [5.6, 5.7, 1.6], colors: [BRICK] },
  { at: [-4.6, -6, -4.2], size: [3.2, 5.7, 1.6], colors: [BRICK] },
  { at: [1.7, -6, -4.2], size: [8.6, 5.7, 1.6], colors: [BRICK] },
  { at: [-5.2, 4.6, -4], size: [2.8, 2, 1.8], colors: [MOSS] },
  { at: [5.2, -6.6, -4], size: [2.8, 3, 1.8], colors: [MOSS] },
  // Blond hair, short on the neck
  { at: [0, -2.2, 0], size: [8.8, 6.7, 7.6], colors: [HAIR] },
  { at: [0, -4.4, -1.9], size: [8.8, 2.2, 3.8], colors: [SHADED_HAIR] },
  // His face
  { at: [0, -4.4, 1.9], size: [8.8, 2.2, 3.8], colors: [SHADED_SKIN] },
  { at: [0, -3.3, 3.4], size: [6.6, 4, 1], colors: [SKIN] },
  { at: [-2.75, -2.2, 3.6], size: [1.1, 2.2, 0.8], colors: [EYE_WHITE] },
  { at: [-1.65, -2.2, 3.6], size: [1.1, 2.2, 0.8], colors: [EYES] },
  { at: [1.65, -2.2, 3.6], size: [1.1, 2.2, 0.8], colors: [EYES] },
  { at: [2.75, -2.2, 3.6], size: [1.1, 2.2, 0.8], colors: [EYE_WHITE] },
  // His flying goggles, up on his forehead
  { at: [0, 1.1, 0], size: [9.3, 1.6, 8.2], colors: [STRAP] },
  { at: [-2.2, 0.3, 4], size: [4, 3.3, 1.3], colors: [STRAP] },
  { at: [2.2, 0.3, 4], size: [4, 3.3, 1.3], colors: [STRAP] },
  { at: [-2.2, 0.9, 4.5], size: [2.4, 2.1, 0.8], colors: [LENS] },
  { at: [2.2, 0.9, 4.5], size: [2.4, 2.1, 0.8], colors: [LENS] },
];

/** Wide at the bottom, narrow at the top. Its middle is the origin: it rolls. */
export const EGG: PropModel = [
  { at: [0, -3.5, 0], size: [3.2, 1.2, 3.2], colors: [0xf3cf97] },
  { at: [0, -2.7, 0], size: [4.8, 3.1, 4.8], colors: [0xffdfa8] },
  { at: [0, 0.3, 0], size: [3.7, 1.9, 3.7], colors: [0xffe9c2] },
  { at: [0, 2.1, 0], size: [2.2, 1.3, 2.2], colors: [0xfff3da] },
];

const FEATHER_SHAPES: ParticleKind['shapes'] = [
  [
    '......44',
    '....4443',
    '...4434.',
    '..4434..',
    '.44343..',
    '.4344...',
    '.24.....',
    '2.......',
  ],
  [
    '........',
    '........',
    '.4444...',
    '44333443',
    '.4444332',
    '...444..',
    '........',
    '........',
  ],
];
const FEATHER_COLORS = [0xffffff, 0xfff1d6, 0xf1e6d2];

/** They fly away, then swing down. */
export const FEATHERS: ParticleKind = {
  shapes: FEATHER_SHAPES,
  colors: FEATHER_COLORS,
  size: [4, 6.5],
  life: [0.7, 1.2],
  speed: [18, 40],
  spread: 1.5,
  gravity: 48,
  wander: 3,
};

/** At rest: there is always one left from the party. */
export const DRIFTING_FEATHERS: ParticleKind = {
  ...FEATHERS,
  size: [4, 5.5],
  life: [2, 2.8],
  speed: [-15, -10],
  spread: 0.2,
  gravity: 0,
  wander: 4,
};

/** Red as his hood, orange as a beak. */
export const PARTY: ParticleKind = {
  shapes: ['pebble', 'shard', 'spark'],
  colors: [0xe83333, 0xff9a2e, 0xffcf4a],
  size: [3, 5],
  life: [0.6, 1.1],
  speed: [40, 78],
  spread: 1.2,
  gravity: 95,
  wander: 2,
};

/** Written in the air: always at the same place, and long enough to be read before it shrinks. */
const SHOUT = {
  colors: [0xff4a3d],
  size: [9, 9],
  life: [1.05, 1.05],
  speed: [5, 5],
  spread: 0,
  gravity: 0,
} satisfies Partial<ParticleKind>;

export const PO: ParticleKind = {
  ...SHOUT,
  shapes: [
    [
      '........',
      '444.4444',
      '4.4.4..4',
      '4.4.4..4',
      '444.4..4',
      '4...4..4',
      '4...4444',
      '........',
    ],
  ],
};
export const YO: ParticleKind = {
  ...SHOUT,
  shapes: [
    [
      '........',
      '4.4.4444',
      '4.4.4..4',
      '444.4..4',
      '.4..4..4',
      '.4..4..4',
      '.4..4444',
      '........',
    ],
  ],
};
