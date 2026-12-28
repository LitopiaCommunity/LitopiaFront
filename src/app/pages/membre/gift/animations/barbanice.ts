import {
  alternate,
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { DrawnPose } from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { pulse } from '../../../../characters/animation/toolbox/timing';
import {
  BROWN_MUSHROOM,
  CACTUS,
  CHORUS_PLANT,
  COLUMNS,
  ISLAND_HEIGHT,
  ISLAND_ROCK,
  RED_HAT,
  SAND,
  SNOWFALL,
  SNOWFLAKES,
  SNOWY_FIR,
  SPORES,
  STALK,
  STALK_HEIGHT,
  STING,
} from './barbanice-props';

/** The three stamps, and where his foot hits the island. */
const SNOW = { at: 0.68, x: -2 };
const DESERT = { at: 1.38, x: 2 };
const MUSHROOMS = { at: 2.42, x: 0 };
const STAMPS = [SNOW, DESERT, MUSHROOMS];

const OUCH = 1.78;
/** His head hits the hat of the mushroom. */
const BUMP = 2.94;
const PROUD = 3.22;
const SINKING = 3.72;
const SECONDS = 4;

/** Two of its sides are seen: it has a depth. */
const ISLAND_TURN = 0.3;

const ON_TOP: DrawnPose = { y: ISLAND_HEIGHT };

const THROWN_UP: DrawnPose = {
  rightArm: [-0.3, -1.6],
  leftArm: [-0.3, 1.6],
  rightLeg: [-0.5, -0.35],
  leftLeg: [-0.5, 0.35],
  bend: 0.15,
  head: [0.2, 0, 0],
  y: ISLAND_HEIGHT + 3,
};
/** Something is missing here. */
const PONDERING: DrawnPose = {
  ...ON_TOP,
  turn: -0.35,
  rightArm: [-1.95, 0.5],
  leftArm: [-0.55, -0.5],
  leftLeg: [0, 0.15],
  head: [0.4, -0.3, 0.2],
  bend: 0.08,
};
const RIGHT_KNEE_UP: DrawnPose = {
  ...ON_TOP,
  turn: 0.45,
  rightArm: [-0.4, -2.1],
  leftArm: [-0.4, 2.1],
  rightLeg: [-1.5, -0.12],
  leftLeg: [0.05, 0.05],
  bend: -0.15,
  lean: -0.1,
  head: [0.25, 0, 0],
};
const RIGHT_STAMP: DrawnPose = {
  ...ON_TOP,
  rightArm: [0.6, -0.8],
  leftArm: [0.6, 0.8],
  rightLeg: [-0.35, -0.15],
  leftLeg: [0.3, 0.2],
  bend: 0.42,
  head: [-0.2, 0, 0],
};
const SHIVERING: DrawnPose = {
  ...ON_TOP,
  rightArm: [-1.05, 0.75],
  leftArm: [-1.05, -0.75],
  rightLeg: [-0.12, 0.08],
  leftLeg: [-0.12, -0.08],
  bend: 0.22,
  head: [0.18, 0, 0],
};
const LEFT_KNEE_UP: DrawnPose = {
  ...ON_TOP,
  turn: -0.45,
  rightArm: [-0.4, -2.1],
  leftArm: [-0.4, 2.1],
  rightLeg: [0.05, -0.05],
  leftLeg: [-1.5, 0.12],
  bend: -0.15,
  lean: 0.1,
  head: [0.2, -0.3, 0],
};
const LEFT_STAMP: DrawnPose = {
  ...RIGHT_STAMP,
  rightLeg: [0.3, -0.2],
  leftLeg: [-0.35, 0.15],
};
/** Too hot: the back of a hand on his forehead, the other one looks for something to lean on. */
const WIPING: DrawnPose = {
  ...ON_TOP,
  rightArm: [-2.5, 0.45],
  leftArm: [0.1, 0.12],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [-0.2, 0.1, 0.2],
  bend: -0.1,
};
const LEANING: DrawnPose = {
  ...WIPING,
  leftArm: [0, 0.75],
  lean: -0.1,
};
const STUNG: DrawnPose = {
  rightArm: [-0.6, -1.3],
  leftArm: [-2.2, 0.5],
  rightLeg: [-0.4, -0.5],
  leftLeg: [-0.4, 0.3],
  head: [-0.1, 0.6, -0.15],
  bend: -0.05,
  lean: 0.12,
  x: -2.5,
  y: ISLAND_HEIGHT + 4.5,
};
const SHAKING_HAND: DrawnPose = {
  ...ON_TOP,
  x: -3.5,
  turn: -0.35,
  rightArm: [-0.3, -0.5],
  leftArm: [-1.6, -0.25],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [0.25, 0.1, 0.1],
  bend: 0.15,
};
const GATHERED: DrawnPose = {
  ...ON_TOP,
  rightArm: [1.2, -0.35],
  leftArm: [1.2, 0.35],
  rightLeg: [-0.95, -0.3],
  leftLeg: [-0.95, 0.3],
  bend: 0.65,
  head: [-0.45, 0, 0],
};
const LEAPING: DrawnPose = {
  rightArm: [-0.2, -2.7],
  leftArm: [-0.2, 2.7],
  rightLeg: [-0.75, -0.3],
  leftLeg: [0.35, 0.35],
  bend: -0.12,
  head: [-0.1, 0, 0],
  y: ISLAND_HEIGHT + 12,
};
const LANDED: DrawnPose = {
  ...ON_TOP,
  rightArm: [0.3, -1.1],
  leftArm: [0.3, 1.1],
  rightLeg: [-0.75, -0.4],
  leftLeg: [-0.75, 0.4],
  bend: 0.55,
  head: [-0.35, 0, 0],
};
const LOOKING_UP: DrawnPose = {
  ...ON_TOP,
  turn: -0.75,
  rightArm: [0.35, -0.35],
  leftArm: [0.35, 0.35],
  rightLeg: [-0.6, -0.2],
  leftLeg: [-0.6, 0.2],
  bend: 0.3,
  head: [-0.85, 0, 0],
};
const STARTLED: DrawnPose = {
  ...LOOKING_UP,
  rightArm: [-0.2, -1.9],
  leftArm: [-0.2, 1.9],
  rightLeg: [-0.3, -0.35],
  leftLeg: [-0.3, 0.35],
  bend: -0.05,
  head: [-0.2, 0, 0],
  y: ISLAND_HEIGHT + 7,
};
/** The hat sends him back down, his head between his shoulders. */
const SQUASHED: DrawnPose = {
  ...ON_TOP,
  turn: -0.4,
  rightArm: [-2.7, -0.3],
  leftArm: [-2.7, 0.3],
  rightLeg: [-0.7, -0.35],
  leftLeg: [-0.7, 0.35],
  bend: 0.45,
  head: [-0.5, 0.1, 0.12],
};
/** A fist on the hip, the other hand shows the visitor round. */
const SHOWING_ROUND: DrawnPose = {
  ...ON_TOP,
  turn: -0.12,
  rightArm: [0.35, -0.6],
  leftArm: [-0.35, 1.65],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
  bend: -0.1,
  head: [-0.2, 0.15, 0.06],
};

const frames: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: THROWN_UP, ease: 'snap' },
  { at: 0.26, pose: PONDERING },
  { at: 0.42, pose: { ...PONDERING, head: [0.45, 0.35, -0.1] } },
  { at: 0.54, pose: RIGHT_KNEE_UP },
  { at: 0.6, pose: RIGHT_KNEE_UP },
  { at: SNOW.at, pose: RIGHT_STAMP, ease: 'drop' },
  { at: 0.76, pose: { ...RIGHT_STAMP, y: ISLAND_HEIGHT + 1.5 } },
  ...alternate(
    [
      { ...SHIVERING, x: -0.8, head: [0.18, -0.25, 0.05] },
      { ...SHIVERING, x: 0.8, head: [0.18, 0.25, -0.05] },
    ],
    { from: 0.86, step: 0.045, count: 8 },
  ),
  { at: 1.27, pose: LEFT_KNEE_UP },
  { at: 1.31, pose: LEFT_KNEE_UP },
  { at: DESERT.at, pose: LEFT_STAMP, ease: 'drop' },
  {
    at: 1.45,
    pose: { ...LEFT_STAMP, leftArm: [0.2, 0.3], y: ISLAND_HEIGHT + 1.2 },
  },
  { at: 1.56, pose: WIPING },
  { at: 1.66, pose: { ...WIPING, rightArm: [-2.5, 0.1] } },
  { at: OUCH - 0.03, pose: LEANING },
  { at: OUCH + 0.09, pose: STUNG, ease: 'snap' },
  ...alternate([SHAKING_HAND, { ...SHAKING_HAND, leftArm: [-1.1, 0.35] }], {
    from: OUCH + 0.18,
    step: 0.05,
    count: 3,
  }),
  { at: 2.14, pose: GATHERED },
  { at: 2.27, pose: LEAPING },
  { at: 2.32, pose: { ...LEAPING, y: ISLAND_HEIGHT + 12.5 } },
  { at: MUSHROOMS.at, pose: LANDED, ease: 'drop' },
  { at: 2.52, pose: LANDED },
  { at: 2.72, pose: LOOKING_UP },
  { at: BUMP - 0.1, pose: { ...LOOKING_UP, bend: 0.42 } },
  { at: BUMP, pose: STARTLED, ease: 'drop' },
  { at: BUMP + 0.07, pose: SQUASHED, ease: 'drop' },
  { at: BUMP + 0.17, pose: SQUASHED },
  { at: PROUD, pose: SHOWING_ROUND, ease: 'snap' },
  ...alternate([{ ...SHOWING_ROUND, y: ISLAND_HEIGHT + 1.8 }, SHOWING_ROUND], {
    from: PROUD + 0.12,
    step: 0.12,
    count: 4,
  }),
  {
    at: SINKING + 0.18,
    pose: { rightLeg: [-0.5, -0.2], leftLeg: [-0.5, 0.2], bend: 0.3 },
    ease: 'drop',
  },
  { at: SECONDS, pose: {} },
];

/** From 0 to 1, too far at first, then it swings around 1. */
function springing(seconds: number, from: number): number {
  const age = seconds - from;
  return age <= 0 ? 0 : 1 - Math.exp(-16 * age) * Math.cos(15 * age);
}

/** Shoots out of the ground, and is swallowed as fast. */
function grown(
  model: PropModel,
  { from, to }: { from: number; to: number },
  place: PropPlace,
): PropTrack {
  return {
    model,
    placeAt: (seconds) => ({
      ...place,
      y: ISLAND_HEIGHT * islandSize(seconds),
      size:
        (place.size ?? 1) *
        springing(seconds, from) *
        (1 - progress(seconds, to, to + 0.1)),
    }),
  };
}

function islandSize(seconds: number): number {
  return (
    progress(seconds, 0, 0.12, 'snap') -
    progress(seconds, SINKING, SINKING + 0.2)
  );
}

/** Each stamp sends a wave from his foot to the edges: the ground jumps and becomes the next biome. */
function ground({ x, model }: (typeof COLUMNS)[number]): PropTrack {
  const waves = STAMPS.map((stamp) => stamp.at + Math.abs(x - stamp.x) * 0.007);
  return {
    model,
    placeAt: (seconds) => {
      const size = islandSize(seconds);
      const jump = waves.reduce(
        (sum, wave) => sum + pulse(seconds, wave + 0.05, 0.07),
        0,
      );
      return {
        x: x * size * Math.cos(ISLAND_TURN),
        y: x === 0 ? 0 : jump * 1.8,
        z: -x * size * Math.sin(ISLAND_TURN),
        turn: ISLAND_TURN,
        size,
        shade: waves.reduce(
          (sum, wave) => sum + progress(seconds, wave, wave + 0.05, 'linear'),
          0,
        ),
      };
    },
  };
}

/** The hat comes up behind him, then opens above his head; it bounces with him, a little late. */
const hat: PropTrack = {
  model: RED_HAT,
  placeAt: (seconds) => {
    const size =
      springing(seconds, MUSHROOMS.at) *
      (1 - progress(seconds, SINKING, SINKING + 0.2));
    const open =
      progress(seconds, MUSHROOMS.at + 0.06, MUSHROOMS.at + 0.16) -
      0.5 * progress(seconds, BUMP + 0.08, PROUD) -
      0.5 * progress(seconds, SINKING - 0.08, SINKING + 0.04);
    const bounce =
      pulse(seconds, BUMP + 0.04, 0.1) * 3.5 +
      pulse(seconds, PROUD + 0.18, 0.12) * 1.4 +
      pulse(seconds, PROUD + 0.42, 0.12) * 1.4;
    return {
      x: 0,
      y: ISLAND_HEIGHT * islandSize(seconds) + STALK_HEIGHT * size + bounce,
      z: -15 + 9 * open,
      turn: 0.4,
      size,
      spin: pulse(seconds, BUMP + 0.1, 0.14) * 0.12,
    };
  },
};

const END = SINKING + 0.02;

/**
 * On 7 July 2020, at 3:35 am, he announces: « Je vais recréer tous les biomes de l’overworld dans l’end ». His plan
 * gives a biome to each island; the one of the mushrooms was finished: fiches c111 and s4-ile-champignon-de-barbanice.
 */
export const STORY: CharacterStory = {
  aura: SPORES,
  animation: {
    caption: 'Il veut tous les biomes du monde… dans l’End, 2020',
    seconds: SECONDS,
    zoom: 0.95,
    frames,
    props: [
      {
        model: ISLAND_ROCK,
        placeAt: (seconds) => ({
          x: 0,
          y: 0,
          z: 0,
          turn: ISLAND_TURN,
          size: islandSize(seconds),
        }),
      },
      ...COLUMNS.map(ground),
      grown(
        CHORUS_PLANT,
        { from: 0.06, to: SNOW.at },
        { x: -12.5, y: 0, z: -1 },
      ),
      grown(
        SNOWY_FIR,
        { from: SNOW.at, to: DESERT.at },
        { x: -12.5, y: 0, z: -2 },
      ),
      grown(
        CACTUS,
        { from: DESERT.at, to: MUSHROOMS.at - 0.12 },
        { x: 13, y: 0, z: 0 },
      ),
      grown(STALK, { from: MUSHROOMS.at, to: END }, { x: 0, y: 0, z: -8 }),
      hat,
      grown(
        BROWN_MUSHROOM,
        { from: MUSHROOMS.at + 0.14, to: END },
        { x: -12.5, y: 0, z: 2 },
      ),
      grown(
        BROWN_MUSHROOM,
        { from: MUSHROOMS.at + 0.24, to: END },
        { x: 13, y: 0, z: -1, size: 0.8 },
      ),
    ],
    bursts: [
      { at: SNOW.at, kind: SNOWFLAKES, count: 14, from: [0, 7, 8], width: 20 },
      {
        at: SNOW.at,
        until: 1.02,
        kind: SNOWFALL,
        count: 20,
        from: [0, 46, -6],
        width: 44,
      },
      { at: DESERT.at, kind: SAND, count: 18, from: [0, 6, 8], width: 28 },
      {
        at: 1.5,
        until: 1.64,
        kind: 'sweat',
        count: 6,
        from: [-4, 40, 3],
        width: 6,
      },
      { at: OUCH, kind: STING, count: 7, from: [10, 22, 4], width: 3 },
      {
        at: MUSHROOMS.at,
        kind: SPORES,
        count: 22,
        from: [0, 6, 8],
        width: 32,
      },
      {
        at: MUSHROOMS.at + 0.2,
        until: 3.4,
        kind: SPORES,
        count: 14,
        from: [0, 8, -5],
        width: 40,
      },
      { at: BUMP, kind: SPORES, count: 8, from: [0, 41, -8], width: 24 },
    ],
    shocks: STAMPS.map(({ at }) => at),
  },
};
