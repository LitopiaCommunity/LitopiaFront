import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import { arc, pulse } from '../../../../characters/animation/toolbox/timing';
import {
  BREADCRUMBS,
  CLODS,
  DESERT,
  FALLING_CRUMBS,
  FLAT_JELLY,
  GROUND,
  HOLE,
  HOLE_DEPTH_MIDDLE,
  JELLY,
  JELLY_DROPS,
  RIM,
  SAND_GRAINS,
  SAND_SPLASH,
  SHOVEL,
  TALL_JELLY,
} from './miette-2-pain-props';

const READY = 0.13;
const FIRST_HOLE = 0.36;
const DIVES = 2;
const TREMBLES = 2.12;
const SECOND_HOLE = 2.35;
const TOP = 2.64;
const LANDS = 2.86;
const JELLY_LEAVES = 3.14;
const JELLY_LANDS = 3.48;
const DESERT_LEAVES = 4.16;
const DESERT_GONE = 4.4;
const SECONDS = 4.48;

const LEG = 12;
/** What sticks out of the hole when only his head does. */
const NECK_DEEP = GROUND + LEG;

/**
 * So deep in the hole. Below his hips, there is no room left for his legs under the desert: he does the splits,
 * inside the sand, where nobody sees them.
 */
function sunk(depth: number, pose: DrawnPose): DrawnPose {
  const folded = Math.max(0, depth - GROUND);
  const split = Math.acos(1 - folded / LEG);
  return {
    z: HOLE_DEPTH_MIDDLE,
    x: -HOLE,
    ...pose,
    y: Math.max(0, GROUND - depth),
    rightLeg: [0, -split],
    leftLeg: [0, split],
  };
}

const RAISED: DrawnPose = {
  rightArm: [-2.45, -0.25],
  leftArm: [-2.3, -0.35],
  bend: -0.25,
  head: [0.1, 0, 0],
};
const PLUNGED: DrawnPose = {
  rightArm: [-0.55, -0.25],
  leftArm: [-0.75, -0.35],
  bend: 0.5,
  head: [-0.1, 0.2, 0],
  turn: -0.75,
};
/** Deeper, he reaches up to the edge of the hole. */
const REACHING: DrawnPose = {
  ...PLUNGED,
  x: -HOLE + 3,
  z: HOLE_DEPTH_MIDDLE - 2,
  rightArm: [-1.05, -0.1],
  bend: 0.35,
};
/** The sand goes over his shoulder. */
const THROWING: DrawnPose = {
  rightArm: [-2.8, -0.1],
  leftArm: [-1.9, -0.45],
  bend: -0.2,
  head: [0, -0.35, 0.12],
  turn: 0.1,
};

const ONLY_HIS_HEAD: DrawnPose = {
  ...sunk(NECK_DEEP, {}),
  y: -0.8,
  size: 0.93,
};
const looking = (left: number, down = 0): DrawnPose => ({
  ...ONLY_HIS_HEAD,
  head: [down, left, left * -0.14],
});
/** So small that the desert hides him: he goes from one hole to the other. */
const hidden = (x: number): DrawnPose => ({
  x,
  z: HOLE_DEPTH_MIDDLE,
  size: 0.24,
});

/** The sand goes first, then his head comes out of it, then the rest. */
const COMES_OUT: Keyframe[] = [
  { at: SECOND_HOLE, pose: { ...ONLY_HIS_HEAD, x: HOLE, y: 0, size: 0.4 } },
  {
    at: SECOND_HOLE + 0.07,
    pose: { ...ONLY_HIS_HEAD, x: HOLE },
    ease: 'linear',
  },
];

/** As stiff as a slice of bread that leaves the toaster. */
const TOAST: DrawnPose = {
  rightArm: [0, -0.04],
  leftArm: [0, 0.04],
  head: [-0.15, 0, 0],
};
const STAR: DrawnPose = {
  rightArm: [0, -2.2],
  leftArm: [0, 2.2],
  rightLeg: [0, -0.55],
  leftLeg: [0, 0.55],
  head: [-0.25, 0, 0],
};
/** On the sand, between the two holes. */
const between = (pose: DrawnPose): DrawnPose =>
  turned({ y: GROUND, z: HOLE_DEPTH_MIDDLE, ...pose }, 1);
const LANDING = between({
  bend: 0.45,
  rightLeg: [-0.75, -0.1],
  leftLeg: [-0.75, 0.1],
  rightArm: [0.4, -0.9],
  leftArm: [0.4, 0.9],
});
const AT_THE_FIRST = between({
  turn: -0.45,
  head: [0.5, -0.55, 0],
  bend: 0.22,
  rightArm: [0.1, -0.3],
  leftArm: [-0.2, 0.2],
});
const AT_THE_SECOND = between({
  turn: 0.45,
  head: [0.5, 0.55, 0],
  bend: 0.22,
  rightArm: [-0.2, -0.2],
  leftArm: [0.1, 0.3],
});
const OH_WELL = between({
  rightArm: [-0.75, -0.85],
  leftArm: [-0.75, 0.85],
  head: [-0.05, 0, 0.2],
  bend: -0.08,
});

const digging: Keyframe[] = [
  { at: 0.52, pose: sunk(3, THROWING), ease: 'snap' },
  { at: 0.64, pose: sunk(9, REACHING), ease: 'drop' },
  { at: 0.78, pose: sunk(8, THROWING), ease: 'snap' },
  { at: 0.9, pose: sunk(15, REACHING), ease: 'drop' },
  { at: 1.04, pose: sunk(14, THROWING), ease: 'snap' },
  { at: 1.18, pose: ONLY_HIS_HEAD, ease: 'drop' },
];

/** Without a face, his bread turns a lot to show where he looks. */
const nothingToSee: Keyframe[] = [
  { at: 1.28, pose: looking(0) },
  { at: 1.38, pose: looking(-0.95), ease: 'snap' },
  { at: 1.52, pose: looking(-0.95) },
  { at: 1.63, pose: looking(0.95), ease: 'snap' },
  { at: 1.76, pose: looking(0.95) },
  { at: 1.85, pose: looking(0, -0.1), ease: 'snap' },
  { at: 1.89, pose: looking(0, -0.1) },
  // A little run-up, then nobody
  { at: DIVES, pose: { ...looking(0, -0.3), y: 2.6 } },
];

/** The desert rises under him, and sinks with him at the end. */
function desertSize(seconds: number): number {
  return (
    progress(seconds, 0, READY, 'snap') -
    progress(seconds, DESERT_LEAVES, DESERT_GONE)
  );
}

const FLIGHT = 0.5;

/** The pieces of ground that a hole throws away when it opens. */
function clods(
  middle: number,
  opens: number,
  trembles: number = opens,
): PropTrack[] {
  return CLODS.map(({ model, column, row, x, z }, rank) => ({
    model,
    placeAt: (seconds): PropPlace | null => {
      const age = seconds - opens;
      if (age >= FLIGHT) {
        return null;
      }
      const risen = desertSize(seconds);
      if (age < 0) {
        const swell =
          opens > trembles ? progress(seconds, trembles, opens, 'linear') : 0;
        const shiver = Math.sin(seconds * 95 + rank * 2) * 0.12 * swell;
        return {
          x: (middle + x) * risen,
          y: (GROUND - 0.05 + swell * (column === 0 ? 2.8 : 1.6)) * risen,
          z: z * risen,
          roll: shiver,
          spin: shiver - column * swell * 0.2,
          size: risen,
        };
      }
      const part = age / FLIGHT;
      // The one in front of him stays low, not to hide him
      const height = column === 0 && row > 0 ? 3 : 11 + (rank % 3) * 4;
      return {
        x: middle + x + (column * 9 + (rank % 2) - 0.5) * part,
        y: GROUND + arc(age, 0, FLIGHT) * height,
        // At once out of the way of his legs, then further
        z: z + row * (4.5 * Math.min(1, age / 0.03) + 4 * part),
        roll: part * row * 5,
        spin: -part * (column * 4 + 1),
        size: 0.9 * (1 - part ** 3),
      };
    },
  }));
}

function rim(middle: number, opens: number): PropTrack {
  return {
    model: RIM,
    placeAt: (seconds) => {
      const size =
        progress(seconds, opens, opens + 0.12, 'snap') * desertSize(seconds);
      return {
        x: middle * desertSize(seconds),
        y: (GROUND - 0.1) * desertSize(seconds),
        z: HOLE_DEPTH_MIDDLE,
        size,
      };
    },
  };
}

/** It jumps from the first hole while he looks at the second one, and lands on his head. */
const jellyInTheAir: PropTrack = {
  model: TALL_JELLY,
  placeAt: (seconds) => {
    if (seconds < JELLY_LEAVES || seconds >= JELLY_LANDS) {
      return null;
    }
    const part = progress(seconds, JELLY_LEAVES, JELLY_LANDS, 'linear');
    return {
      // Around his tilted head, never behind it
      x: mix(-HOLE, 0, part) - arc(part, 0, 1) * 4,
      y: mix(0, GROUND + 32, part) + arc(part, 0, 1) * 14,
      z: HOLE_DEPTH_MIDDLE + arc(part, 0, 1) * 5,
      spin: -Math.sin(part * Math.PI) * 0.35,
      size: 0.95,
    };
  },
};

/** Squashed, then stretched, then at ease. */
function jellyOnHisHead(
  model: PropTrack['model'],
  isIts: (age: number) => boolean,
): PropTrack {
  return {
    model,
    on: 'head',
    placeAt: (seconds) => {
      const age = seconds - JELLY_LANDS;
      return age >= 0 && isIts(age)
        ? {
            x: 0,
            y: 0.4,
            z: 0,
            size:
              1 - progress(seconds, DESERT_LEAVES - 0.05, DESERT_GONE - 0.1),
          }
        : null;
    },
  };
}
const isSquashed = (age: number) => age < 0.1 || (age >= 0.2 && age < 0.27);
const isStretched = (age: number) => age >= 0.1 && age < 0.2;

/** The three times that the shovel goes into the sand. */
const STROKES = [FIRST_HOLE, 0.64, 0.9];

const shovel: PropTrack = {
  model: SHOVEL,
  on: 'right-hand',
  placeAt: (seconds) => {
    const [first, second, third] = STROKES.map((at) =>
      pulse(seconds, at, 0.13),
    );
    return {
      x: 0,
      // His hand slides along the handle: the deeper he is, the less room there is under him
      y: 2 * first + 10 * second + 14 * third,
      z: 0,
      // It goes on from his arm, then digs towards him: in front, it would come out of the desert
      roll: Math.PI / 2 - 0.25 + 0.65 * first + 1.15 * Math.max(second, third),
      size:
        progress(seconds, 0, 0.1, 'snap') -
        progress(seconds, 1.05, 1.11, 'linear'),
    };
  },
};

/**
 * In season 7, Miette dug « LE TROU » in the desert, down to the bottom of the world, for a farm of jelly cubes:
 * « une petite irrégularité dans un paysage désertique ». On 17 December 2023, a picture of another huge hole:
 * « bon ben deuxième trou du coup » (place s7-le-trou). The real second one is in the Nether; the toaster and
 * the cube on the bread are ours.
 */
export const STORY: CharacterStory = {
  aura: FALLING_CRUMBS,
  animation: {
    caption:
      '«\u00a0deuxième trou du coup\u00a0»\u00a0: Miette creuse encore, 2023',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      {
        at: READY,
        pose: {
          ...RAISED,
          x: -4,
          y: GROUND + 0.5,
          rightLeg: [-0.8, -0.15],
          leftLeg: [0.3, 0.15],
        },
        ease: 'snap',
      },
      {
        at: 0.25,
        pose: {
          ...RAISED,
          x: -HOLE + 4,
          y: GROUND + 2.5,
          rightLeg: [-1, -0.2],
          leftLeg: [-0.6, 0.2],
        },
      },
      {
        at: FIRST_HOLE,
        pose: sunk(3, { ...PLUNGED, x: -HOLE + 5 }),
        ease: 'drop',
      },
      ...digging,
      ...nothingToSee,
      { at: DIVES + 0.05, pose: hidden(-HOLE), ease: 'linear' },
      { at: DIVES + 0.16, pose: hidden(HOLE) },
      { at: SECOND_HOLE - 0.03, pose: hidden(HOLE) },
      ...COMES_OUT,
      {
        at: SECOND_HOLE + 0.13,
        pose: { ...TOAST, x: HOLE, y: 3, z: HOLE_DEPTH_MIDDLE },
        ease: 'linear',
      },
      {
        at: TOP,
        pose: { ...STAR, x: 8, y: GROUND + 7.8, z: 0, turn: Math.PI * 1.4 },
      },
      { at: LANDS, pose: LANDING, ease: 'drop' },
      { at: 2.98, pose: AT_THE_FIRST },
      { at: 3.12, pose: AT_THE_FIRST },
      { at: 3.26, pose: AT_THE_SECOND },
      { at: 3.38, pose: AT_THE_SECOND },
      { at: JELLY_LANDS, pose: between({ head: [0, 0, 0] }) },
      {
        at: JELLY_LANDS + 0.08,
        pose: between({
          bend: 0.15,
          head: [0.15, 0, 0],
          rightLeg: [-0.45, -0.1],
          leftLeg: [-0.45, 0.1],
          rightArm: [0.1, -0.5],
          leftArm: [0.1, 0.5],
        }),
      },
      { at: 3.72, pose: OH_WELL, ease: 'snap' },
      { at: 3.86, pose: OH_WELL },
      { at: 3.98, pose: { ...OH_WELL, head: [-0.05, 0, -0.2] } },
      { at: DESERT_LEAVES, pose: { ...OH_WELL, head: [-0.05, 0, -0.2] } },
      { at: DESERT_GONE, pose: turned({}, 1) },
    ],
    props: [
      {
        model: DESERT,
        placeAt: (seconds) => ({ x: 0, y: 0, z: 0, size: desertSize(seconds) }),
      },
      ...clods(-HOLE, FIRST_HOLE),
      ...clods(HOLE, SECOND_HOLE, TREMBLES),
      rim(-HOLE, FIRST_HOLE),
      rim(HOLE, SECOND_HOLE),
      shovel,
      jellyInTheAir,
      jellyOnHisHead(FLAT_JELLY, isSquashed),
      jellyOnHisHead(TALL_JELLY, isStretched),
      jellyOnHisHead(JELLY, (age) => !isSquashed(age) && !isStretched(age)),
    ],
    bursts: [
      {
        at: FIRST_HOLE,
        kind: SAND_GRAINS,
        count: 14,
        from: [-HOLE, GROUND, 6],
        width: 14,
      },
      ...[0.5, 0.76, 1.02].map((at) => ({
        at,
        until: at + 0.05,
        kind: SAND_GRAINS,
        count: 9,
        from: [-HOLE - 4, GROUND + 6, -6] as const,
        width: 6,
      })),
      {
        at: DIVES - 0.05,
        until: DIVES - 0.01,
        kind: SAND_SPLASH,
        count: 16,
        from: [-HOLE, GROUND + 1, 6],
        width: 11,
      },
      {
        at: SECOND_HOLE,
        kind: SAND_GRAINS,
        count: 20,
        from: [HOLE, GROUND, 5],
        width: 15,
      },
      {
        at: TOP - 0.04,
        kind: BREADCRUMBS,
        count: 14,
        from: [8, GROUND + 36, 6],
        width: 10,
      },
      {
        at: LANDS,
        kind: SAND_GRAINS,
        count: 6,
        from: [0, GROUND, 5],
        width: 10,
      },
      {
        at: JELLY_LANDS,
        kind: JELLY_DROPS,
        count: 6,
        from: [0, GROUND + 34, -5],
        width: 12,
      },
      {
        at: DESERT_LEAVES,
        until: DESERT_LEAVES + 0.12,
        kind: SAND_GRAINS,
        count: 12,
        from: [0, 3, 8],
        width: 46,
      },
    ],
    shocks: [FIRST_HOLE, SECOND_HOLE, LANDS],
  },
};
