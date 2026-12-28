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
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { CHEERING } from '../../../../characters/animation/toolbox/poses';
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
  CLOD,
  COUGH,
  CREEPER,
  CREEPER_BODY,
  CREEPER_FEET,
  CREEPER_OTHER_FEET,
  FACE_SOOT,
  FIREBALL,
  FORGE,
  type ForgePart,
  HAMMER,
  HISS,
  INGOT,
  MORE_CHEST_SOOT,
  MORE_FACE_SOOT,
  PUFF,
  SMALL_CLOUD,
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
/** With a blade in his hand, he puts everything back a second time. */
const STAMP_AGAIN = 7.46;
const REBUILT_AGAIN = 7.74;
const SATISFIED = 7.94;
const THIRD_CREEPER = 7.96;
/** Out of the ground, he takes his first step. */
const SETS_OFF = 8.12;
const ARRIVED = 8.6;
const HEARD_AGAIN = 8.72;
/** His head says no, three times. */
const REFUSED = 9.26;
const REMEMBERED = 9.46;
const FACED = 9.62;
const WOUND_UP = 9.86;
/** The sword leaves on the way, when his hand is at its highest. */
const RELEASED = 9.91;
const ARM_DOWN = 9.93;
const HIT = 10.13;
const PLANTED = 10.23;
const CLEARED = 10.67;
const VICTORY = 11.05;
const SHAKEN = 11.23;
/** Clean again, he goes back to his place. */
const HOPS = 11.65;
const SECONDS = 12.05;

const ANVIL_AT: Point = [-11, 0, 7];
const RIGHT_CREEPER: Point = [19, 0, 5];
const LEFT_CREEPER: Point = [-23, 0, 1];
/** Where the third one stops: one more step, and he is in the forge. */
const THIRD_AT: Point = [32.2, 0, 5];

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
/** His work is done, his forge is up: he looks at it, and turns his back on everything else. */
const SATISFIED_POSE: DrawnPose = {
  x: 2,
  turn: -0.5,
  rightArm: [-0.15, -0.35],
  leftArm: [0.5, 0.8],
  rightLeg: [0.12, -0.12],
  leftLeg: [-0.12, 0.12],
  bend: -0.18,
  head: [-0.4, 0.05, 0.1],
};
/** « Psssh »: his head first. */
const HEARING_AGAIN: DrawnPose = {
  ...SATISFIED_POSE,
  turn: -0.05,
  leftArm: [0.1, 0.3],
  bend: 0.04,
  head: [0.08, 0.85, 0],
};
/** « Ah non, pas trois fois »: he takes the visitor as his witness. */
const REFUSING: DrawnPose = {
  x: 2,
  turn: 0.12,
  rightArm: [-0.1, -0.4],
  leftArm: [-0.25, 0.75],
  rightLeg: [0.05, -0.14],
  leftLeg: [-0.05, 0.14],
  bend: 0.12,
  head: [0.06, 0, 0],
};
/** But this time, he has something in his hand. */
const REMEMBERING: DrawnPose = {
  ...REFUSING,
  turn: 0,
  rightArm: [-1.25, -0.55],
  leftArm: [0.1, 0.3],
  bend: 0,
  head: [0.1, -0.6, -0.12],
};
/** Both of them, eye to eye. */
const FACING: DrawnPose = {
  ...REMEMBERING,
  turn: 0.3,
  rightArm: [-1.1, -0.55],
  bend: 0.12,
  head: [0.1, 0.5, 0.08],
};
/** All his weight on the foot behind, one hand towards his target. */
const WINDING_UP: DrawnPose = {
  x: -1,
  turn: 0.95,
  rightArm: [-3.35, -0.2],
  leftArm: [-1.45, 0.15],
  rightLeg: [0.35, -0.12],
  leftLeg: [-0.75, 0.1],
  bend: -0.32,
  lean: 0.12,
  head: [0.2, 0.1, 0],
};
const THROWING: DrawnPose = {
  x: 2,
  turn: 0.85,
  rightArm: [-1.75, 0],
  leftArm: [0.5, 0.5],
  rightLeg: [0.5, -0.1],
  leftLeg: [-0.5, 0.1],
  bend: 0.32,
  lean: -0.05,
  head: [-0.2, 0.05, 0],
};
/** His arm goes on after the sword has left. */
const THROWN: DrawnPose = {
  ...THROWING,
  x: 3,
  turn: 0.75,
  rightArm: [-0.7, 0.25],
  bend: 0.5,
  head: [-0.4, 0.05, 0],
};
/** Both fists up, a small jump forward: his head stays out of the roof. */
const VICTORIOUS: DrawnPose = {
  ...CHEERING,
  x: 2,
  z: 5,
  turn: 0.12,
};
const SHAKING: DrawnPose = {
  x: VICTORIOUS.x,
  z: VICTORIOUS.z,
  rightLeg: VICTORIOUS.rightLeg,
  leftLeg: VICTORIOUS.leftLeg,
};

/** A little askew, once it is put back in a hurry. */
const ASKEW = 0.09;
/** The second time, he does not even try. */
const MORE_ASKEW = 0.14;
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

/** Blown up twice, put back twice. */
function forgePlace(part: ForgePart, rank: number, seconds: number): PropPlace {
  const isSecond = seconds >= SECOND_BOOM;
  const boom = isSecond ? SECOND_BOOM : FIRST_BOOM;
  const [stamp, rebuilt] = isSecond
    ? [STAMP_AGAIN, REBUILT_AGAIN]
    : [STAMP, REBUILT];
  const back = progress(seconds, stamp, rebuilt, 'snap');
  const side = rank % 2 === 0 ? 1 : -1;
  const tilt = side * ASKEW;
  const away = blownPlace(part, tilt, Math.max(0, seconds - boom));
  const crooked = isSecond
    ? side * mix(ASKEW, MORE_ASKEW, progress(seconds, stamp, rebuilt))
    : tilt * progress(seconds, stamp, rebuilt);
  const [x, y, z] = part.home;
  return {
    x: mix(away.x, x, back),
    y: Math.max(2, mix(away.y, y, back)),
    z,
    spin: crooked + away.spin * (1 - back),
    roll: away.roll * (1 - back),
    size: sizeBetween(seconds, -0.06, HOPS + 0.1),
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

/** How far he goes with each step: the foot on the ground does not slide. */
const STRIDE = 3;
const STEPS = 2;

/** Where a pair of feet is around him, and how high, after some steps. */
function footOffset(steps: number, isFirst: boolean) {
  const part = steps % 1;
  const isPlanted = Math.floor(steps) % 2 === (isFirst ? 0 : 1);
  return isPlanted
    ? { along: STRIDE * (0.5 - part), up: 0 }
    : {
        along: STRIDE * (progress(part, 0, 1) - 0.5),
        up: 2.2 * arc(part, 0, 1) * progress(STEPS - steps, 0, 0.3),
      };
}

/**
 * The third one comes out of the ground like the two others, inside the picture: its edge would cut him in two. Then he
 * walks up to the forge. The sword is there before he blows up.
 */
function thirdCreeper(
  model: PropTrack['model'],
  feet?: { isFirst: boolean },
): PropTrack {
  const [x, y, z] = THIRD_AT;
  return {
    model,
    placeAt: (seconds, onScreen = seconds) => {
      const struck = progress(seconds, HIT, HIT + 0.14, 'linear');
      if (seconds < THIRD_CREEPER || struck >= 1) {
        return null;
      }
      const steps = STEPS * progress(seconds, SETS_OFF, ARRIVED, 'linear');
      const { along, up } = feet
        ? footOffset(steps, feet.isFirst)
        : { along: 0, up: 0.9 * arc(steps % 1, 0, 1) };
      const waddle = feet ? 0 : 0.07 * Math.sin(steps * Math.PI);
      const rising = progress(
        seconds,
        THIRD_CREEPER,
        THIRD_CREEPER + 0.12,
        'snap',
      );
      const arrived = progress(seconds, ARRIVED - 0.1, ARRIVED + 0.15);
      const swelling = progress(seconds, REMEMBERED, HIT);
      const blink = 0.45 * (1 - Math.cos(onScreen * BLINKS * 2 * Math.PI));
      return {
        x: x + STRIDE * (STEPS - steps) - along + 5 * struck,
        y: y + up + 3 * arc(struck, 0, 1),
        z,
        turn: mix(-0.95, -0.5, arrived),
        spin: waddle - 0.4 * struck,
        size: rising * (1 + 0.14 * swelling) * (1 - 0.75 * struck ** 2),
        shade: Math.max(
          mix(arrived * blink, 0.75, swelling * 0.8),
          // White as soon as the blade is in him, and as long as the image holds
          seconds >= HIT ? 1 : 0,
        ),
      };
    },
  };
}

/** What is left of him: a small cloud, that opens at once and is gone. */
const puff: PropTrack = {
  model: PUFF,
  placeAt: (seconds) => {
    const part = progress(seconds, HIT + 0.06, HIT + 0.44, 'linear');
    return part <= 0 || part >= 1
      ? null
      : {
          x: THIRD_AT[0] + 1,
          y: 11 + 5 * part,
          z: THIRD_AT[2] + 3,
          spin: 0.5 * part,
          size: Math.sin(Math.sqrt(part) * Math.PI),
        };
  },
};

interface WristMoment {
  at: number;
  roll: number;
}

const UPRIGHT = -Math.PI / 2;
/** From the middle of the sword to where he holds it. */
const GRIP = 9;
/** How his wrist is bent: 0, the blade goes on straight away from his fist. */
const WRIST: readonly WristMoment[] = [
  { at: CAUGHT, roll: 1.18 },
  { at: BRANDISHED, roll: 1.18 },
  { at: STAMP_AGAIN, roll: 0.6 },
  { at: SATISFIED, roll: 0.5 },
  { at: REFUSED, roll: 0.5 },
  { at: REMEMBERED, roll: -0.3 },
  { at: FACED, roll: -0.3 },
  { at: WOUND_UP, roll: 0.35 },
  { at: ARM_DOWN, roll: 0.75 },
];

/** From the toss to the throw, the sword is in his fist, whatever he does with it. */
const heldSword: PropTrack = {
  model: SWORD,
  on: 'right-hand',
  placeAt: (seconds) => {
    if (seconds < CAUGHT || seconds >= RELEASED) {
      return null;
    }
    const next = WRIST.findIndex(({ at }) => at > seconds);
    const from = WRIST[next - 1];
    const to = WRIST[next];
    const roll = mix(from.roll, to.roll, progress(seconds, from.at, to.at));
    return {
      x: 0,
      y: -GRIP * Math.sin(roll),
      z: GRIP * Math.cos(roll),
      roll,
    };
  },
};

/** Where the middle of the sword is when he catches it, then when he lets it go: the test follows his hand. */
const CAUGHT_AT: Point = [-8.3, 40.5, 0];
const RELEASED_AT: Point = [-3.3, 36.6, 7.4];
const RELEASED_ROLL = -0.65;
const RELEASED_TURN = 0.87;
const HIT_AT: Point = [THIRD_AT[0] - 7, 14, 7];
/** Its point in the ground, that nothing draws: a clod hides it. */
const PLANTED_AT: Point = [THIRD_AT[0] + 1, 10.4, 7];
const PLANTED_ROLL = 2 * Math.PI + Math.PI / 2 - 0.2;

/** Out of the anvil, twice around in the air, and down into his hand. */
function tossedSword(seconds: number): PropPlace {
  const part = (seconds - LAST_STRIKE) / (CAUGHT - LAST_STRIKE);
  const from = 13;
  const highest = 45;
  // It has gone up for the part of the time that brings it down to his hand
  const down = Math.sqrt((highest - CAUGHT_AT[1]) / (highest - from));
  const top = 1 / (1 + down);
  return {
    x: mix(-11, CAUGHT_AT[0], part),
    y: highest - (highest - from) * ((part - top) / top) ** 2,
    z: mix(8, CAUGHT_AT[2], part),
    turn: Math.PI / 2,
    roll: UPRIGHT * 9 * part,
    size: sizeBetween(seconds, LAST_STRIKE - 0.12, SECONDS),
  };
}

/** Straight to the creeper, head over heels, then into the ground where he was: it still trembles. */
function thrownSword(seconds: number): PropPlace {
  const isFlying = seconds < HIT;
  const part = isFlying
    ? progress(seconds, RELEASED, HIT, 'linear')
    : progress(seconds, HIT, PLANTED, 'linear');
  const [from, to] = isFlying ? [RELEASED_AT, HIT_AT] : [HIT_AT, PLANTED_AT];
  const hitRoll = 2 * Math.PI + 0.25;
  const [first, last] = isFlying
    ? [RELEASED_ROLL, hitRoll]
    : [hitRoll, PLANTED_ROLL];
  const since = Math.max(0, seconds - PLANTED);
  return {
    x: mix(from[0], to[0], part),
    y: mix(from[1], to[1], part) + (isFlying ? 3 * arc(part, 0, 1) : 0),
    z: mix(from[2], to[2], part),
    turn: mix(RELEASED_TURN, Math.PI / 2, isFlying ? part : 1),
    roll:
      mix(first, last, part) +
      0.28 * Math.exp(-7 * since) * Math.sin(since * 45),
    size: sizeBetween(seconds, LAST_STRIKE, HOPS + 0.1),
  };
}

const freeSword: PropTrack = {
  model: SWORD,
  placeAt: (seconds) => {
    if (seconds >= LAST_STRIKE && seconds < CAUGHT) {
      return tossedSword(seconds);
    }
    return seconds >= RELEASED && seconds < SECONDS
      ? thrownSword(seconds)
      : null;
  },
};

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
    { name: 'stamps-again', until: STAMP_AGAIN },
    { name: 'puts-it-back-again', until: REBUILT_AGAIN },
    { name: 'satisfied', until: SATISFIED, hold: 0.25 },
    { name: 'third-one-comes', until: ARRIVED, hold: 0.25 },
    { name: 'hears-it', until: HEARD_AGAIN, lasts: 0.14, hold: 0.35 },
    { name: 'not-three-times', until: REFUSED, hold: 0.26 },
    { name: 'remembers-his-sword', until: REMEMBERED, hold: 0.15 },
    { name: 'silence', until: FACED, hold: 0.45 },
    { name: 'winds-up', until: WOUND_UP, hold: 0.1 },
    { name: 'throws', until: HIT, hold: 0.1 },
    { name: 'hits', until: PLANTED },
    { name: 'only-a-cloud', until: CLEARED, hold: 0.25 },
    { name: 'victory', until: VICTORY, hold: 0.6 },
    { name: 'shakes', until: HOPS },
    { name: 'hops-back', until: SECONDS },
  ],
};

/**
 * The smith of the Confrérie des Commères opens his forge on 21 July 2020, season 4. That very day, at 12:33 UTC, he
 * asks on Discord for potions of invisibility: « ca fait 2 fois qu'un creeper explose ma forge » (message
 * 735112260254695507): both explosions had already happened. Fiches tanyuom and
 * s4-forge-des-commeres, whose pictures give the colours of the forge.
 *
 * Invented for the stage: the sword, how fast the forge is put back, and the third creeper, whom he stops by throwing
 * his sword at him. No source tells of a third one.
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
      // Down from there with both feet, and everything goes back up
      { at: 7.28, pose: { ...VEXED, rightArm: [-2.2, -0.4], bend: 0.4 } },
      {
        at: 7.38,
        pose: {
          ...VEXED,
          y: 5,
          rightArm: [-1.6, -0.6],
          leftArm: [-0.7, 0.9],
          rightLeg: [-0.75, -0.2],
          leftLeg: [-0.75, 0.2],
          bend: 0,
        },
        ease: 'snap',
      },
      {
        at: STAMP_AGAIN,
        pose: { ...VEXED, rightArm: [-0.4, -0.5], bend: 0.34 },
        ease: 'drop',
      },
      { at: 7.58, pose: { ...VEXED, rightArm: [-0.2, -0.45], bend: 0.1 } },
      { at: SATISFIED, pose: SATISFIED_POSE },
      // He nods, and sees nothing of what comes
      { at: 8.14, pose: { ...SATISFIED_POSE, head: [0.02, 0.05, 0.1] } },
      { at: 8.34, pose: { ...SATISFIED_POSE, head: [-0.42, 0.05, 0.1] } },
      { at: ARRIVED, pose: { ...SATISFIED_POSE, bend: -0.2 } },
      { at: HEARD_AGAIN, pose: HEARING_AGAIN, ease: 'snap' },
      { at: 8.86, pose: { ...REFUSING, head: [0.06, -0.4, 0.04] } },
      { at: 9.0, pose: { ...REFUSING, head: [0.06, 0.42, -0.04] } },
      { at: 9.14, pose: { ...REFUSING, head: [0.06, -0.38, 0.04] } },
      { at: REFUSED, pose: REFUSING },
      { at: REMEMBERED, pose: REMEMBERING },
      { at: FACED, pose: FACING },
      { at: WOUND_UP, pose: WINDING_UP },
      { at: ARM_DOWN, pose: THROWING, ease: 'drop' },
      { at: ARM_DOWN + 0.1, pose: THROWN, ease: 'linear' },
      { at: PLANTED, pose: { ...THROWN, bend: 0.42 } },
      {
        at: CLEARED,
        pose: { ...THROWN, bend: 0.2, rightArm: [-0.3, -0.1] },
      },
      {
        at: CLEARED + 0.12,
        pose: { x: 2, turn: 0.4, bend: 0.42, rightArm: [0.5, -0.3] },
      },
      {
        at: CLEARED + 0.24,
        pose: { ...VICTORIOUS, y: 2, rightLeg: [-0.5, -0.2] },
        ease: 'snap',
      },
      { at: VICTORY - 0.04, pose: { ...VICTORIOUS, bend: 0.1 }, ease: 'drop' },
      { at: VICTORY, pose: VICTORIOUS },
      ...alternate(
        [
          { ...SHAKING, turn: 0.3, head: [0.1, 0.35, 0], rightArm: [0, -0.4] },
          { ...SHAKING, turn: -0.3, head: [0.1, -0.35, 0], leftArm: [0, 0.4] },
        ],
        { from: SHAKEN, step: 0.09, count: 4 },
      ),
      { at: HOPS, pose: { ...SHAKING, bend: 0.3 } },
      { at: HOPS + 0.12, pose: { x: 1, y: 4 }, ease: 'snap' },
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
            size: sizeBetween(seconds, -0.06, HOPS + 0.1) * (1 - 0.1 * struck),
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
      heldSword,
      freeSword,
      thirdCreeper(CREEPER_BODY),
      thirdCreeper(CREEPER_FEET, { isFirst: true }),
      thirdCreeper(CREEPER_OTHER_FEET, { isFirst: false }),
      puff,
      {
        model: CLOD,
        placeAt: (seconds) => ({
          x: PLANTED_AT[0] + 1.5,
          y: 0,
          z: PLANTED_AT[2],
          turn: 0.3,
          size:
            seconds < PLANTED - 0.03
              ? 0
              : sizeBetween(seconds, PLANTED - 0.15, HOPS + 0.1),
        }),
      },
    ],
    bursts: [
      { at: FIRST_STRIKE, kind: SPARKS, count: 9, from: [-11, 12, 9] },
      { at: SECOND_STRIKE, kind: SPARKS, count: 6, from: [-11, 12, 9] },
      {
        at: FIRST_BOOM,
        kind: BLAST,
        count: 13,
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
        count: 13,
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
      { at: LAST_STRIKE, kind: BLUE_SPARKS, count: 11, from: [-11, 12, 9] },
      { at: STAMP_AGAIN, kind: 'dust', count: 4, from: [2, 1, 6], width: 30 },
      {
        at: ARRIVED,
        until: FACED,
        kind: HISS,
        count: 5,
        from: [THIRD_AT[0], 23, THIRD_AT[2]],
        width: 8,
      },
      {
        at: HIT + 0.06,
        kind: SMALL_CLOUD,
        count: 9,
        from: [THIRD_AT[0] + 1, 13, THIRD_AT[2] + 3],
        width: 8,
      },
      {
        at: PLANTED,
        kind: 'dust',
        count: 2,
        from: [PLANTED_AT[0], 1, PLANTED_AT[2]],
        width: 4,
      },
      { at: SHAKEN, kind: SOOT_FALLING, count: 7, from: [2, 20, 6], width: 9 },
    ],
    shocks: [FIRST_BOOM, SECOND_BOOM],
  },
};
