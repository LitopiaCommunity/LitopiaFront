import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import { COLORS } from '../../../../characters/animation/toolbox/models';

/** The greens of his own scales: the prophet and he are of the same family. */
export const SCALES = [0x5eb14f, 0x54a047, 0x4b8e3f] as const;
const [LIGHT, GREEN, DARK] = SCALES;
const BELLY = 0xd9d08a;
const BONE = 0xfaf6ea;
const CLAW = 0x2c2a30;
const RED_EYE = 0xdb253c;
const TONGUE = 0xe0697c;
const STONE = 0x3b3945;
const YELLOW = 0xf2c230;
const PINK = 0xb07ab8;
const TURQUOISE = 0x2ea39a;
const PARCHMENT = 0xc6a46c;

/** The same boxes on both sides. */
function pair({ at: [x, y, z], ...box }: PropBox): PropBox[] {
  return [
    { ...box, at: [x, y, z] },
    { ...box, at: [-x, y, z] },
  ];
}

// --- The prophet looks towards +z. His head turns around the top of his neck, which is its origin.

export const HEAD: PropModel = [
  { at: [0, 0, 1], size: [8, 8, 9], colors: [GREEN] },
  { at: [0, 1.6, 9.5], size: [6.4, 4.4, 9], colors: [LIGHT] },
  { at: [0, 5.8, 8], size: [4, 1.2, 6], colors: [GREEN] },
  { at: [0, 7.8, -0.5], size: [2, 1.8, 5], colors: [DARK] },
  { at: [0, 3, -4.2], size: [2, 4.6, 2.4], colors: [DARK] },
  ...pair({ at: [3.5, 6.2, 3], size: [1.8, 1.8, 5], colors: [DARK] }),
  ...pair({ at: [4, 3, 3], size: [0.8, 3.4, 3.4], colors: [BONE] }),
  ...pair({
    at: [4.3, 3.2, 3.5],
    size: [0.8, 2.6, 2],
    colors: [RED_EYE],
    isLit: true,
  }),
  ...pair({ at: [1.6, 4.6, 13.8], size: [1, 1, 0.8], colors: [CLAW] }),
  ...[6.6, 9, 11.4].flatMap((z) =>
    pair({ at: [2.7, 0.2, z], size: [0.9, 1.6, 1.2], colors: [BONE] }),
  ),
  ...pair({ at: [1.4, 0.1, 13.4], size: [1.1, 1.7, 0.9], colors: [BONE] }),
];

/** Where the jaw hangs, from the origin of the head. */
export const JAW_HINGE = { up: 1.5, front: 3 };
export const JAW: PropModel = [
  { at: [0, -2.7, 4.6], size: [5.6, 2.2, 10], colors: [GREEN] },
  { at: [0, -0.6, 4.4], size: [3.6, 0.6, 8.4], colors: [TONGUE] },
  ...[5.4, 8].flatMap((z) =>
    pair({ at: [2.3, -0.6, z], size: [0.8, 1.2, 1], colors: [BONE] }),
  ),
];

const HALO_SIDES = 8;
const HALO_RADIUS = 5.4;
export const HALO: PropModel = Array.from(
  { length: HALO_SIDES },
  (_, side): PropBox => {
    const angle = (side / HALO_SIDES) * 2 * Math.PI;
    return {
      at: [Math.sin(angle) * HALO_RADIUS, 0, Math.cos(angle) * HALO_RADIUS],
      size: [3.4, 1.3, 3.4],
      colors: [side % 2 === 0 ? 0xffcf4a : 0xffe487],
      isLit: true,
    };
  },
);

/** One of the vertebrae of the neck, narrower and narrower towards the head. */
export function neckPart(rank: number): PropModel {
  const width = 8.6 - rank * 0.5;
  return [
    {
      at: [0, 0, 0],
      size: [width, 6.8, width],
      colors: [rank % 2 === 0 ? GREEN : LIGHT],
    },
    {
      at: [0, 0.4, 0.5],
      size: [width - 2.4, 5.6, width],
      colors: [BELLY],
    },
    { at: [0, 1.6, -width / 2 - 0.6], size: [1.8, 3, 2], colors: [DARK] },
  ];
}

/** His two small hands, that hold on to the edge of the tower. */
export const PAWS: PropModel = pair({
  at: [3.6, -1, 0],
  size: [2.8, 2.6, 4],
  colors: [LIGHT],
}).concat(
  [2.6, 3.6, 4.6].flatMap((x) =>
    pair({ at: [x, -2, 2], size: [0.7, 2.6, 0.9], colors: [CLAW] }),
  ),
);

export const TOWER_HEIGHT = 17;
const TOWER_WIDTH = 15;
const WALL = 1.6;
const EDGE_HEIGHT = 2;

/** All around the tower, yellow and black in turn: a little wider than its walls. */
function warningStripes(up: number): PropBox[] {
  const depth = WALL + 1.4;
  const aside = (TOWER_WIDTH + 1.4 - depth) / 2;
  const stripes = (count: number, length: number) =>
    Array.from({ length: count }, (_, rank) => ({
      along: ((rank + 0.5) / count - 0.5) * length,
      width: length / count,
      colors: [rank % 2 === 0 ? YELLOW : STONE] as const,
    }));
  return [-aside, aside].flatMap((side): PropBox[] => [
    ...stripes(7, 2 * aside + depth).map(({ along, width, colors }) => ({
      at: [along, up, side] as const,
      size: [width, EDGE_HEIGHT, depth] as const,
      colors,
    })),
    ...stripes(5, 2 * aside - depth).map(({ along, width, colors }) => ({
      at: [side, up, along] as const,
      size: [depth, EDGE_HEIGHT, width] as const,
      colors,
    })),
  ]);
}

/** One box for all the neighbours of the same colour, in front of `z`; the middle of the drawing is at 0. */
function drawn(
  lines: readonly string[],
  inks: Readonly<Record<string, number>>,
  { bottom, z }: { bottom: number; z: number },
): PropBox[] {
  return lines.flatMap((line, row) =>
    [...line.matchAll(/([a-z])\1*/g)].map(
      ({ 0: run, 1: ink, index }): PropBox => ({
        at: [
          index + run.length / 2 - line.length / 2,
          bottom + lines.length - row - 1,
          z,
        ],
        size: [run.length, 1, 0.6],
        colors: [inks[ink]],
      }),
    ),
  );
}

/** On the panel of the tower: the bust of a raptor, on its foot. It looks towards the pope. */
const BUST = [
  '..ddddd..',
  '.ddwddddd',
  '.dddddddd',
  '.dddd....',
  '.ddddddd.',
  '.........',
  '...ddd...',
  '..ddddd..',
  '.ddddddd.',
];
const PANEL_UP = 3;

/** Hollow, as the towers of the gate of Raptor-Topia: black, with their pink panel. The prophet comes out of its top. */
export const TOWER: PropModel = [
  ...[1, -1].flatMap((side): PropBox[] => {
    const aside = side * (TOWER_WIDTH / 2 - WALL / 2);
    const size = TOWER_HEIGHT - EDGE_HEIGHT;
    return [
      { at: [0, 0, aside], size: [TOWER_WIDTH, size, WALL], colors: [STONE] },
      {
        at: [aside, 0, 0],
        size: [WALL, size, TOWER_WIDTH - 2 * WALL],
        colors: [STONE],
      },
    ];
  }),
  ...warningStripes(0),
  ...warningStripes(TOWER_HEIGHT - EDGE_HEIGHT),
  {
    at: [0, PANEL_UP, TOWER_WIDTH / 2],
    size: [11, 11, 0.6],
    colors: [PINK],
    isLit: true,
  },
  ...drawn(
    BUST,
    { d: CLAW, w: PINK },
    { bottom: PANEL_UP + 1, z: TOWER_WIDTH / 2 + 0.3 },
  ),
];

// --- The card of the prophet: a profile of our own

const CARD_DRAWING = [
  '....gggg...',
  '...........',
  '...ddddddd.',
  '..ddwwddddd',
  '..ddwdddddd',
  '..ddddw.w.w',
  '..ddddddd..',
  '.ddd.......',
  '.dddd......',
  'dddddddd...',
  'ddddd.dd...',
];
const INKS: Readonly<Record<string, number>> = {
  d: CLAW,
  w: BONE,
  g: COLORS.gold,
};
const CARD_SIDE = CARD_DRAWING.length;

/** Its middle is its origin, and it faces the visitor. */
export const CARD: PropModel = [
  {
    at: [0, -(CARD_SIDE + 2) / 2, -0.3],
    size: [CARD_SIDE + 2, CARD_SIDE + 2, 0.6],
    colors: [PARCHMENT],
  },
  {
    at: [0, -CARD_SIDE / 2, 0],
    size: [CARD_SIDE, CARD_SIDE, 0.6],
    colors: [TURQUOISE],
    isLit: true,
  },
  ...drawn(CARD_DRAWING, INKS, { bottom: -CARD_SIDE / 2, z: 0.3 }),
];

// --- What he hides under his jacket

export const TAIL_PART_LENGTH = 5;
/** Its origin is where it holds on to the one before; it goes backwards. */
export function tailPart(rank: number): PropModel {
  const width = 5.6 - rank * 1.25;
  return [
    {
      at: [0, -width / 2, -TAIL_PART_LENGTH / 2],
      size: [width, width, TAIL_PART_LENGTH + 0.8],
      colors: [SCALES[rank % SCALES.length]],
    },
    {
      at: [0, width / 2, -TAIL_PART_LENGTH / 2],
      size: [1.1, 1.3, 2.6],
      colors: [DARK],
    },
  ];
}

/** Over his own hand, claws forward. */
export const REPTILE_HAND: PropModel = [
  { at: [0, -2.4, 0], size: [5, 4.4, 5], colors: [GREEN] },
  ...[-1.6, 0, 1.6].map((x): PropBox => ({
    at: [x, -4.6, 1.6],
    size: [0.9, 2.6, 1.2],
    colors: [CLAW],
  })),
];
