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
import type { StoryTiming } from '../../../../characters/animation/story-clock';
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
const SNOW = { at: 2.36, x: -2 };
const DESERT = { at: 3.81, x: 2 };
const MUSHROOMS = { at: 6.67, x: 0 };
const STAMPS = [SNOW, DESERT, MUSHROOMS];

const IDEA = 2.04;
const SHIVERS = 2.76;
const SHIVERED = 3.51;
const WIPED = 4.81;
const LEANT = 5.09;
const OUCH = 5.11;
const SHAKES = 5.37;
/** His head hits the hat of the mushroom. */
const BUMP = 7.65;
const PROUD = 8.74;
const SINKING = 9.28;
const SECONDS = 9.58;

/** What moves is quick; what he thinks, feels and discovers takes its time. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'thrown-up', until: 0.26 },
    { name: 'nothing-here', until: 0.46, hold: 0.35 },
    { name: 'nor-there', until: 0.78, hold: 0.35 },
    { name: 'ponders', until: 1.62 },
    { name: 'only-this-plant', until: 1.9, hold: 0.2 },
    { name: 'idea', until: IDEA, lasts: 0.2, hold: 0.25 },
    { name: 'lifts-his-foot', until: 2.26, hold: 0.1 },
    { name: 'stamps-snow', until: SNOW.at },
    { name: 'it-works', until: 2.62, hold: 0.35 },
    { name: 'shivers', until: SHIVERED },
    { name: 'other-foot', until: 3.69, hold: 0.1 },
    { name: 'stamps-desert', until: DESERT.at },
    { name: 'nice-and-warm', until: 4.05, hold: 0.25 },
    { name: 'too-hot', until: WIPED },
    { name: 'leans', until: LEANT, hold: 0.4 },
    { name: 'stung', until: SHAKES },
    { name: 'shakes-his-hand', until: 5.86 },
    { name: 'glares', until: 6.02, hold: 0.35 },
    { name: 'gathers', until: 6.27, hold: 0.12 },
    { name: 'leaps', until: MUSHROOMS.at },
    { name: 'finds-the-small-ones', until: 7.09, hold: 0.35 },
    { name: 'looks-up', until: 7.39, hold: 0.45 },
    { name: 'jumps-for-joy', until: BUMP },
    { name: 'bump', until: BUMP + 0.24, hold: 0.25 },
    { name: 'rubs-his-head', until: PROUD - 0.09 },
    { name: 'shows-round', until: SINKING - 0.04, hold: 0.45 },
    { name: 'leaves', until: SECONDS },
  ],
};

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
const TOUCHING_DOWN: DrawnPose = {
  ...ON_TOP,
  rightArm: [0.15, -0.9],
  leftArm: [0.15, 0.9],
  rightLeg: [-0.45, -0.2],
  leftLeg: [-0.45, 0.2],
  bend: 0.35,
  head: [-0.1, 0, 0],
};
/** A hand on his chin: something is missing here. */
const PONDERING: DrawnPose = {
  ...ON_TOP,
  turn: -0.35,
  rightArm: [-1.95, 0.5],
  leftArm: [-0.55, -0.5],
  leftLeg: [0, 0.15],
  head: [0.4, -0.3, 0.2],
  bend: 0.08,
};
const NOTHING_HERE: DrawnPose = {
  ...PONDERING,
  turn: -0.55,
  head: [0.2, -0.5, 0.12],
  lean: 0.06,
};
const NOR_THERE: DrawnPose = {
  ...PONDERING,
  turn: 0.15,
  head: [0.15, 0.5, -0.12],
  lean: -0.06,
};
/** His eyes to the sky, he taps his chin. */
const SEARCHING: DrawnPose = {
  ...PONDERING,
  turn: -0.2,
  head: [-0.42, -0.25, 0.2],
  bend: -0.04,
};
const TAPPING: DrawnPose = {
  ...SEARCHING,
  rightArm: [-1.5, 0.3],
  head: [-0.34, -0.2, 0.28],
};
/** Only this plant of the End, as everywhere here: he bends over it. */
const ONLY_THIS_PLANT: DrawnPose = {
  ...PONDERING,
  turn: -0.4,
  rightArm: [-1.3, 0.2],
  head: [0.08, -0.45, 0.05],
  bend: 0.14,
  lean: 0.1,
};
const FOUND_IT: DrawnPose = {
  ...ON_TOP,
  rightArm: [-2.85, -0.25],
  leftArm: [0.25, 0.45],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [-0.2, 0.05, -0.08],
  bend: -0.12,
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
/** The fir has just come up beside him. */
const IT_WORKS: DrawnPose = {
  ...ON_TOP,
  turn: -0.25,
  rightArm: [-0.5, -1.35],
  leftArm: [-0.5, 1.35],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.1, -0.55, 0.08],
  bend: -0.12,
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
/** After the snow, it is good. His hand is not on the cactus yet. */
const WARMED: DrawnPose = {
  ...ON_TOP,
  rightArm: [0.3, -0.85],
  leftArm: [0.3, 0.35],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.42, 0, 0],
  bend: -0.16,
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
const WIPED_OFF: DrawnPose = {
  ...WIPING,
  rightArm: [-2.5, 0.05],
  head: [-0.05, 0.15, 0.1],
  bend: 0.06,
};
/** So relaxed: he has not looked at what he leans on. */
const LEANING: DrawnPose = {
  ...ON_TOP,
  rightArm: [0.35, -0.6],
  leftArm: [0, 0.75],
  rightLeg: [-0.1, 0.02],
  leftLeg: [0, 0.12],
  head: [-0.2, -0.45, 0.12],
  lean: -0.12,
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
  y: ISLAND_HEIGHT + 8,
};
const SHAKING_HAND: DrawnPose = {
  ...ON_TOP,
  x: -3.5,
  turn: -0.35,
  rightArm: [-0.3, -0.5],
  leftArm: [-1.75, -0.3],
  rightLeg: [0, -0.15],
  leftLeg: [-0.35, 0.2],
  head: [0.25, 0.25, 0.14],
  bend: 0.15,
  lean: 0.05,
};
/** From one foot to the other: it hurts all over. */
const HOPPING: DrawnPose = {
  ...SHAKING_HAND,
  leftArm: [-0.95, 0.4],
  rightLeg: [-0.35, -0.2],
  leftLeg: [0, 0.15],
  head: [0.1, -0.05, -0.1],
  bend: 0.05,
  lean: -0.05,
  y: ISLAND_HEIGHT + 1.2,
};
/** That cactus again: this time, he will change everything. */
const GLARING: DrawnPose = {
  ...ON_TOP,
  x: -3.5,
  turn: 0.3,
  rightArm: [0.3, -0.6],
  leftArm: [0.3, 0.6],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
  head: [-0.15, 0.55, -0.1],
  bend: 0.08,
  lean: 0.06,
};
const GATHERED: DrawnPose = {
  ...ON_TOP,
  x: -3.5,
  rightArm: [1.2, -0.35],
  leftArm: [1.2, 0.35],
  rightLeg: [-0.7, -0.3],
  leftLeg: [-0.7, 0.3],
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
  x: -1.5,
  y: ISLAND_HEIGHT + 8.5,
};
/** Slower and slower up to the top: his legs change sides. */
const RISING: DrawnPose = {
  ...LEAPING,
  rightArm: [-0.2, -2.9],
  leftArm: [-0.2, 2.9],
  rightLeg: [-0.25, -0.3],
  leftLeg: [-0.2, 0.35],
  bend: 0,
  head: [0.1, 0, 0],
  x: -1.1,
  y: ISLAND_HEIGHT + 12.2,
};
/** He pedals in the air, his eyes on where he will land. */
const HANGING: DrawnPose = {
  ...LEAPING,
  rightArm: [-0.2, -2.95],
  leftArm: [-0.2, 2.95],
  rightLeg: [0.3, -0.3],
  leftLeg: [-0.8, 0.35],
  bend: 0.12,
  head: [0.3, 0, 0],
  x: -0.8,
  y: ISLAND_HEIGHT + 13.4,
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
const SMALL_ONES: DrawnPose = {
  ...ON_TOP,
  turn: -0.3,
  rightArm: [-0.3, -0.75],
  leftArm: [-0.3, 0.75],
  rightLeg: [-0.1, -0.2],
  leftLeg: [-0.1, 0.2],
  bend: 0.14,
  head: [0.3, -0.5, 0.08],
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
const ABOUT_TO_JUMP: DrawnPose = {
  ...LOOKING_UP,
  rightArm: [0.9, -0.4],
  leftArm: [0.9, 0.4],
  rightLeg: [-0.9, -0.25],
  leftLeg: [-0.9, 0.25],
  bend: 0.55,
};
const BOUNDING: DrawnPose = {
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
/** Both hands on his bump, he sways. */
const RUBBING: DrawnPose = {
  ...SQUASHED,
  rightArm: [-3, 0.25],
  leftArm: [-2.85, 0.1],
  bend: 0.25,
  head: [-0.15, 0.2, -0.32],
  lean: 0.13,
};
const RUBBING_ON: DrawnPose = {
  ...RUBBING,
  rightArm: [-2.85, -0.1],
  leftArm: [-3, -0.25],
  head: [-0.15, 0, 0.32],
  lean: -0.13,
};
/** Bent before he stands up straight: it was worth it. */
const GETTING_UP: DrawnPose = {
  ...ON_TOP,
  turn: -0.3,
  rightArm: [-0.4, -0.2],
  leftArm: [-0.6, 0.1],
  rightLeg: [-0.4, -0.2],
  leftLeg: [-0.4, 0.2],
  bend: 0.4,
  head: [0.1, 0, 0],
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
  { at: 0.14, pose: THROWN_UP, ease: 'snap' },
  { at: 0.26, pose: TOUCHING_DOWN, ease: 'drop' },
  { at: 0.46, pose: NOTHING_HERE },
  { at: 0.78, pose: NOR_THERE },
  ...alternate([SEARCHING, TAPPING], { from: 1.06, step: 0.14, count: 5 }),
  { at: 1.9, pose: ONLY_THIS_PLANT },
  { at: 1.97, pose: { ...FOUND_IT, y: ISLAND_HEIGHT + 3 }, ease: 'snap' },
  { at: IDEA, pose: FOUND_IT, ease: 'drop' },
  { at: 2.26, pose: RIGHT_KNEE_UP },
  { at: SNOW.at, pose: RIGHT_STAMP, ease: 'drop' },
  { at: 2.44, pose: { ...RIGHT_STAMP, y: ISLAND_HEIGHT + 1.5 } },
  { at: 2.62, pose: IT_WORKS, ease: 'snap' },
  ...alternate(
    [
      { ...SHIVERING, lean: 0.035, head: [0.18, -0.25, 0.05] },
      { ...SHIVERING, lean: -0.035, head: [0.18, 0.25, -0.05] },
    ],
    { from: SHIVERS, step: 0.05, count: 16 },
  ),
  { at: 3.69, pose: LEFT_KNEE_UP },
  { at: DESERT.at, pose: LEFT_STAMP, ease: 'drop' },
  {
    at: 3.89,
    pose: { ...LEFT_STAMP, leftArm: [0.3, 0.3], y: ISLAND_HEIGHT + 1.2 },
  },
  { at: 4.05, pose: WARMED },
  { at: 4.27, pose: WIPING },
  { at: 4.45, pose: WIPED_OFF },
  { at: 4.63, pose: WIPING },
  { at: WIPED, pose: WIPED_OFF },
  { at: LEANT, pose: LEANING },
  { at: OUCH + 0.12, pose: STUNG, ease: 'snap' },
  ...alternate([SHAKING_HAND, HOPPING], {
    from: SHAKES,
    step: 0.07,
    count: 8,
  }),
  { at: 6.02, pose: GLARING },
  { at: 6.27, pose: GATHERED },
  { at: 6.34, pose: LEAPING, ease: 'linear' },
  { at: 6.42, pose: RISING, ease: 'linear' },
  { at: 6.5, pose: HANGING, ease: 'linear' },
  { at: MUSHROOMS.at, pose: LANDED, ease: 'drop' },
  { at: 6.74, pose: { ...LANDED, bend: 0.75 } },
  { at: 6.84, pose: { ...LANDED, bend: 0.4 } },
  { at: 7.09, pose: SMALL_ONES },
  { at: 7.39, pose: LOOKING_UP },
  { at: BUMP - 0.1, pose: ABOUT_TO_JUMP },
  { at: BUMP, pose: BOUNDING, ease: 'linear' },
  { at: BUMP + 0.08, pose: { ...SQUASHED, bend: 0.7 }, ease: 'drop' },
  { at: BUMP + 0.24, pose: SQUASHED },
  ...alternate([RUBBING, RUBBING_ON], {
    from: BUMP + 0.36,
    step: 0.13,
    count: 5,
  }),
  { at: PROUD - 0.09, pose: GETTING_UP },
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
      0.5 * progress(seconds, PROUD - 0.2, PROUD) -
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
    zoom: 0.93,
    timing: TIMING,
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
        until: SHIVERED - 0.2,
        kind: SNOWFALL,
        count: 20,
        from: [0, 46, -6],
        width: 44,
      },
      { at: DESERT.at, kind: SAND, count: 18, from: [0, 6, 8], width: 28 },
      {
        at: 4.22,
        until: WIPED,
        kind: 'sweat',
        count: 6,
        from: [-4, 33, 5],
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
        until: PROUD,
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
