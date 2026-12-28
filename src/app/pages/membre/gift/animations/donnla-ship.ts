import { progress } from '../../../../characters/animation/keyframes';
import { mix } from '../../../../characters/animation/pose';
import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { during } from './donnla-beats';
import { SEARCHER_X } from './donnla-chase';

/**
 * The « pyramide-vaisseau » that floats over the sea in front of Raptor-Topia (fiche
 * s4-pyramide-vaisseau-de-raptor-topia): black, a roof that hangs over its lit decks, green bands that climb to its
 * corners, a big reactor ringed with yellow and black on each side. Seen from its pictures, drawn in boxes by us.
 */
const BLACK = 0x35323e;
const EDGE = 0x4a4655;
const PRISMARINE = 0x2f7d5c;
const YELLOW = 0xf2c230;
const WARM = 0xffc56b;
const RAY = 0x7dff8a;
const PALE = 0xe4ffe0;

const LAYER = 1.25;
const LAYERS = 5;
const BASE = 26;

/** The same boxes on the four sides: they are drawn on the one that looks towards +z. */
function onEachSide(boxes: readonly PropBox[]): PropBox[] {
  return boxes.flatMap(({ at: [x, y, z], size, ...look }): PropBox[] => {
    const across = [size[2], size[1], size[0]] as const;
    return [
      { ...look, at: [x, y, z], size },
      { ...look, at: [-x, y, -z], size },
      { ...look, at: [z, y, -x], size: across },
      { ...look, at: [-z, y, x], size: across },
    ];
  });
}

const stripes = (count: number, length: number) =>
  Array.from({ length: count }, (_, rank): PropBox => ({
    at: [((rank + 0.5) / count - 0.5) * length, 0.2, length / 2],
    size: [length / count, 1, 0.8],
    colors: [rank % 2 === 0 ? YELLOW : BLACK],
  }));

const layers = Array.from({ length: LAYERS }, (_, rank) => {
  const width = BASE - rank * 2.8;
  const up = 1.4 + rank * LAYER;
  /** Far from the corner at the bottom, on it at the top. */
  const band = width / 2 - 1.6 - (LAYERS - 1 - rank) * 1.8;
  return {
    core: {
      at: [0, up, 0],
      size: [width, LAYER, width],
      colors: [rank % 2 === 0 ? BLACK : EDGE],
    } satisfies PropBox,
    bands: [band, -band].map((aside): PropBox => ({
      at: [aside, up, width / 2],
      size: [2.6, LAYER + 0.1, 0.8],
      colors: [PRISMARINE],
    })),
  };
});
const DECK = 1.4 + LAYERS * LAYER;
const ROOF_LAYERS = 6;

export const SHIP: PropModel = [
  { at: [0, 0, 0], size: [BASE, 1.4, BASE], colors: [BLACK] },
  { at: [0, -0.9, 0], size: [12, 0.9, 12], colors: [RAY, PALE], isLit: true },
  ...layers.map(({ core }) => core),
  ...onEachSide([
    ...stripes(9, BASE),
    ...layers.flatMap(({ bands }) => bands),
    // The reactor
    { at: [0, 1.6, 9.5], size: [4.6, 4.4, 6], colors: [BLACK] },
    { at: [0, 1.4, 11.8], size: [5.2, 4.8, 0.9], colors: [YELLOW] },
    { at: [0, 2.2, 12.6], size: [3, 3, 0.5], colors: [WARM], isLit: true },
  ]),
  // The lit decks, under the roof
  { at: [0, DECK, 0], size: [11, 1.3, 11], colors: [WARM], isLit: true },
  ...onEachSide(
    [-4.8, -1.6, 1.6, 4.8].map((x) => ({
      at: [x, DECK, 5.6],
      size: [1, 1.3, 0.5],
      colors: [BLACK],
    })),
  ),
  ...Array.from({ length: ROOF_LAYERS }, (_, rank): PropBox => {
    const width = 16 - rank * 2.9;
    return {
      at: [0, DECK + 1.3 + rank * LAYER, 0],
      size: [width, LAYER, width],
      colors: [rank % 2 === 0 ? BLACK : EDGE],
    };
  }),
  // The green shelters on the corners of the roof
  ...[1, -1].flatMap((right) =>
    [1, -1].map((front): PropBox => ({
      at: [right * 7, DECK + 0.9, front * 7],
      size: [3, 2, 3],
      colors: [PRISMARINE],
    })),
  ),
];

const ABOVE = 42.5;
const SHIP_SIZE = 0.75;
const COMES = during('the-ship-comes', 0);
const STOPS = during('the-ship-comes', 0.8);
const GOES = during('they-nod', 0);
const GONE = during('they-nod', 0.9);

function shipAt(seconds: number, onScreen = seconds): PropPlace | null {
  if (seconds < COMES || seconds > GONE) {
    return null;
  }
  const near = progress(seconds, COMES, STOPS);
  const away = progress(seconds, GOES, GONE, 'drop');
  return {
    x: SEARCHER_X + (1 - near) * 34 - away * 30,
    y: ABOVE + (1 - near) * 5 + away * 14 + Math.sin(onScreen * 3) * 0.5,
    z: -4 - (1 - near) * 20,
    turn: 1.3 + (1 - near) * 1.6 + onScreen * 0.12 - away * 2,
    // It leans while it slows down
    spin: Math.sin(near * Math.PI) * 0.22 + away * 0.3,
    size: SHIP_SIZE * Math.min(1, near * 1.6) * (1 - away),
    shade: 0.5 - 0.5 * Math.cos(onScreen * 9),
  };
}

// --- The ray: bars of light with the one who changes in the middle, so that he is always seen

const PIECES = 8;
const PIECE = ABOVE / PIECES;
const BARS = 10;
const RADIUS = 9.5;

const bars: PropModel = Array.from({ length: BARS }, (_, rank) => {
  const angle = (rank / BARS) * 2 * Math.PI;
  return {
    at: [Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS],
    size: [0.7, PIECE, 0.7],
    colors: [rank % 2 === 0 ? RAY : PALE],
    isLit: true,
  };
});
const RING_SIDES = 14;
const ring: PropModel = Array.from({ length: RING_SIDES }, (_, rank) => {
  const angle = (rank / RING_SIDES) * 2 * Math.PI;
  return {
    at: [Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS],
    size: [2.6, 0.9, 2.6],
    colors: [RAY],
    isLit: true,
  };
});
const column = (width: number, color: number): PropModel => [
  {
    at: [0, 0, 0],
    size: [width, ABOVE, width],
    colors: [color],
    isLit: true,
  },
];

const RAY_FROM = during('the-ray-comes-down', 0.1);
const RAY_DOWN = during('the-ray-comes-down', 0.7);
export const FLASH = {
  from: during('changes', 0.2),
  full: during('changes', 0.4),
  narrow: during('changes', 0.8),
  to: during('changes'),
};
const RAY_LEAVES = during('is-a-raptor', 0.1);
const RAY_GONE = during('is-a-raptor', 0.6);

/** Piece after piece from the ship to the ground, then back up. */
const pieces = Array.from({ length: PIECES }, (_, rank): PropTrack => {
  const depth = (PIECES - 1 - rank) / PIECES;
  const comes = mix(RAY_FROM, RAY_DOWN, depth);
  const goes = mix(RAY_GONE, RAY_LEAVES, depth);
  return {
    model: bars,
    placeAt: (seconds, onScreen = seconds) =>
      seconds < comes || seconds > goes
        ? null
        : { x: SEARCHER_X, y: rank * PIECE, z: 0, turn: onScreen * 1.6 },
  };
});
const FALLING_RINGS = 3;
const rings = Array.from({ length: FALLING_RINGS }, (_, rank): PropTrack => ({
  model: ring,
  placeAt: (seconds, onScreen = seconds) => {
    if (seconds < RAY_DOWN || seconds > RAY_LEAVES) {
      return null;
    }
    const part = (onScreen * 1.3 + rank / FALLING_RINGS) % 1;
    return { x: SEARCHER_X, y: mix(ABOVE - 2, 0, part), z: 0 };
  },
}));
const flash = (model: PropModel, from: number, to: number): PropTrack => ({
  model,
  placeAt: (seconds) =>
    seconds < from || seconds > to ? null : { x: SEARCHER_X + 1, y: 0, z: 0 },
});

export const SHIP_AND_RAY: readonly PropTrack[] = [
  { model: SHIP, placeAt: shipAt },
  ...pieces,
  ...rings,
  // For a moment, only light: he goes in as a man
  flash(column(9, PALE), FLASH.from, FLASH.full),
  flash(column(21, PALE), FLASH.full, FLASH.narrow),
  flash(column(17, RAY), FLASH.narrow, FLASH.to),
];
