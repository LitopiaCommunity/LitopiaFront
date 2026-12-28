import {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';

const ROTTEN = 0x7fae5b;
const PIG_PINK = 0xe59a94;
const BONE = 0xe8dcc0;
const PIG_CLOTH = 0x6b4a2a;
const GOLD = 0xffc83d;

/** Half pig, half zombie, with a golden sword: as high as the hips of a god. */
export const DANCING_PIGMAN: PropModel = [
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
/** The same ones, that wait for the next beat. */
const UNLIT = [0x611831, 0x0e4e61, 0x614f12, 0x311e61, 0x1f5424, 0x613111];
const FLOOR_MIDDLE = -1.5;

/** One tile out of two gives light, and they change places on each beat. */
function danceFloor(): PropModel {
  const tiles: PropBox[] = [];
  for (let column = -2; column <= 2; column++) {
    for (let row = -1; row <= 1; row++) {
      const first = column + 2 + (row + 1) * 2;
      const [color, ...others] = TILES.map((_, beat) => {
        const tile = (first + beat) % TILES.length;
        return (column + row + beat) % 2 === 0 ? TILES[tile] : UNLIT[tile];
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

export const DANCE_FLOOR = danceFloor();
