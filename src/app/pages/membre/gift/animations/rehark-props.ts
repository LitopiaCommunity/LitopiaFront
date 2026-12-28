import type { ParticleKind } from '../../../../characters/animation/particles';
import type { PropModel } from '../../../../characters/animation/prop-model';

/** The colours of his own skin. */
const HOOD = 0x1c1c1e;
const HAIR = 0x2b2b2e;
const RED = 0xba2a2a;
const EYES = 0xe83333;
const FACE = 0xf5dac9;
const SHADED_FACE = 0xa8968a;

const BRICK = 0x85858a;
const DARK_BRICK = 0x66666b;
const MOSS = 0x6f8a45;

/** His head on a wall of mossy stone, as in the room of the party. Its middle is the middle of the stone. */
export const TROPHY: PropModel = [
  { at: [0, -6.5, -4.6], size: [13, 13, 1.6], colors: [DARK_BRICK] },
  { at: [-3.2, 0.3, -4.2], size: [6, 5.7, 1.6], colors: [BRICK] },
  { at: [3.4, 0.3, -4.2], size: [5.6, 5.7, 1.6], colors: [BRICK] },
  { at: [-4.6, -6, -4.2], size: [3.2, 5.7, 1.6], colors: [BRICK] },
  { at: [1.7, -6, -4.2], size: [8.6, 5.7, 1.6], colors: [BRICK] },
  { at: [-5.2, 4.6, -4], size: [2.8, 2, 1.8], colors: [MOSS] },
  { at: [5.2, -6.6, -4], size: [2.8, 3, 1.8], colors: [MOSS] },
  { at: [0, -4.4, 0], size: [8.8, 9, 7.6], colors: [HOOD] },
  // The red edge of his hood
  { at: [0, 4, 3.5], size: [9, 0.9, 1.2], colors: [RED] },
  { at: [0, 4.5, 1.6], size: [2.2, 0.5, 2.6], colors: [RED] },
  { at: [-4.2, -3, 3.6], size: [0.8, 7, 1.1], colors: [RED] },
  { at: [4.2, -3, 3.6], size: [0.8, 7, 1.1], colors: [RED] },
  // His face under his hair
  { at: [0, -4.1, 3.4], size: [7.6, 2.2, 1], colors: [FACE] },
  { at: [0, -1.9, 3.4], size: [7.6, 2, 1], colors: [SHADED_FACE] },
  { at: [-1.6, -1.9, 3.7], size: [1.2, 2, 0.8], colors: [EYES], isLit: true },
  { at: [1.6, -1.9, 3.7], size: [1.2, 2, 0.8], colors: [EYES], isLit: true },
  { at: [0, 0.1, 3.6], size: [7.6, 3.9, 1], colors: [HAIR] },
  { at: [-3.2, -1.7, 3.6], size: [1.1, 2, 1], colors: [HAIR] },
  { at: [0, -1.1, 3.6], size: [1.1, 1.4, 1], colors: [HAIR] },
  { at: [3.2, -2.3, 3.6], size: [1.1, 2.6, 1], colors: [HAIR] },
];

/** Its middle is the origin: it rolls. */
export const EGG: PropModel = [
  { at: [0, -2.1, 0], size: [3.2, 4.4, 3.2], colors: [0xffe0a3] },
  { at: [0, -1.7, 0], size: [4.1, 2.9, 4.1], colors: [0xf8c878] },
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

/** Written in the air: always at the same place, to be read. */
const SHOUT = {
  colors: [0xff4a3d],
  size: [9, 9],
  life: [0.55, 0.55],
  speed: [9, 9],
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
