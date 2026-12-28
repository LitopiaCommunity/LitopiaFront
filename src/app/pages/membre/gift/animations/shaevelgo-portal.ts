import { progress } from '../../../../characters/animation/keyframes';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import type { PropTrack } from '../../../../characters/animation/story';
import { pulse } from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import { GROUND, onRoad, passingAt } from './shaevelgo-journey';

/** The opening: a little higher than him, and wide enough for his stride. */
const OPENING = { width: 16, height: 30 } as const;
const BEAM = 4;
const SILL = 1;
const OUTER = OPENING.width + 2 * BEAM;
/** Across the road, but turned so that the visitor sees its veil, and him who comes out of it. */
const TURN = 0.8;

const OBSIDIAN = 0x2a1d42;
const OBSIDIAN_GLEAM = 0x5b3f8c;

function beam(at: PropBox['at'], size: PropBox['size']): PropBox {
  return { at, size, colors: [OBSIDIAN] };
}

/** The gleams of the obsidian, on both faces of the frame. */
const GLEAMS: PropModel = (
  [
    [-10, 5, 2, 4],
    [-9.4, 15, 1.4, 5],
    [-10.4, 25, 1.6, 3],
    [10, 9, 2, 3],
    [9.6, 19, 1.6, 5],
    [10.4, 28, 1.4, 3],
    [-5, 32, 4, 1.4],
    [4, 33, 5, 1.2],
  ] as const
).map(([x, y, width, height]) => ({
  at: [x, y, 0],
  size: [width, height, BEAM + 0.5],
  colors: [OBSIDIAN_GLEAM],
}));

const FRAME: PropModel = [
  beam([0, -1, 0], [OUTER, SILL + 1, BEAM]),
  beam([0, SILL + OPENING.height, 0], [OUTER, BEAM, BEAM]),
  ...[-1, 1].map((side) =>
    beam(
      [(side * (OPENING.width + BEAM)) / 2, SILL, 0],
      [BEAM, OPENING.height, BEAM],
    ),
  ),
  ...GLEAMS,
];

const VIOLETS = [0x5a17b8, 0x7f2ce0, 0xa94dff, 0xd08cff, 0xa94dff, 0x7f2ce0];
const COLUMNS = 4;
const ROWS = 8;

/** Each tile of the veil is one violet ahead of its neighbour: while its shade turns, a swirl goes through it. */
const VEIL: PropModel = Array.from({ length: COLUMNS * ROWS }, (_, tile) => {
  const column = tile % COLUMNS;
  const row = Math.floor(tile / COLUMNS);
  const width = OPENING.width / COLUMNS;
  const height = OPENING.height / ROWS;
  const ahead = (row + Math.abs(2 * column - 3) + (row % 3)) % VIOLETS.length;
  const [first, ...others] = [
    ...VIOLETS.slice(ahead),
    ...VIOLETS.slice(0, ahead),
  ];
  return {
    at: [(column + 0.5) * width - OPENING.width / 2, SILL + row * height, 0],
    size: [width, height, 0.8],
    colors: [first, ...others],
    isLit: true,
  };
});
const SWIRL = 16;

/** From its middle, to flash from there. */
const FLASH: PropModel = [
  {
    at: [0, -OPENING.height / 2, 0],
    size: [OPENING.width, OPENING.height, 0.5],
    colors: [0xf6e6ff],
    isLit: true,
  },
];
const FLASH_TIME = 0.07;

const MOTE: PropModel = [
  { at: [0, 0, 0], size: [1.5, 1.5, 1.5], colors: [0xc77dff], isLit: true },
];
const MOTES = 9;

/** It rises in front of him, and closes behind him: never two of them at once. */
const RISES = 0.36;
const RISING_TIME = 0.14;
const CLOSES = 0.13;
const CLOSING_TIME = 0.12;

/** A portal of the Nether that stands on the road, and that he goes through at that moment. */
export function portal(crossed: number): PropTrack[] {
  /** From the middle of its sill, turned with it. */
  const partOf = (seconds: number, [right, up, front]: Point) => {
    const x = passingAt(crossed, seconds);
    const since = seconds - crossed;
    const size =
      onRoad(x) *
      (progress(since, -RISES, RISING_TIME - RISES, 'snap') -
        progress(since, CLOSES, CLOSES + CLOSING_TIME));
    return size > 0
      ? {
          x: x + size * (right * Math.cos(TURN) + front * Math.sin(TURN)),
          y: GROUND + size * up,
          z: size * (front * Math.cos(TURN) - right * Math.sin(TURN)),
          turn: TURN,
          size,
        }
      : null;
  };
  return [
    { model: FRAME, placeAt: (seconds) => partOf(seconds, [0, 0, 0]) },
    {
      model: VEIL,
      placeAt: (seconds, onScreen = seconds) => {
        const place = partOf(seconds, [0, 0, 0]);
        return place && { ...place, shade: onScreen * SWIRL };
      },
    },
    {
      model: FLASH,
      placeAt: (seconds) => {
        const place = partOf(seconds, [0, SILL + OPENING.height / 2, 0.8]);
        const flash = Math.min(1, 1.6 * pulse(seconds, crossed, FLASH_TIME));
        return place && { ...place, size: place.size * flash };
      },
    },
    ...Array.from({ length: MOTES }, (_, rank): PropTrack => {
      const start = (rank / MOTES) * 2 * Math.PI;
      return {
        model: MOTE,
        placeAt: (seconds) => {
          const angle = start + seconds * 5;
          return partOf(seconds, [
            Math.cos(angle) * 13,
            18 + Math.sin(angle * 2 + rank) * 14,
            4 + Math.sin(angle) * 4,
          ]);
        },
      };
    }),
  ];
}
