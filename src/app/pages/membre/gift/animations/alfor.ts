import {
  alternate,
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  type DrawnPose,
  mix,
  mixPoses,
  type Pose,
} from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  type Footfall,
  plantedWalk,
} from '../../../../characters/animation/toolbox/steps';
import {
  carried,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import {
  BASE_APPEARS,
  BASE_FALLS_FROM,
  BASE_LANDS,
  CAGE_FALLS_FROM,
  CAGE_LANDS,
  CAUGHT,
  FACTORY_LEAVES,
  FIRST_VRM,
  FULL_THROTTLE,
  handlebarAt,
  hangingFromTheBar,
  LATE_PEARL,
  LETS_GO,
  partOfFactory,
  residentAt,
  RIDER_TURN,
  SECOND_VRM,
  standingAtTheBar,
  TEN_TIMES,
  throttle,
  TOP_FALLS_FROM,
  TOP_LANDS,
  windUp,
} from './alfor-factory';
import {
  CHEST,
  EXHAUST,
  FACTORY_BASE,
  FACTORY_CAGE,
  FACTORY_TOP,
  HANDLEBAR,
  HARVEST,
  HEAP,
  HEAP_HEIGHT,
  PEARL_BALL,
  PEARL_FOUNTAIN,
  PEARLS,
  RESIDENT,
  VIOLET_SMOKE,
  VIOLET_SPARKS,
  VRM,
  VRRM,
} from './alfor-props';

/** He looks at it from top to bottom, then walks to the handlebar. */
const ADMIRED = TOP_LANDS + 0.16;
const SETS_OFF = ADMIRED + 1.16;
/** He is in a hurry, but one can follow his feet. */
const STEP = 0.4;
/** Feet together in front of the machine: he rubs his hands, then steps up to it. */
const STOPS = SETS_OFF + 3 * STEP;
const RUB = 0.1;
const STEPS_UP = STOPS + 5 * RUB;
const ARRIVES = STEPS_UP + STEP;
const GRABS = ARRIVES + 0.12;
/** He looks at the visitor before he starts, then again before he gives everything. */
const WATCH_THIS = GRABS + 0.1;
const NODDED = TEN_TIMES + 0.74;
const LANDS = LETS_GO + 0.42;
/** It goes up, then comes down much faster. */
const PEARL_TURNS = LATE_PEARL + 0.5;
const PEARL_FALLS = PEARL_TURNS + 0.16;
/** The pearl has reached the ground. */
const STUNNED = PEARL_FALLS + 0.44;
/** Nothing up there: it did not come from the sky. */
const SEARCHED = CAUGHT - 0.14;
/** The other one had time to hide before he looks. */
const LOOKS_ROUND = CAUGHT + 0.12;
const PROUD_AGAIN = CAUGHT + 0.52;
const LEAVES = PROUD_AGAIN + 0.06;
const SECONDS = LEAVES + 0.36;
const HEAP_X = -7;

/** Both hands on the ground: let there be a factory. */
const SUMMONING: DrawnPose = {
  turn: 0.45,
  x: -7,
  bend: 0.62,
  rightArm: [-0.95, -0.25],
  leftArm: [-0.95, 0.25],
  rightLeg: [-0.75, -0.25],
  leftLeg: [0.45, 0.2],
  head: [-0.75, 0, 0],
};
const AMAZED: DrawnPose = {
  turn: 0.6,
  x: -10,
  z: -4,
  bend: -0.15,
  rightArm: [-0.4, -1.1],
  leftArm: [-0.4, 1.1],
  rightLeg: [0.1, -0.2],
  leftLeg: [-0.1, 0.2],
  head: [-0.25, 0, 0],
};

const FURTHER_BACK: DrawnPose = { ...AMAZED, x: -13, z: -8 };

/** Fists on his hips: look at that! Each part that lands makes him hop further back. */
const ADMIRING: DrawnPose = {
  turn: 0.55,
  x: -15.5,
  z: -12,
  bend: -0.14,
  rightArm: [0.1, -0.75],
  leftArm: [0.1, 0.75],
  rightLeg: [0.05, 0],
  leftLeg: [-0.05, 0],
  head: [-0.25, 0.35, 0.1],
};
/** What a fine machine, down to its feet. */
const ADMIRING_ITS_FEET: DrawnPose = {
  ...ADMIRING,
  bend: 0.3,
  rightArm: [0.1, -0.6],
  head: [0.18, 0.5, 0],
};
const ADMIRING_ITS_TOP: DrawnPose = {
  ...ADMIRING,
  bend: -0.2,
  head: [-0.28, 0.3, 0.16],
};

/** His left arm goes with his right foot. */
const RIGHT_FOOT_FIRST: DrawnPose = {
  turn: 1,
  // Turning brings his left foot back: it stays where it is
  z: -11.36,
  bend: 0.06,
  rightArm: [0.4, -0.12],
  leftArm: [-0.5, 0.12],
  head: [-0.08, -0.1, 0.05],
};
const THEN_THE_LEFT_ONE: DrawnPose = {
  ...RIGHT_FOOT_FIRST,
  z: -11.9,
  rightArm: [-0.5, -0.12],
  leftArm: [0.4, 0.12],
  head: [-0.08, -0.1, -0.05],
};
/** In front of the machine, he rubs his hands: one goes up, the other one down. */
const RUBBING_HIS_HANDS: DrawnPose = {
  x: -9,
  turn: 0.95,
  z: -12.5,
  bend: 0.12,
  rightArm: [-1.6, 0.42],
  leftArm: [-1.1, -0.42],
  head: [0.1, -0.3, 0.08],
};
const THE_OTHER_WAY: DrawnPose = {
  ...RUBBING_HIS_HANDS,
  bend: 0.18,
  rightArm: [-1.1, 0.42],
  leftArm: [-1.6, -0.42],
  head: [0.14, -0.34, 0],
};
/** His legs are apart: he is a little lower, and his feet stay on the ground. */
const BAR_STANCE = -0.9;
const REACHING: DrawnPose = {
  turn: 0.95,
  y: BAR_STANCE,
  z: -13,
  bend: 0.32,
  rightArm: [-2.05, 0.04],
  leftArm: [-2.05, -0.04],
  head: [-0.25, -0.1, 0],
};
const WALK_TO_THE_MACHINE: readonly Footfall[] = [
  { x: -15.5, pose: ADMIRING_ITS_TOP },
  { x: -12.5, pose: RIGHT_FOOT_FIRST },
  { x: -9, pose: THEN_THE_LEFT_ONE },
  { x: -9, pose: THE_OTHER_WAY },
];
/** That is where his feet stay while he holds the handlebar. */
const LAST_STEP: readonly Footfall[] = [
  { x: -9, pose: RUBBING_HIS_HANDS },
  { x: 0.5, pose: REACHING },
];

/** The visitor is on his right. */
const TO_VISITOR = -0.75;

/** Every image of the ride follows the handlebar: his fists never leave it. */
function riding(seconds: number): Pose {
  const flying = progress(seconds, FULL_THROTTLE, FULL_THROTTLE + 0.16);
  const standingUp = atTheBar(seconds);
  return flying === 0
    ? standingUp
    : mixPoses(standingUp, carriedAway(seconds), flying);
}

function atTheBar(seconds: number): Pose {
  const gas = Math.min(1, throttle(seconds) * 1.3);
  const glance =
    progress(seconds, GRABS, WATCH_THIS) -
    progress(seconds, WATCH_THIS, WATCH_THIS + 0.1) +
    progress(seconds, TEN_TIMES, TEN_TIMES + 0.12) -
    progress(seconds, NODDED, NODDED + 0.12);
  // Not bad… then: you will see
  const nod =
    0.7 * arc(seconds, FIRST_VRM + 0.36, FIRST_VRM + 0.62) +
    // Yes, yes: ten times faster
    arc(seconds, TEN_TIMES + 0.14, TEN_TIMES + 0.42) +
    arc(seconds, TEN_TIMES + 0.42, NODDED - 0.04);
  const rattle = Math.sin(seconds * 75) * gas * 0.07;
  return standingAtTheBar(
    {
      bend: mix(0.42, -0.12, gas) + windUp(seconds) * 0.34 + nod * 0.2,
      y: mix(BAR_STANCE, 0, gas) + Math.max(0, gas - 0.4) * 4,
      rightLeg: [mix(0.44, 0.25, gas), -0.14],
      leftLeg: [mix(-0.36, -0.3, gas), 0.14],
      head: [
        mix(-0.3, -0.35, gas) + glance * 0.15 + nod * 0.4,
        glance * TO_VISITOR - 0.2,
        rattle - glance * 0.22,
      ],
    },
    seconds,
  );
}

/** Like a flag behind the handlebar. */
function carriedAway(seconds: number): Pose {
  const flutter = Math.sin(seconds * 34);
  return hangingFromTheBar(
    {
      lean: -0.97 + Math.sin(seconds * 13) * 0.05,
      bend: 0.05,
      rightLeg: [0.25 + flutter * 0.4, -0.22],
      leftLeg: [0.25 - flutter * 0.4, 0.22],
      head: [-0.25, -0.85, 0.45 + flutter * 0.13],
    },
    -2.4,
    seconds,
  );
}

/** The engine shakes 14 times per second: fewer images, and his fists would slip off. */
const RIDE_STEP = 1 / 60;
const RIDE_IMAGES = Math.floor((LETS_GO - GRABS) / RIDE_STEP);
const ride = Array.from({ length: RIDE_IMAGES + 1 }, (_, rank): Keyframe => {
  const at = GRABS + rank * RIDE_STEP;
  return { at, pose: riding(at), ease: rank === 0 ? 'snap' : 'linear' };
});

const STAR: DrawnPose = {
  turn: 0.1,
  x: HEAP_X,
  y: 17.5,
  rightArm: [-0.2, -2.1],
  leftArm: [-0.2, 2.1],
  rightLeg: [0, -0.75],
  leftLeg: [0, 0.75],
  head: [-0.05, 0.1, 0.12],
  lean: 0.14,
};
/** On his heap: one hand on the hip, the other one offers the biggest pearl. */
const PROUD: DrawnPose = {
  turn: -0.15,
  x: HEAP_X,
  y: HEAP_HEIGHT,
  rightArm: [0.15, -0.75],
  leftArm: [-1.5, 0.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  bend: -0.1,
  head: [-0.22, 0.1, 0],
};
const SQUASHED: DrawnPose = {
  ...PROUD,
  bend: 0.4,
  rightLeg: [-0.7, -0.35],
  leftLeg: [-0.7, 0.35],
  rightArm: [0.3, -1.1],
  leftArm: [-0.6, 1.1],
  head: [-0.4, 0.1, 0],
};
const BONK: DrawnPose = {
  ...PROUD,
  y: HEAP_HEIGHT - 0.8,
  bend: 0.14,
  head: [0.35, 0.1, 0.12],
};

/** It came from above: up there, on one side… */
const SEARCHING_THE_SKY: DrawnPose = {
  ...PROUD,
  turn: -0.4,
  bend: -0.2,
  leftArm: [-0.9, 0.6],
  head: [-0.6, -0.4, -0.12],
};
/** … and on the other. */
const SEARCHING_FURTHER: DrawnPose = {
  ...SEARCHING_THE_SKY,
  turn: 0.05,
  head: [-0.62, 0.35, 0.14],
};
/** Who threw that? */
const LOOKING_FOR_IT: DrawnPose = {
  ...PROUD,
  bend: 0.02,
  leftArm: [-1.1, 0.75],
  head: [-0.12, 0.9, 0.08],
};
/** Nothing can happen to him any more. */
const PUFFED_UP: DrawnPose = {
  ...PROUD,
  bend: -0.24,
  leftArm: [-1.75, 0.75],
  head: [-0.42, 0.1, -0.06],
};

const CHEST_PLACE = { x: 17, y: 0, z: 7.6, turn: -0.12 } as const;

/** How full the chest is: a few pearls, some more, then far too many. */
function harvest(seconds: number): number {
  return (
    0.25 * progress(seconds, FIRST_VRM + 0.3, FIRST_VRM + 0.5) +
    0.3 * progress(seconds, SECOND_VRM + 0.3, SECOND_VRM + 0.5) +
    0.45 * progress(seconds, FULL_THROTTLE + 0.2, FULL_THROTTLE + 1)
  );
}

/** A word that jumps out of the exhaust pipe. */
function shouted(
  { at, gone }: { at: number; gone: number },
  { size, right, up }: { size: number; right: number; up: number },
) {
  return (seconds: number) => {
    const out = progress(seconds, at, at + 0.16, 'snap');
    const drift = progress(seconds, at, gone, 'linear');
    const shiver = Math.sin(seconds * 80) * 0.5 * throttle(seconds);
    return {
      x: mix(28, right, out) + shiver,
      y: mix(17, up, out) + drift * 2,
      z: 2,
      spin: 0.12 + shiver * 0.06,
      shade: 0.5 + 0.48 * Math.sin(seconds * 40),
      size:
        size *
        (progress(seconds, at, at + 0.14, 'snap') -
          progress(seconds, gone - 0.1, gone)),
    };
  };
}

const PEARL_LEAVES = { x: 15, y: 22 } as const;
const PEARL_TOP = 54;
/** From the funnel to the top of his skull, over everyone, then off to the left. */
function latePearlAt(seconds: number): PropPlace | null {
  if (seconds < LATE_PEARL) {
    return null;
  }
  const flown = progress(seconds, LATE_PEARL, PEARL_FALLS, 'linear');
  const slowing = 1 - progress(seconds, LATE_PEARL, PEARL_TURNS, 'linear');
  const falling = progress(seconds, PEARL_TURNS, PEARL_FALLS, 'drop');
  const off = progress(seconds, PEARL_FALLS, PEARL_FALLS + 0.42, 'linear');
  const top = HEAP_HEIGHT + 34.5;
  return {
    x: mix(PEARL_LEAVES.x, HEAP_X, flown) - off * 17,
    y:
      mix(PEARL_TOP, PEARL_LEAVES.y, slowing * slowing) -
      (PEARL_TOP - top) * falling -
      off * off * top +
      arc(seconds, PEARL_FALLS, PEARL_FALLS + 0.42) * 9,
    z: mix(-3, -4, flown) + off * 8,
    spin: flown * 4 + off * 5,
    size: sizeBetween(seconds, LATE_PEARL - 0.06, PROUD_AGAIN) * 0.9,
  };
}

/** Time follows his moves; the engine and what flies keep their own speed. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'summons', until: 0.12 },
    { name: 'base-lands', until: BASE_LANDS },
    { name: 'cage-lands', until: CAGE_LANDS },
    { name: 'top-lands', until: TOP_LANDS },
    { name: 'admires-it', until: SETS_OFF, hold: 0.12 },
    { name: 'walks-to-it', until: STOPS },
    { name: 'rubs-his-hands', until: STEPS_UP },
    { name: 'steps-up', until: ARRIVES },
    { name: 'grabs-it', until: GRABS },
    { name: 'watch-this', until: WATCH_THIS, hold: 0.25 },
    { name: 'first-vrm', until: SECOND_VRM - 0.24 },
    { name: 'second-vrm', until: TEN_TIMES },
    { name: 'ten-times-faster', until: NODDED, hold: 0.32 },
    { name: 'winds-up', until: FULL_THROTTLE - 0.07, hold: 0.12 },
    { name: 'full-throttle', until: LETS_GO },
    { name: 'thrown-off', until: LANDS },
    { name: 'proud', until: LANDS + 0.28, hold: 0.32 },
    { name: 'late-pearl', until: PEARL_FALLS },
    { name: 'bonk', until: STUNNED },
    { name: 'searches-the-sky', until: SEARCHED },
    { name: 'who-threw-that', until: CAUGHT + 0.22, hold: 0.3 },
    { name: 'as-if-nothing', until: PROUD_AGAIN, hold: 0.25 },
    { name: 'leaves', until: SECONDS },
  ],
};

/**
 * On 8 April 2020, he shows everyone his enderman farm, so quickly built that Solarius cannot believe it:
 * « VRM VRM très performant », and « sinon elle pourrait aller 10x plus vite ». Event c096. The handlebar and
 * the exhaust pipe are only our way to play these words.
 */
export const STORY: CharacterStory = {
  aura: VIOLET_SPARKS,
  animation: {
    caption: 'Son usine à endermen fait « VRM VRM », 2020',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: [
      { at: 0, pose: {} },
      { at: 0.12, pose: SUMMONING, ease: 'snap' },
      // He pushes, and looks down as it falls
      {
        at: BASE_LANDS,
        pose: { ...SUMMONING, bend: 0.76, head: [-0.45, 0.2, 0] },
      },
      {
        at: BASE_LANDS + 0.1,
        pose: { ...AMAZED, x: -8.5, y: 3, z: -2 },
        ease: 'snap',
      },
      { at: BASE_LANDS + 0.2, pose: AMAZED, ease: 'drop' },
      { at: CAGE_LANDS, pose: AMAZED },
      {
        at: CAGE_LANDS + 0.08,
        pose: { ...FURTHER_BACK, x: -11.7, y: 2, z: -6 },
        ease: 'snap',
      },
      { at: CAGE_LANDS + 0.17, pose: FURTHER_BACK, ease: 'drop' },
      { at: TOP_LANDS, pose: FURTHER_BACK },
      {
        at: TOP_LANDS + 0.08,
        pose: { ...ADMIRING, x: -14.5, y: 2, z: -10 },
        ease: 'snap',
      },
      { at: ADMIRED, pose: ADMIRING, ease: 'drop' },
      { at: ADMIRED + 0.2, pose: ADMIRING },
      { at: ADMIRED + 0.5, pose: ADMIRING_ITS_FEET },
      { at: ADMIRED + 0.68, pose: ADMIRING_ITS_FEET },
      { at: ADMIRED + 1, pose: ADMIRING_ITS_TOP },
      { at: SETS_OFF, pose: { ...ADMIRING_ITS_TOP, bend: -0.16 } },
      ...plantedWalk(WALK_TO_THE_MACHINE, { from: SETS_OFF, step: STEP }),
      ...alternate([RUBBING_HIS_HANDS, THE_OTHER_WAY], {
        from: STOPS + RUB,
        step: RUB,
        count: 5,
      }),
      ...plantedWalk(LAST_STEP, { from: STEPS_UP, step: STEP, first: 'left' }),
      ...ride,
      { at: LETS_GO + 0.13, pose: STAR },
      { at: LETS_GO + 0.24, pose: { ...STAR, y: 17, lean: -0.1 } },
      { at: LANDS, pose: SQUASHED, ease: 'drop' },
      { at: LANDS + 0.07, pose: SQUASHED },
      { at: LANDS + 0.18, pose: { ...PROUD, y: HEAP_HEIGHT + 2.5 } },
      { at: LANDS + 0.28, pose: PROUD, ease: 'drop' },
      { at: LATE_PEARL, pose: PROUD },
      { at: PEARL_FALLS, pose: PUFFED_UP },
      { at: PEARL_FALLS + 0.05, pose: BONK, ease: 'drop' },
      { at: STUNNED, pose: { ...BONK, bend: 0.1 } },
      { at: STUNNED + 0.18, pose: SEARCHING_THE_SKY },
      { at: STUNNED + 0.42, pose: SEARCHING_THE_SKY },
      { at: STUNNED + 0.62, pose: SEARCHING_FURTHER },
      { at: SEARCHED, pose: { ...SEARCHING_FURTHER, bend: -0.16 } },
      { at: CAUGHT - 0.02, pose: { ...SEARCHING_FURTHER, bend: -0.16 } },
      { at: LOOKS_ROUND, pose: LOOKING_FOR_IT, ease: 'snap' },
      { at: CAUGHT + 0.22, pose: { ...LOOKING_FOR_IT, bend: 0.1 } },
      // Nothing happened: his chin goes up again
      { at: CAUGHT + 0.36, pose: PROUD, ease: 'snap' },
      { at: PROUD_AGAIN, pose: PUFFED_UP },
      { at: LEAVES, pose: PUFFED_UP },
      { at: LEAVES + 0.2, pose: { ...PROUD, y: 0 }, ease: 'drop' },
      { at: SECONDS, pose: { turn: RIDER_TURN * -0.2 } },
    ],
    props: [
      {
        model: FACTORY_BASE,
        placeAt: partOfFactory(BASE_LANDS, BASE_FALLS_FROM, BASE_APPEARS),
      },
      {
        model: FACTORY_CAGE,
        placeAt: partOfFactory(CAGE_LANDS, CAGE_FALLS_FROM),
      },
      { model: FACTORY_TOP, placeAt: partOfFactory(TOP_LANDS, TOP_FALLS_FROM) },
      { model: EXHAUST, placeAt: partOfFactory(TOP_LANDS, TOP_FALLS_FROM) },
      { model: HANDLEBAR, placeAt: handlebarAt },
      { model: RESIDENT, placeAt: residentAt },
      standing(CHEST, { from: TOP_LANDS, to: FACTORY_LEAVES }, CHEST_PLACE),
      {
        model: HARVEST,
        placeAt: (seconds) => ({
          ...CHEST_PLACE,
          y: mix(0.6, 5, harvest(seconds)),
          size:
            harvest(seconds) === 0
              ? 0
              : sizeBetween(seconds, FIRST_VRM, FACTORY_LEAVES),
        }),
      },
      {
        model: VRM,
        placeAt: shouted(
          { at: FIRST_VRM, gone: FIRST_VRM + 0.84 },
          { size: 0.95, right: 21, up: 36 },
        ),
      },
      {
        model: VRM,
        placeAt: shouted(
          { at: SECOND_VRM, gone: SECOND_VRM + 0.84 },
          { size: 1.1, right: 21.5, up: 36.5 },
        ),
      },
      {
        model: VRRM,
        placeAt: shouted(
          // Soon gone: it hides the pearls
          { at: FULL_THROTTLE + 0.02, gone: FULL_THROTTLE + 0.9 },
          { size: 0.8, right: 23.5, up: 36 },
        ),
      },
      {
        model: HEAP,
        placeAt: (seconds) => ({
          x: HEAP_X,
          y: 0,
          z: 0,
          // It grows under him while it rains pearls
          size:
            mix(0.3, 1, progress(seconds, FULL_THROTTLE + 0.6, LETS_GO)) *
            sizeBetween(seconds, FULL_THROTTLE + 0.5, LEAVES + 0.2),
        }),
      },
      carried(
        PEARL_BALL,
        'left-hand',
        { from: LANDS + 0.1, to: LEAVES + 0.16 },
        { x: 0, y: -2.5, z: 3.4, size: 1.25 },
      ),
      {
        // The last one was late
        model: PEARL_BALL,
        placeAt: latePearlAt,
      },
    ],
    bursts: [
      { at: BASE_LANDS, kind: 'dust', count: 8, from: [16, 1, 5], width: 18 },
      {
        at: FIRST_VRM,
        until: FIRST_VRM + 0.1,
        kind: VIOLET_SMOKE,
        count: 5,
        from: [29, 17, -3],
      },
      { at: FIRST_VRM + 0.05, kind: PEARLS, count: 3, from: [16, 20, -8] },
      {
        at: SECOND_VRM,
        until: SECOND_VRM + 0.14,
        kind: VIOLET_SMOKE,
        count: 8,
        from: [29, 17, -3],
      },
      { at: SECOND_VRM + 0.05, kind: PEARLS, count: 6, from: [16, 20, -8] },
      {
        at: FULL_THROTTLE,
        until: LETS_GO,
        kind: VIOLET_SMOKE,
        count: 18,
        from: [32, 13, -4],
      },
      {
        at: FULL_THROTTLE + 0.05,
        until: LETS_GO,
        kind: PEARL_FOUNTAIN,
        count: 46,
        from: [21, 21, -8],
        width: 5,
      },
      {
        at: LETS_GO + 0.06,
        kind: 'dust',
        count: 10,
        from: [15, 1, 6],
        width: 20,
      },
      { at: LANDS, kind: PEARLS, count: 12, from: [HEAP_X, 5, 6], width: 18 },
    ],
    shocks: [BASE_LANDS, CAGE_LANDS, TOP_LANDS, LETS_GO + 0.08, LANDS],
  },
};
