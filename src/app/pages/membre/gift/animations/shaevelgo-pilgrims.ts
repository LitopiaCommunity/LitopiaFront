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
import { arc } from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import { GROUND, onRoad, roadLeft } from './shaevelgo-journey';
import { SNORE } from './shaevelgo-props';

/** From the ground: smaller than him, they are a little further away. */
const SIZE = 0.75;
const LEG = 12;
const SHOULDER = 11;
const NECK = 12;
/** Seated, his hips are as high as his legs are thick. */
const SEAT = 2;

interface Pilgrim {
  x: number;
  turn: number;
  /** Asleep, his head falls on this side: positive to the left of the screen. */
  nod: number;
  /** After the other one. */
  late: number;
  head: PropModel;
  body: PropModel;
  arm: PropModel;
  leg: PropModel;
}

const ORANGE = 0xf29a2e;
const DARK_ORANGE = 0xd9762a;
const CREAM = 0xf6e6cf;
const HAIR = 0xd9d6dc;
const SKIN = 0xf0d2c2;
const LILAC = 0xb99be8;
const DARK_CLOTH = 0x2a2433;

/** Of its two colours, the second one is that of its lids. */
function eyes(
  x: number,
  size: Point,
  height: number,
  open: number,
  shut: number,
): PropBox[] {
  return [-x, x].map((side) => ({
    at: [side, height, 0.2],
    size,
    colors: [open, shut],
  }));
}

function face(boxes: readonly (readonly [Point, Point, number])[]): PropBox[] {
  return boxes.map(([at, size, color]) => ({ at, size, colors: [color] }));
}

/** LeChatonSousCoke, with the head of a ginger cat that he had that night. */
const CHATON: Pilgrim = {
  x: 24.2,
  turn: -0.35,
  nod: -0.32,
  late: 0,
  head: [
    ...face([
      [[0, 0, 0], [8, 8, 8], ORANGE],
      [[0, 0, 0.4], [4.4, 2.8, 8.4], CREAM],
      [[0, 1.8, 0.6], [1.4, 1, 8.6], 0xe57f86],
      [[0, 6, 0.1], [1.4, 2.1, 8.2], DARK_ORANGE],
      [[-2.8, 8, 0], [2.4, 2.2, 2], ORANGE],
      [[2.8, 8, 0], [2.4, 2.2, 2], ORANGE],
      [[-2.8, 8, 0.4], [1.2, 1.3, 2], 0xf0a0a0],
      [[2.8, 8, 0.4], [1.2, 1.3, 2], 0xf0a0a0],
    ]),
    ...eyes(2.6, [2, 2.4, 8], 3, 0x1f8f9c, 0xc96a22),
  ],
  body: face([
    [[0, 0, 0], [8, 12, 4], ORANGE],
    [[0, 0, 0.2], [4.4, 9, 4], CREAM],
    [[0, 9.6, 0.4], [2, 2, 4.4], 0xf6d64a],
  ]),
  arm: face([
    [[0, -11, 0], [4, 12, 4], ORANGE],
    [[0, -5, 0], [4.2, 2, 4.2], DARK_ORANGE],
    [[0, -11.2, 0], [4.2, 2.6, 4.2], CREAM],
  ]),
  leg: face([
    [[0, -12, 0], [3.8, 12, 4], ORANGE],
    [[0, -6, 0], [4, 2, 4.2], DARK_ORANGE],
    [[0, -12.2, 0], [4, 3, 4.2], CREAM],
  ]),
};

const CHECKS: PropBox[] = [-2.7, 0, 2.7].flatMap((x, column) =>
  [1, 4, 7].map((y, row): PropBox => ({
    at: [x, y, 0.2],
    size: [2.4, 2.8, 4],
    colors: [(column + row) % 2 === 0 ? DARK_CLOTH : 0xf0ecf6],
  })),
);

/** Dreidro, with the pale hair and the chequered armour of that night. */
const DREIDRO: Pilgrim = {
  x: 34.7,
  turn: -0.5,
  nod: 0.34,
  late: 0.07,
  head: [
    ...face([
      [[0, 0, 0], [8, 6, 8], SKIN],
      [[0, 5, -0.1], [8.6, 3.6, 8.6], HAIR],
      [[-3.6, 1.6, 0], [1.4, 4, 8.7], HAIR],
      [[3.6, 1.6, 0], [1.4, 4, 8.7], HAIR],
      [[0, 0.6, -3], [8.6, 5, 3], HAIR],
      [[1, 5.6, 0.3], [3.4, 1.4, 8.8], DARK_CLOTH],
    ]),
    ...eyes(1.7, [1.6, 2, 8], 2.4, 0x3a1d28, 0xd3aa9c),
  ],
  body: [{ at: [0, 0, 0], size: [8, 12, 4], colors: [LILAC] }, ...CHECKS],
  arm: face([
    [[0, -11, 0], [4, 12, 4], 0xe9e2f4],
    [[0, -3, 0], [4.6, 4.4, 4.6], LILAC],
    [[0, -8, 0], [4.2, 2, 4.2], DARK_CLOTH],
  ]),
  leg: face([
    [[0, -12, 0], [3.8, 12, 4], 0xe9e2f4],
    [[0, -7, 0], [4, 2.6, 4.2], DARK_CLOTH],
    [[0, -12.2, 0], [4, 3.4, 4.2], LILAC],
  ]),
};

const JUMP = 0.3;

interface Moments {
  /** The monument falls into place: they open their eyes. */
  thud: number;
  /** They understand, and leap to their feet. */
  up: number;
}

function pilgrim(who: Pilgrim, { thud, up: first }: Moments): PropTrack[] {
  const up = first + who.late;
  const cheers = up + JUMP;
  /** Around him: his limbs are placed from his feet, then turned with him. */
  const partOf = (
    seconds: number,
    [right, height, front]: Point,
    place: Partial<PropPlace>,
  ): PropPlace | null => {
    const x = who.x + roadLeft(seconds);
    const size = onRoad(x) * SIZE;
    if (size <= 0) {
      return null;
    }
    const hop =
      arc(seconds, up, cheers) * 2 +
      (seconds > cheers ? Math.abs(Math.sin((seconds - cheers) * 9)) * 2.2 : 0);
    return {
      ...place,
      x: x + size * (right * Math.cos(who.turn) + front * Math.sin(who.turn)),
      y: GROUND + hop + size * height,
      z: 1 + size * (front * Math.cos(who.turn) - right * Math.sin(who.turn)),
      turn: who.turn + (place.turn ?? 0),
      size,
    };
  };
  const rising = (seconds: number) => progress(seconds, up, up + 0.14, 'snap');
  /** His head goes up long before he does. */
  const waking = (seconds: number) =>
    progress(seconds, thud + who.late, thud + who.late + 0.12, 'snap');
  const hips = (seconds: number) => mix(SEAT, LEG, rising(seconds));
  const breath = (seconds: number) => Math.sin(seconds * 5 + who.x) * 0.05;

  const leg = (side: number): PropTrack => ({
    model: who.leg,
    placeAt: (seconds) =>
      partOf(seconds, [side * 2, hips(seconds), 0], {
        roll: mix(-Math.PI / 2, 0, rising(seconds)),
        spin:
          side *
          mix(0.12, 0.1 + arc(seconds, up, cheers) * 0.4, rising(seconds)),
      }),
  });
  const arm = (side: number): PropTrack => ({
    model: who.arm,
    placeAt: (seconds) => {
      const waving = Math.sin(seconds * 19 + side + who.late * 30) * 0.26;
      return partOf(seconds, [side * 6, hips(seconds) + SHOULDER, 0], {
        // Raised by the front: they stay in the frame
        roll: mix(-0.55, -2.95, rising(seconds)),
        spin: side * mix(-0.12, 0.42 + waving, rising(seconds)),
      });
    },
  });
  return [
    leg(-1),
    leg(1),
    {
      model: who.body,
      placeAt: (seconds) => partOf(seconds, [0, hips(seconds), 0], {}),
    },
    arm(-1),
    arm(1),
    {
      model: who.head,
      placeAt: (seconds) => {
        const sleeping = 1 - waking(seconds);
        return partOf(seconds, [0, hips(seconds) + NECK, 0], {
          shade: sleeping > 0.5 ? 1 : 0,
          roll: sleeping * (0.3 + breath(seconds)) - (1 - sleeping) * 0.1,
          spin:
            who.nod * sleeping +
            (1 - sleeping) * Math.sin(seconds * 9 + who.x) * 0.12,
        });
      },
    },
  ];
}

const SNORE_EVERY = 0.34;

/** One « Z » after the other, two at a time, up to the thud. */
export function snores(from: number, thud: number): PropTrack[] {
  const count = Math.ceil((thud - from) / SNORE_EVERY);
  return Array.from({ length: count }, (_, rank) => {
    const leaves = from + rank * SNORE_EVERY;
    return {
      model: SNORE,
      placeAt: (seconds) => {
        const part = (seconds - leaves) / (2 * SNORE_EVERY);
        if (part <= 0 || part >= 1 || seconds >= thud) {
          return null;
        }
        return {
          x: 33 + 7 * part,
          y: 22 + 17 * part,
          z: 4,
          spin: 0.12 * Math.sin(part * 9),
          size: Math.min(1, part * 6, (1 - part) * 6) * mix(0.6, 1.05, part),
        };
      },
    };
  });
}

/** Already there when he arrives, and tired of waiting. */
export function pilgrims(moments: Moments): PropTrack[] {
  return [CHATON, DREIDRO].flatMap((who) => pilgrim(who, moments));
}
