import {
  alternate,
  type Ease,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import {
  arc,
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
  COUGH,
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

const RAISED = 0.14;
const FIRST_STRIKE = 0.24;
const RAISED_AGAIN = 0.52;
const SECOND_STRIKE = 0.62;
/** He bends over his work, and sees nothing else. */
const ADMIRED = 0.86;
const FIRST_CREEPER = 0.9;
/** His hammer is up for the third time: he has heard something. */
const HEARD = 1.36;
const FRIGHT = 1.62;
const FIRST_BOOM = 1.8;
const LANDED = 2.18;
/** The last piece of the roof is on the ground. */
const FALLEN = 0.8;
/** What is left on one side, then on the other: he bends to see better, then lets his head drop. */
const LOOKED_LEFT = 2.74;
const LOOKED = 2.92;
const VEXED_AT = 3.08;
const STAMP = 3.32;
const REBUILT = 3.6;
const GOOD_AS_NEW = 3.78;
const SECOND_CREEPER = 3.84;
const SEEN_AGAIN = 4.14;
const SIGHED = 4.5;
/** A glance at the fuse, then back to the visitor. */
const WATCHED = 4.74;
const GLANCED = 4.86;
const SECOND_BOOM = 5.0;
const COUGHED = 5.88;
const READY = 6.22;
const LAST_STRIKE = 6.32;
const CAUGHT = 6.96;
const BRANDISHED = 7.18;
/** One foot in front of the other: the first step is half as long. */
const STEPPED = 7.38;
const OFFERED = 7.66;
const GIVEN_AT = 7.82;
const GONE = 8.12;
const SHAKEN = 8.34;
/** Clean again, he goes back to his place. */
const HOPS = 8.76;
const SECONDS = 9.16;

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
/** His nose on the ingot: such a fine piece. */
const ADMIRING: DrawnPose = {
  ...WORKING,
  rightArm: [0.35, -0.3],
  leftArm: [-0.55, 0.15],
  rightLeg: [0.3, -0.1],
  leftLeg: [-0.3, 0.1],
  bend: 0.62,
  head: [0.12, 0.1, 0.22],
};
/** « Psssh »: his body still works, his head has already turned. */
const HEARING: DrawnPose = {
  ...HAMMER_UP,
  turn: -0.5,
  bend: -0.1,
  rightArm: [-2.3, -0.2],
  head: [0.05, 1.05, 0.1],
};
const STARTLED: DrawnPose = {
  turn: 0.4,
  x: -1,
  rightArm: [-0.5, -2.2],
  leftArm: [-0.4, 1.9],
  rightLeg: [-0.5, -0.25],
  leftLeg: [0.2, 0.15],
  bend: -0.15,
  lean: 0.2,
  head: [0.1, 0.6, 0],
};
const BLOWN_UP: DrawnPose = {
  x: -1,
  y: 10,
  rightArm: [0, -2.1],
  leftArm: [0, 2.1],
  rightLeg: [-0.2, -0.75],
  leftLeg: [-0.2, 0.75],
  lean: 0.2,
  head: [-0.3, 0, 0.2],
};
/** Black from head to foot, in the middle of what is left. */
const DAZED: DrawnPose = {
  x: 2,
  turn: -0.1,
  rightArm: [0.1, -0.2],
  leftArm: [0.1, 0.2],
  bend: 0.12,
  head: [0.1, 0, 0],
};
/** His whole body turns to what is left on the ground, on one side, then on the other. */
const LEFT_RUINS: DrawnPose = {
  ...DAZED,
  turn: -0.55,
  rightArm: [0.25, -0.35],
  leftArm: [-0.2, 0.3],
  bend: 0.2,
  head: [0.05, -0.3, 0],
};
const RIGHT_RUINS: DrawnPose = {
  ...DAZED,
  turn: 0.4,
  rightArm: [-0.2, -0.3],
  leftArm: [-0.35, 0.75],
  bend: 0.22,
  head: [0, 0.3, 0],
};
const VEXED: DrawnPose = {
  x: 2,
  turn: -0.2,
  rightArm: [0.4, -0.5],
  leftArm: [0.4, 0.5],
  bend: 0.25,
  head: [-0.1, 0, 0],
};
/** He looks up at his roof: it will do. */
const PLEASED: DrawnPose = {
  x: 2,
  turn: -0.2,
  rightArm: [0.55, -0.75],
  leftArm: [0.55, 0.75],
  bend: -0.2,
  head: [-0.42, 0.25, 0.1],
};
/** The other one is right in front of him. */
const NOT_AGAIN: DrawnPose = {
  ...HAMMER_UP,
  turn: -0.6,
  rightArm: [-2.2, -0.15],
  bend: -0.05,
  head: [0.12, -0.35, 0],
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
const GLANCING: DrawnPose = {
  ...WEARY,
  turn: -0.25,
  bend: 0.12,
  head: [0.08, -0.65, 0],
};
const UNMOVED: DrawnPose = {
  ...WEARY,
  bend: -0.16,
  head: [-0.14, 0.12, 0.2],
  rightArm: [0.3, -0.12],
  leftArm: [0.3, 0.12],
};
const COUGHING: DrawnPose = {
  ...WEARY,
  bend: 0.4,
  rightArm: [-0.4, -0.1],
  leftArm: [-0.4, 0.1],
  head: [0.25, 0.12, 0.1],
};
/** His eyes follow the sword. */
const WATCHING: DrawnPose = {
  x: 3,
  turn: -0.35,
  rightArm: [-1.2, -0.3],
  leftArm: [-0.2, 0.5],
  rightLeg: [-0.15, -0.12],
  leftLeg: [0.15, 0.12],
  bend: -0.05,
  head: [-0.45, -0.2, 0],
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
  z: 8,
  size: CLOSER,
  rightArm: [-1.45, 0.05],
  leftArm: [-1.45, -0.05],
  leftLeg: [-0.4, 0.08],
  rightLeg: [0.18, -0.08],
  bend: 0.34,
  head: [0.1, 0, 0],
};
const GIVEN: DrawnPose = {
  ...GIVING,
  bend: 0.1,
  head: [-0.18, 0, 0.12],
};

/** Still close to the visitor, his feet where the last step has put them. */
const SHAKING: DrawnPose = {
  z: GIVING.z,
  size: CLOSER,
  leftLeg: GIVING.leftLeg,
  rightLeg: GIVING.rightLeg,
};

/** A little askew, once it is put back in a hurry. */
const ASKEW = 0.09;
const GRAVITY = 240;
const QUARTER_TURN = Math.PI / 2;

/** Where an explosion has sent it after some seconds: it flies, falls, and stays there, flat on the ground. */
function blownPlace(
  { home: [x, y], blown: [right, up], tumbles, rests }: ForgePart,
  tilt: number,
  flight: number,
) {
  const lands = (up + Math.sqrt(up ** 2 + 2 * GRAVITY * (y - rests))) / GRAVITY;
  const flown = Math.min(flight, lands);
  const part = flown / lands;
  const spin = Math.round((tumbles * lands) / QUARTER_TURN) * QUARTER_TURN;
  const roll = Math.round((tumbles * lands) / 2 / Math.PI) * Math.PI;
  return {
    x: x + right * flown,
    y:
      y +
      up * flown -
      (GRAVITY / 2) * flown ** 2 +
      2.5 * arc(flight, lands, lands + 0.16),
    spin: (spin + tilt) * part,
    roll: roll * part,
  };
}

/** Blown up twice, put back once. */
function forgePlace(part: ForgePart, rank: number, seconds: number): PropPlace {
  const isSecond = seconds >= SECOND_BOOM;
  const boom = isSecond ? SECOND_BOOM : FIRST_BOOM;
  const back = isSecond ? 0 : progress(seconds, STAMP, REBUILT, 'snap');
  const tilt = rank % 2 === 0 ? ASKEW : -ASKEW;
  const away = blownPlace(part, tilt, Math.max(0, seconds - boom));
  const crooked = isSecond ? tilt : tilt * progress(seconds, STAMP, REBUILT);
  const [x, y, z] = part.home;
  return {
    x: mix(away.x, x, back),
    y: Math.max(2, mix(away.y, y, back)),
    z,
    spin: crooked + away.spin * (1 - back),
    roll: away.roll * (1 - back),
    size: sizeBetween(seconds, -0.06, OFFERED - 0.1),
  };
}

/** How many times a second a fuse blinks: it never stops, even when he does. */
const BLINKS = 2.6;

function creeper(at: Point, from: number, boom: number): PropTrack {
  const [x, y, z] = at;
  // He looks at the smith, and shows his face to the visitor
  const turn = x > 0 ? -0.45 : 0.45;
  return {
    model: CREEPER,
    placeAt: (seconds, onScreen = seconds) => {
      if (seconds < from || seconds >= boom) {
        return null;
      }
      const rising = progress(seconds, from, from + 0.12, 'snap');
      const lit = progress(seconds, from + 0.12, from + 0.3);
      const swelling = progress(seconds, boom - 0.18, boom);
      const blink = 0.45 * (1 - Math.cos(onScreen * BLINKS * 2 * Math.PI));
      return {
        x,
        y,
        z,
        turn,
        spin: 0.12 * Math.sign(x) * rising,
        size: rising * (1 + 0.05 * lit + 0.2 * swelling),
        shade: mix(lit * blink, 0.9, swelling),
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
  ease?: Ease;
}

const UPRIGHT = -Math.PI / 2;
const IN_HAND = { x: -6, y: 40, z: 6, turn: Math.PI / 2, roll: UPRIGHT * 9 };
const ON_BOTH_HANDS = {
  x: 0,
  y: 25,
  z: 20,
  turn: Math.PI / 2,
  roll: UPRIGHT * 8,
};
/** From his right hand, flat on both, then to the visitor. */
const SWORD_MOMENTS: readonly SwordMoment[] = [
  { at: CAUGHT, place: IN_HAND },
  { at: CAUGHT + 0.08, place: { ...IN_HAND, y: 37.5 } },
  { at: BRANDISHED, place: { ...IN_HAND, y: 41 } },
  // Still in his right hand, on its way down
  {
    at: STEPPED,
    place: { ...IN_HAND, x: 1, y: 35, z: 13, roll: UPRIGHT * 8.5 },
    ease: 'linear',
  },
  { at: OFFERED, place: { ...ON_BOTH_HANDS, y: 22, z: 21 } },
  { at: GIVEN_AT, place: ON_BOTH_HANDS },
  { at: GONE - 0.18, place: { ...ON_BOTH_HANDS, z: 18 } },
  { at: GONE, place: { ...ON_BOTH_HANDS, y: 26, z: 40 } },
];

/** Out of the anvil, twice around in the air, and down into his hand. */
function tossedSword(seconds: number): SwordMoment['place'] {
  const part = (seconds - LAST_STRIKE) / (CAUGHT - LAST_STRIKE);
  const from = 13;
  const highest = 45;
  // It has gone up for the part of the time that brings it down to his hand
  const down = Math.sqrt((highest - IN_HAND.y) / (highest - from));
  const top = 1 / (1 + down);
  return {
    x: mix(-11, IN_HAND.x, part),
    y: highest - (highest - from) * ((part - top) / top) ** 2,
    z: mix(8, IN_HAND.z, part),
    turn: Math.PI / 2,
    roll: IN_HAND.roll * part,
  };
}

function swordPlace(seconds: number): PropPlace | null {
  if (seconds < LAST_STRIKE || seconds >= GONE) {
    return null;
  }
  const size =
    sizeBetween(seconds, LAST_STRIKE - 0.12, SECONDS) *
    mix(1, CLOSER, progress(seconds, BRANDISHED, OFFERED)) *
    mix(1, 1.4, progress(seconds, GONE - 0.18, GONE));
  if (seconds < CAUGHT) {
    return { ...tossedSword(seconds), size };
  }
  const next = SWORD_MOMENTS.findIndex(({ at }) => at > seconds);
  const to = SWORD_MOMENTS[next];
  const from = SWORD_MOMENTS[next - 1];
  const part = progress(seconds, from.at, to.at, to.ease);
  const between = (key: keyof SwordMoment['place']) =>
    mix(from.place[key], to.place[key], part);
  return {
    x: between('x'),
    y: between('y'),
    z: between('z'),
    turn: between('turn'),
    roll: between('roll'),
    size,
  };
}

/** What moves is as quick as it is drawn: only what must be understood is held. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'raises', until: RAISED, hold: 0.1 },
    { name: 'forges', until: SECOND_STRIKE },
    { name: 'admires', until: ADMIRED, hold: 0.3 },
    { name: 'behind-him', until: HEARD, hold: 0.42 },
    { name: 'takes-fright', until: FRIGHT, hold: 0.25 },
    { name: 'about-to-blow', until: FIRST_BOOM },
    { name: 'first-boom', until: LANDED },
    { name: 'it-rains-planks', until: FIRST_BOOM + FALLEN, hold: 0.35 },
    { name: 'looks-left', until: LOOKED_LEFT, lasts: 0.48, hold: 0.2 },
    { name: 'looks-right', until: LOOKED, lasts: 0.6, hold: 0.3 },
    { name: 'vexed', until: VEXED_AT, hold: 0.15 },
    { name: 'stamps', until: STAMP },
    { name: 'puts-it-back', until: REBUILT },
    { name: 'good-as-new', until: GOOD_AS_NEW, hold: 0.45 },
    { name: 'back-to-work', until: SEEN_AGAIN, hold: 0.28 },
    { name: 'not-again', until: SIGHED, hold: 0.12 },
    { name: 'glances', until: WATCHED, lasts: 0.42, hold: 0.35 },
    { name: 'looks-at-us', until: GLANCED, lasts: 0.22, hold: 0.4 },
    { name: 'last-blink', until: SECOND_BOOM },
    { name: 'second-boom', until: SECOND_BOOM + FALLEN, hold: 0.3 },
    { name: 'coughs', until: COUGHED + 0.14, hold: 0.2 },
    { name: 'raises-again', until: READY, hold: 0.12 },
    { name: 'last-strike', until: LAST_STRIKE + 0.06 },
    { name: 'tossed', until: CAUGHT },
    { name: 'brandishes', until: BRANDISHED, hold: 0.35 },
    { name: 'first-step', until: STEPPED, lasts: 0.38 },
    { name: 'second-step', until: OFFERED, lasts: 0.56 },
    { name: 'for-you', until: GIVEN_AT, hold: 0.35 },
    { name: 'gives', until: GONE },
    { name: 'shakes', until: HOPS },
    { name: 'hops-back', until: SECONDS },
  ],
};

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
    timing: TIMING,
    frames: [
      { at: 0, pose: {} },
      { at: RAISED, pose: HAMMER_UP, ease: 'snap' },
      { at: FIRST_STRIKE, pose: HAMMER_DOWN, ease: 'drop' },
      { at: 0.3, pose: { ...HAMMER_DOWN, y: 1, rightArm: [-0.95, 0.05] } },
      { at: RAISED_AGAIN, pose: HAMMER_UP },
      { at: SECOND_STRIKE, pose: HAMMER_DOWN, ease: 'drop' },
      { at: 0.68, pose: { ...HAMMER_DOWN, y: 1, rightArm: [-0.8, 0.05] } },
      { at: ADMIRED, pose: ADMIRING },
      // A nod, then back to work
      { at: 0.96, pose: { ...ADMIRING, head: [-0.12, 0.1, 0.12] } },
      { at: 1.04, pose: { ...ADMIRING, head: [0.2, 0.1, 0.12] } },
      { at: 1.24, pose: HAMMER_UP },
      { at: HEARD, pose: HEARING, ease: 'snap' },
      { at: 1.43, pose: { ...STARTLED, lean: 0, bend: 0.35, turn: 0.1 } },
      { at: 1.52, pose: { ...STARTLED, y: 4.5 }, ease: 'snap' },
      { at: FRIGHT, pose: STARTLED, ease: 'drop' },
      { at: 1.68, pose: { ...STARTLED, lean: 0.27, x: -1.6 } },
      { at: 1.74, pose: { ...STARTLED, lean: 0.23 } },
      { at: FIRST_BOOM, pose: { ...STARTLED, lean: 0.29, x: -1.6 } },
      { at: 1.94, pose: BLOWN_UP, ease: 'snap' },
      { at: LANDED, pose: { ...VEXED, bend: 0.6 }, ease: 'drop' },
      { at: 2.34, pose: { ...VEXED, bend: 0.42 } },
      { at: FIRST_BOOM + FALLEN, pose: DAZED },
      { at: 2.68, pose: LEFT_RUINS },
      { at: LOOKED_LEFT, pose: { ...LEFT_RUINS, bend: 0.36 } },
      { at: 2.85, pose: RIGHT_RUINS },
      {
        at: LOOKED,
        pose: { ...RIGHT_RUINS, bend: 0.26, head: [0.2, 0.2, 0] },
      },
      { at: VEXED_AT, pose: VEXED, ease: 'snap' },
      { at: 3.15, pose: { ...VEXED, bend: 0.45 } },
      {
        at: 3.24,
        pose: {
          ...VEXED,
          y: 5,
          rightArm: [-0.7, -0.9],
          leftArm: [-0.7, 0.9],
          rightLeg: [-0.75, -0.2],
          leftLeg: [-0.75, 0.2],
          bend: 0,
        },
        ease: 'snap',
      },
      { at: STAMP, pose: { ...VEXED, bend: 0.34 }, ease: 'drop' },
      { at: 3.44, pose: { ...VEXED, bend: 0.1 } },
      { at: GOOD_AS_NEW, pose: PLEASED },
      { at: 4.02, pose: HAMMER_UP },
      { at: SEEN_AGAIN, pose: NOT_AGAIN },
      { at: 4.22, pose: NOT_AGAIN },
      { at: SIGHED, pose: WEARY },
      { at: 4.62, pose: GLANCING },
      // The fuse still burns: he bends a little to make sure
      {
        at: WATCHED,
        pose: { ...GLANCING, bend: 0.22, head: [0, -0.62, -0.1] },
      },
      { at: GLANCED, pose: WEARY },
      { at: SECOND_BOOM, pose: { ...WEARY, head: [0.06, 0.12, 0.2] } },
      { at: SECOND_BOOM + 0.08, pose: UNMOVED, ease: 'snap' },
      { at: SECOND_BOOM + 0.3, pose: { ...WEARY, bend: 0.04 } },
      { at: SECOND_BOOM + 0.7, pose: { ...WEARY, bend: 0.1 } },
      { at: SECOND_BOOM + FALLEN, pose: { ...UNMOVED, bend: -0.1 } },
      { at: COUGHED, pose: COUGHING, ease: 'drop' },
      { at: COUGHED + 0.14, pose: WEARY },
      { at: READY, pose: HAMMER_UP, ease: 'snap' },
      { at: LAST_STRIKE, pose: HAMMER_DOWN, ease: 'drop' },
      { at: LAST_STRIKE + 0.06, pose: HAMMER_DOWN },
      { at: LAST_STRIKE + 0.24, pose: WATCHING },
      { at: LAST_STRIKE + 0.42, pose: WATCHING },
      { at: CAUGHT, pose: { ...CATCHING, y: 2 } },
      {
        at: CAUGHT + 0.08,
        pose: { ...CATCHING, rightArm: [-2.5, -0.25], bend: 0.1 },
        ease: 'drop',
      },
      { at: BRANDISHED, pose: CATCHING, ease: 'snap' },
      {
        at: STEPPED,
        pose: {
          ...GIVING,
          x: 1,
          // The foot that carries him stays where it is
          z: 2.5,
          size: 1.07,
          rightArm: [-2.1, -0.05],
          leftArm: [-0.8, 0.2],
          rightLeg: [-0.25, -0.08],
          leftLeg: [0.22, 0.08],
          bend: 0.1,
        },
        ease: 'linear',
      },
      { at: OFFERED, pose: GIVING },
      { at: GIVEN_AT, pose: GIVEN },
      { at: GONE - 0.18, pose: { ...GIVEN, bend: -0.05 } },
      { at: GONE - 0.06, pose: { ...GIVEN, bend: 0.36, y: 1 }, ease: 'snap' },
      { at: GONE + 0.1, pose: GIVEN },
      ...alternate(
        [
          {
            ...SHAKING,
            turn: 0.3,
            head: [0.1, 0.35, 0],
            rightArm: [0, -0.4],
          },
          {
            ...SHAKING,
            turn: -0.3,
            head: [0.1, -0.35, 0],
            leftArm: [0, 0.4],
          },
        ],
        { from: SHAKEN, step: 0.09, count: 4 },
      ),
      { at: HOPS, pose: { ...SHAKING, bend: 0.3 } },
      { at: HOPS + 0.12, pose: { z: 4, y: 4, size: 1.1 }, ease: 'snap' },
      { at: HOPS + 0.24, pose: { bend: 0.16 }, ease: 'drop' },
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
            pulse(seconds, SECOND_STRIKE + 0.03, 0.06) +
            pulse(seconds, LAST_STRIKE + 0.03, 0.06);
          return {
            x: ANVIL_AT[0],
            y: ANVIL_AT[1],
            z: ANVIL_AT[2],
            turn: 0.2,
            size:
              sizeBetween(seconds, -0.06, OFFERED - 0.1) * (1 - 0.1 * struck),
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
                shade:
                  pulse(seconds, FIRST_STRIKE, 0.15) +
                  pulse(seconds, SECOND_STRIKE, 0.15),
              },
      },
      carried(HAMMER, 'right-hand', { from: -0.1, to: CAUGHT - 0.04 }),
      creeper(RIGHT_CREEPER, FIRST_CREEPER, FIRST_BOOM),
      creeper(LEFT_CREEPER, SECOND_CREEPER, SECOND_BOOM),
      fireball(RIGHT_CREEPER, FIRST_BOOM),
      fireball(LEFT_CREEPER, SECOND_BOOM),
      carried(CHEST_SOOT, 'chest', { from: FIRST_BOOM, to: SHAKEN + 0.34 }),
      carried(FACE_SOOT, 'head', { from: FIRST_BOOM, to: SHAKEN + 0.34 }),
      carried(MORE_CHEST_SOOT, 'chest', {
        from: SECOND_BOOM,
        to: SHAKEN + 0.34,
      }),
      carried(MORE_FACE_SOOT, 'head', { from: SECOND_BOOM, to: SHAKEN + 0.34 }),
      { model: SWORD, placeAt: swordPlace },
    ],
    bursts: [
      { at: FIRST_STRIKE, kind: SPARKS, count: 9, from: [-11, 12, 9] },
      { at: SECOND_STRIKE, kind: SPARKS, count: 6, from: [-11, 12, 9] },
      {
        at: FIRST_BOOM,
        kind: BLAST,
        count: 14,
        from: [15, 12, 6],
        width: 10,
      },
      {
        at: FIRST_BOOM,
        kind: SPLINTERS,
        count: 8,
        from: [4, 24, -4],
        width: 24,
      },
      ...[FIRST_BOOM, SECOND_BOOM].map((boom) => ({
        at: boom + 0.72,
        kind: 'dust' as const,
        count: 5,
        from: [0, 1, -4] as const,
        width: 44,
      })),
      { at: STAMP, kind: 'dust', count: 6, from: [2, 1, 6], width: 30 },
      {
        at: SECOND_BOOM,
        kind: BLAST,
        count: 14,
        from: [-14, 12, 4],
        width: 10,
      },
      {
        at: SECOND_BOOM,
        kind: SPLINTERS,
        count: 8,
        from: [0, 24, -4],
        width: 24,
      },
      {
        at: SECOND_BOOM + 0.1,
        until: SECOND_BOOM + 0.6,
        kind: 'smoke',
        count: 5,
        from: [2, 30, -5],
        width: 14,
      },
      { at: COUGHED, kind: COUGH, count: 4, from: [0, 20, 12], width: 3 },
      { at: LAST_STRIKE, kind: BLUE_SPARKS, count: 14, from: [-11, 12, 9] },
      {
        at: OFFERED,
        until: GONE - 0.2,
        kind: { ...BLUE_SPARKS, speed: [8, 20], gravity: -6, spread: 1 },
        count: 6,
        from: [0, 22, -4],
        width: 36,
      },
      { at: GONE, kind: BLUE_SPARKS, count: 6, from: [0, 23, 34], width: 20 },
      { at: SHAKEN, kind: SOOT_FALLING, count: 10, from: [0, 20, 6], width: 9 },
    ],
    shocks: [FIRST_BOOM, SECOND_BOOM],
  },
};
