import {
  alternate,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  type Point,
} from '../../../../characters/animation/toolbox/tracks';
import {
  ANVIL,
  ANVIL_HEIGHT,
  BLAST,
  BLUE_SPARKS,
  CHEST_SOOT,
  CREEPER,
  FACE_SOOT,
  FIREBALL,
  FORGE,
  type ForgePart,
  HAMMER,
  INGOT,
  MORE_CHEST_SOOT,
  MORE_FACE_SOOT,
  SOOT_FALLING,
  SPARKS,
  SPLINTERS,
  SWORD,
} from './tanyuom-props';

const RAISED = 0.12;
const FIRST_STRIKE = 0.3;
const FIRST_CREEPER = 0.46;
const FIRST_BOOM = 0.92;
const LANDED = 1.24;
const STAMP = 1.44;
const REBUILT = 1.66;
const SECOND_CREEPER = 1.78;
const AGAIN = 2.02;
const SECOND_BOOM = 2.42;
const LAST_STRIKE = 2.92;
const CAUGHT = 3.24;
const OFFERED = 3.5;
const GONE = 4;
const SHAKEN = 4.06;
const SECONDS = 4.4;

const ANVIL_AT: Point = [-11, 0, 7];
const RIGHT_CREEPER: Point = [19, 0, 5];
const LEFT_CREEPER: Point = [-23, 0, 1];

/** At his anvil, three quarters to the left of the screen. */
const WORKING: DrawnPose = { turn: -0.75, x: 3 };
const HAMMER_UP: DrawnPose = {
  ...WORKING,
  rightArm: [-2.5, -0.15],
  leftArm: [-0.3, 0.55],
  rightLeg: [0.25, -0.1],
  leftLeg: [-0.3, 0.1],
  bend: -0.25,
  head: [0.25, 0, 0],
};
const HAMMER_DOWN: DrawnPose = {
  ...WORKING,
  rightArm: [-0.5, 0.05],
  leftArm: [0.6, 0.5],
  rightLeg: [-0.35, -0.12],
  leftLeg: [0.3, 0.12],
  bend: 0.42,
  head: [0.05, 0, 0],
};
const STARTLED: DrawnPose = {
  turn: 0.4,
  x: -1,
  y: 1.5,
  rightArm: [-0.5, -2.2],
  leftArm: [-0.4, 1.9],
  rightLeg: [-0.9, -0.25],
  bend: -0.15,
  lean: 0.2,
  head: [0.1, 0.6, 0],
};
const BLOWN_UP: DrawnPose = {
  x: -1,
  y: 8,
  rightArm: [0, -2.1],
  leftArm: [0, 2.1],
  rightLeg: [-0.2, -0.75],
  leftLeg: [-0.2, 0.75],
  lean: 0.2,
  head: [-0.3, 0, 0.2],
};
const VEXED: DrawnPose = {
  x: 2,
  turn: -0.2,
  rightArm: [0.4, -0.5],
  leftArm: [0.4, 0.5],
  bend: 0.25,
  head: [-0.1, 0, 0],
};
/** « Encore ? »: only his eyes speak. */
const WEARY: DrawnPose = {
  x: 3,
  turn: -0.12,
  rightArm: [-0.12, -0.02],
  leftArm: [-0.12, 0.02],
  bend: 0.16,
  head: [0, 0.12, 0.16],
};
const UNMOVED: DrawnPose = {
  ...WEARY,
  bend: -0.16,
  head: [-0.14, 0.12, 0.2],
  rightArm: [0.3, -0.12],
  leftArm: [0.3, 0.12],
};
const CATCHING: DrawnPose = {
  x: 2,
  rightArm: [-2.75, -0.25],
  leftArm: [0.3, 0.7],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  bend: -0.12,
  head: [-0.3, -0.2, 0],
};
/** One step closer to the visitor. */
const CLOSER = 1.2;
const GIVING: DrawnPose = {
  z: 7,
  size: CLOSER,
  rightArm: [-1.45, 0.05],
  leftArm: [-1.45, -0.05],
  leftLeg: [-0.4, 0.08],
  rightLeg: [0.3, -0.08],
  bend: 0.34,
  head: [0.1, 0, 0],
};
const GIVEN: DrawnPose = {
  ...GIVING,
  bend: 0.1,
  head: [-0.18, 0, 0.12],
};

/** A little askew, once it is put back in a hurry. */
const ASKEW = 0.09;
const GRAVITY = 240;

/** Blown up twice, put back once. */
function forgePlace(
  { home, blown, tumbles }: ForgePart,
  rank: number,
  seconds: number,
): PropPlace {
  const isSecond = seconds >= SECOND_BOOM;
  const boom = isSecond ? SECOND_BOOM : FIRST_BOOM;
  const flight = Math.max(0, seconds - boom);
  const back = isSecond ? 0 : progress(seconds, STAMP, REBUILT, 'snap');
  const away = 1 - back;
  const tilt = rank % 2 === 0 ? ASKEW : -ASKEW;
  const crooked = isSecond ? tilt : tilt * progress(seconds, STAMP, REBUILT);
  const [x, y, z] = home;
  const fallen = blown[1] * flight - (GRAVITY / 2) * flight ** 2;
  return {
    x: x + blown[0] * flight * away,
    y: mix(y, Math.max(2, y + fallen), away),
    z,
    spin: crooked + tumbles * flight * away,
    roll: tumbles * 0.5 * flight * away,
    size: sizeBetween(seconds, -0.06, SECOND_BOOM + 0.6),
  };
}

function creeper(at: Point, from: number, boom: number): PropTrack {
  const [x, y, z] = at;
  // He looks at the smith, and shows his face to the visitor
  const turn = x > 0 ? -0.45 : 0.45;
  return {
    model: CREEPER,
    placeAt: (seconds) => {
      if (seconds < from || seconds >= boom) {
        return null;
      }
      const fuse = progress(seconds, from + 0.14, boom, 'linear');
      const rising = progress(seconds, from, from + 0.12, 'snap');
      return {
        x,
        y,
        z,
        turn,
        spin: 0.12 * Math.sign(x) * rising,
        size: rising * (1 + 0.18 * fuse ** 2),
        shade: fuse === 0 ? 0 : 0.45 * (1 - Math.cos(fuse * 4 * Math.PI)),
      };
    },
  };
}

function fireball([x, , z]: Point, boom: number): PropTrack {
  return {
    model: FIREBALL,
    placeAt: (seconds) => {
      const part = (seconds - boom) / 0.15;
      return part < 0 || part >= 1
        ? null
        : {
            x: x * 0.8,
            y: 12,
            z,
            spin: 0.4,
            size: 1.5 * Math.sin(Math.sqrt(part) * Math.PI),
            shade: part,
          };
    },
  };
}

interface SwordMoment {
  at: number;
  place: Required<Pick<PropPlace, 'x' | 'y' | 'z' | 'turn' | 'roll'>>;
}

const UPRIGHT = -Math.PI / 2;
/** Out of the anvil, twice around in the air, into his right hand, flat on both, then to the visitor. */
const SWORD_MOMENTS: readonly SwordMoment[] = [
  {
    at: LAST_STRIKE,
    place: { x: -11, y: 13, z: 8, turn: Math.PI / 2, roll: 0 },
  },
  {
    at: LAST_STRIKE + 0.2,
    place: { x: -10, y: 44, z: 6, turn: Math.PI / 2, roll: -3 * Math.PI },
  },
  {
    at: CAUGHT,
    place: { x: -6, y: 40, z: 6, turn: Math.PI / 2, roll: UPRIGHT * 9 },
  },
  {
    at: CAUGHT + 0.1,
    place: { x: -6, y: 40, z: 6, turn: Math.PI / 2, roll: UPRIGHT * 9 },
  },
  {
    at: OFFERED,
    place: { x: 0, y: 22, z: 21, turn: Math.PI / 2, roll: UPRIGHT * 8 },
  },
  {
    at: OFFERED + 0.16,
    place: { x: 0, y: 25, z: 20, turn: Math.PI / 2, roll: UPRIGHT * 8 },
  },
  {
    at: GONE - 0.2,
    place: { x: 0, y: 25, z: 20, turn: Math.PI / 2, roll: UPRIGHT * 8 },
  },
  {
    at: GONE,
    place: { x: 0, y: 26, z: 40, turn: Math.PI / 2, roll: UPRIGHT * 8 },
  },
];

function swordPlace(seconds: number): PropPlace | null {
  if (seconds < LAST_STRIKE || seconds >= GONE) {
    return null;
  }
  const next = SWORD_MOMENTS.findIndex(({ at }) => at > seconds);
  const to = SWORD_MOMENTS.at(next)!;
  const from = next > 0 ? SWORD_MOMENTS[next - 1] : to;
  const part = next > 0 ? progress(seconds, from.at, to.at) : 1;
  const between = (key: keyof SwordMoment['place']) =>
    mix(from.place[key], to.place[key], part);
  return {
    x: between('x'),
    y: between('y'),
    z: between('z'),
    turn: between('turn'),
    roll: between('roll'),
    size:
      sizeBetween(seconds, LAST_STRIKE - 0.12, SECONDS) *
      mix(1, CLOSER, progress(seconds, CAUGHT + 0.1, OFFERED)) *
      mix(1, 1.4, progress(seconds, GONE - 0.2, GONE)),
  };
}

/**
 * The smith of the Confrérie des Commères opens his forge on 21 July 2020, season 4. That very day, at 12:33 UTC, he
 * asks on Discord for potions of invisibility: « ca fait 2 fois qu'un creeper explose ma forge » (message
 * 735112260254695507): both explosions had already happened. His page adds that he gladly gives newcomers something
 * from it: fiches tanyuom and s4-forge-des-commeres, whose pictures give the colours of the forge.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: '« 2 fois qu’un creeper explose ma forge », juillet 2020',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: RAISED, pose: HAMMER_UP, ease: 'snap' },
      { at: 0.2, pose: HAMMER_UP },
      { at: FIRST_STRIKE, pose: HAMMER_DOWN, ease: 'drop' },
      { at: 0.4, pose: { ...HAMMER_DOWN, y: 1.5, rightArm: [-0.9, 0.05] } },
      { at: 0.52, pose: HAMMER_DOWN },
      { at: 0.64, pose: STARTLED, ease: 'snap' },
      { at: 0.76, pose: { ...STARTLED, y: 0, lean: 0.26 } },
      { at: 0.86, pose: { ...STARTLED, y: 1, lean: 0.22 } },
      { at: FIRST_BOOM, pose: STARTLED },
      { at: 1.05, pose: BLOWN_UP, ease: 'snap' },
      { at: LANDED, pose: { ...VEXED, bend: 0.5 }, ease: 'drop' },
      { at: 1.36, pose: { ...VEXED, rightLeg: [-1.1, -0.1], y: 1, bend: 0 } },
      { at: STAMP, pose: VEXED, ease: 'drop' },
      { at: REBUILT, pose: { ...HAMMER_UP, head: [0.1, 0, 0] }, ease: 'snap' },
      { at: 1.86, pose: HAMMER_UP },
      { at: AGAIN, pose: WEARY },
      { at: SECOND_BOOM, pose: { ...WEARY, head: [0.06, 0.12, 0.2] } },
      { at: 2.5, pose: UNMOVED, ease: 'snap' },
      { at: 2.68, pose: { ...WEARY, bend: 0.04 } },
      { at: 2.8, pose: HAMMER_UP, ease: 'snap' },
      { at: LAST_STRIKE, pose: HAMMER_DOWN, ease: 'drop' },
      { at: 3, pose: HAMMER_DOWN },
      { at: CAUGHT, pose: { ...CATCHING, y: 3 } },
      { at: CAUGHT + 0.1, pose: CATCHING, ease: 'drop' },
      { at: OFFERED, pose: GIVING },
      { at: OFFERED + 0.16, pose: GIVEN },
      { at: GONE - 0.24, pose: GIVEN },
      { at: GONE - 0.1, pose: { ...GIVEN, bend: 0.32, y: 1 }, ease: 'snap' },
      { at: GONE, pose: GIVEN },
      ...alternate(
        [
          { turn: 0.3, head: [0.1, 0.35, 0], rightArm: [0, -0.4] },
          { turn: -0.3, head: [0.1, -0.35, 0], leftArm: [0, 0.4] },
        ],
        { from: SHAKEN, step: 0.08, count: 3 },
      ),
      { at: SECONDS, pose: {} },
    ],
    props: [
      ...FORGE.map((part, rank) => ({
        model: part.model,
        placeAt: (seconds: number) => forgePlace(part, rank, seconds),
      })),
      {
        model: ANVIL,
        placeAt: (seconds) => {
          const struck =
            pulse(seconds, FIRST_STRIKE + 0.03, 0.06) +
            pulse(seconds, LAST_STRIKE + 0.03, 0.06);
          return {
            x: ANVIL_AT[0],
            y: ANVIL_AT[1],
            z: ANVIL_AT[2],
            turn: 0.2,
            size: sizeBetween(seconds, -0.06, OFFERED) * (1 - 0.1 * struck),
          };
        },
      },
      {
        model: INGOT,
        placeAt: (seconds) =>
          seconds >= LAST_STRIKE
            ? null
            : {
                x: ANVIL_AT[0],
                y: ANVIL_HEIGHT,
                z: ANVIL_AT[2],
                turn: 0.2,
                size: sizeBetween(seconds, -0.06, SECONDS),
                shade: pulse(seconds, FIRST_STRIKE, 0.15),
              },
      },
      carried(HAMMER, 'right-hand', { from: -0.1, to: CAUGHT - 0.04 }),
      creeper(RIGHT_CREEPER, FIRST_CREEPER, FIRST_BOOM),
      creeper(LEFT_CREEPER, SECOND_CREEPER, SECOND_BOOM),
      fireball(RIGHT_CREEPER, FIRST_BOOM),
      fireball(LEFT_CREEPER, SECOND_BOOM),
      carried(CHEST_SOOT, 'chest', { from: FIRST_BOOM, to: SHAKEN + 0.2 }),
      carried(FACE_SOOT, 'head', { from: FIRST_BOOM, to: SHAKEN + 0.2 }),
      carried(MORE_CHEST_SOOT, 'chest', {
        from: SECOND_BOOM,
        to: SHAKEN + 0.2,
      }),
      carried(MORE_FACE_SOOT, 'head', { from: SECOND_BOOM, to: SHAKEN + 0.2 }),
      { model: SWORD, placeAt: swordPlace },
    ],
    bursts: [
      { at: FIRST_STRIKE, kind: SPARKS, count: 12, from: [-11, 12, 9] },
      {
        at: FIRST_BOOM,
        kind: BLAST,
        count: 16,
        from: [15, 12, 6],
        width: 10,
      },
      {
        at: FIRST_BOOM,
        kind: SPLINTERS,
        count: 9,
        from: [4, 24, -4],
        width: 24,
      },
      { at: STAMP, kind: 'dust', count: 8, from: [2, 1, 6], width: 30 },
      {
        at: SECOND_BOOM,
        kind: BLAST,
        count: 16,
        from: [-14, 12, 4],
        width: 10,
      },
      {
        at: SECOND_BOOM,
        kind: SPLINTERS,
        count: 9,
        from: [0, 24, -4],
        width: 24,
      },
      {
        at: SECOND_BOOM + 0.1,
        until: 2.95,
        kind: 'smoke',
        count: 6,
        from: [2, 30, -5],
        width: 14,
      },
      { at: LAST_STRIKE, kind: BLUE_SPARKS, count: 16, from: [-11, 12, 9] },
      {
        at: OFFERED,
        until: 3.85,
        kind: { ...BLUE_SPARKS, speed: [8, 20], gravity: -6, spread: 1 },
        count: 8,
        from: [0, 22, -4],
        width: 36,
      },
      { at: GONE, kind: BLUE_SPARKS, count: 8, from: [0, 23, 34], width: 20 },
      { at: SHAKEN, kind: SOOT_FALLING, count: 12, from: [0, 20, 6], width: 9 },
    ],
    shocks: [FIRST_BOOM, SECOND_BOOM],
  },
};
