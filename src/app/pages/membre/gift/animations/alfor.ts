import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  type DrawnPose,
  mix,
  mixPoses,
  type Pose,
} from '../../../../characters/animation/pose';
import type { CharacterStory } from '../../../../characters/animation/story';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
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
  FACTORY_LEAVES,
  FIRST_VRM,
  FULL_THROTTLE,
  handlebarAt,
  hangingFromTheBar,
  LETS_GO,
  partOfFactory,
  residentAt,
  RIDER_TURN,
  SECOND_VRM,
  standingAtTheBar,
  throttle,
  TOP_FALLS_FROM,
  TOP_LANDS,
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

const GRABS = 0.58;
const LANDS = 2.88;
const PEARL_FALLS = 3.2;
const SECONDS = 4;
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
  x: -8,
  bend: -0.15,
  rightArm: [-0.4, -1.1],
  leftArm: [-0.4, 1.1],
  rightLeg: [0.1, -0.2],
  leftLeg: [-0.1, 0.2],
  head: [-0.25, 0, 0],
};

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
    progress(seconds, 0.5, 0.58) -
    progress(seconds, 0.64, 0.7) +
    progress(seconds, 1.44, 1.52) -
    progress(seconds, FULL_THROTTLE - 0.08, FULL_THROTTLE);
  const rattle = Math.sin(seconds * 75) * gas * 0.07;
  return standingAtTheBar(
    {
      bend: mix(0.42, -0.12, gas),
      y: gas > 0.4 ? (gas - 0.4) * 4 : 0,
      rightLeg: [mix(0.62, 0.25, gas), -0.14],
      leftLeg: [mix(-0.4, -0.3, gas), 0.14],
      head: [
        mix(-0.3, -0.35, gas) + glance * 0.15,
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
      lean: -1 + Math.sin(seconds * 13) * 0.05,
      bend: 0.05,
      rightLeg: [0.25 + flutter * 0.4, -0.22],
      leftLeg: [0.25 - flutter * 0.4, 0.22],
      head: [-0.25, -0.85, 0.45 + flutter * 0.13],
    },
    -2.4,
    seconds,
  );
}

const RIDE_STEP = 0.035;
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

const CHEST_PLACE = { x: 17, y: 0, z: 7.6, turn: -0.12 } as const;

/** How full the chest is: a few pearls, some more, then far too many. */
function harvest(seconds: number): number {
  return (
    0.25 * progress(seconds, FIRST_VRM + 0.3, FIRST_VRM + 0.5) +
    0.3 * progress(seconds, SECOND_VRM + 0.3, SECOND_VRM + 0.5) +
    0.45 * progress(seconds, FULL_THROTTLE + 0.2, LETS_GO)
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
    frames: [
      { at: 0, pose: {} },
      { at: 0.11, pose: SUMMONING, ease: 'snap' },
      { at: BASE_LANDS, pose: SUMMONING },
      { at: CAGE_LANDS, pose: { ...AMAZED, y: 3 } },
      { at: TOP_LANDS, pose: AMAZED, ease: 'drop' },
      ...ride,
      { at: 2.66, pose: STAR },
      { at: 2.72, pose: { ...STAR, lean: -0.1 } },
      { at: LANDS, pose: SQUASHED, ease: 'drop' },
      { at: LANDS + 0.14, pose: { ...PROUD, y: HEAP_HEIGHT + 2.5 } },
      { at: LANDS + 0.24, pose: PROUD, ease: 'drop' },
      { at: PEARL_FALLS, pose: PROUD },
      { at: PEARL_FALLS + 0.06, pose: BONK, ease: 'drop' },
      { at: PEARL_FALLS + 0.2, pose: BONK },
      { at: PEARL_FALLS + 0.36, pose: PROUD, ease: 'snap' },
      { at: 3.72, pose: PROUD },
      { at: 3.88, pose: { ...PROUD, y: 0 }, ease: 'drop' },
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
      standing(CHEST, { from: 0.44, to: FACTORY_LEAVES }, CHEST_PLACE),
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
          { at: FIRST_VRM, gone: FIRST_VRM + 0.4 },
          { size: 0.95, right: 21, up: 36 },
        ),
      },
      {
        model: VRM,
        placeAt: shouted(
          { at: SECOND_VRM, gone: SECOND_VRM + 0.44 },
          { size: 1.1, right: 21.5, up: 36.5 },
        ),
      },
      {
        model: VRRM,
        placeAt: shouted(
          // Soon gone: it hides the pearls
          { at: FULL_THROTTLE + 0.02, gone: FULL_THROTTLE + 0.45 },
          { size: 0.8, right: 23.5, up: 36 },
        ),
      },
      {
        model: HEAP,
        placeAt: (seconds) => ({
          x: HEAP_X,
          y: 0,
          z: 0,
          size: sizeBetween(seconds, 2.6, 3.9),
        }),
      },
      carried(
        PEARL_BALL,
        'left-hand',
        { from: LANDS + 0.04, to: 3.85 },
        { x: 0, y: -2.5, z: 3.4, size: 1.25 },
      ),
      {
        // The last one was late
        model: PEARL_BALL,
        placeAt: (seconds) => {
          const falling = progress(
            seconds,
            PEARL_FALLS - 0.22,
            PEARL_FALLS,
            'drop',
          );
          const off = progress(
            seconds,
            PEARL_FALLS,
            PEARL_FALLS + 0.42,
            'linear',
          );
          const top = HEAP_HEIGHT + 32;
          return {
            x: HEAP_X - off * 17,
            y:
              mix(51, top, falling) -
              off * off * top +
              arc(seconds, PEARL_FALLS, PEARL_FALLS + 0.42) * 9,
            z: 2 + off * 4,
            spin: off * 5,
            size: sizeBetween(seconds, PEARL_FALLS - 0.24, 3.85) * 0.9,
          };
        },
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
        count: 34,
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
    shocks: [BASE_LANDS, LETS_GO + 0.08, LANDS],
  },
};
