import {
  alternate,
  type Ease,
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
import { CROUCHED } from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import { carried } from '../../../../characters/animation/toolbox/tracks';
import {
  CRUMBS,
  ERASER,
  LETTERS,
  PETALS,
  POT_OF_ROSE,
  RUBBED_CUBE,
} from './megastunt-props';

const WORD_LANDS = 0.13;
const IDEA = 0.72;
const RUBS = 0.9;
const STROKE = 0.1;
/** He is still pushing: the cube leaves under the eraser. */
const RUBBED = 1.46;
const GOLDEN = 1.64;
/** The golden word is alone for a third of a second before the pot comes down in front of it. */
const POT_FALLS = 2.16;
const CAUGHT = 2.36;
const LIFTED = 2.72;
const LEAPS = 2.84;
const TOP = 3.04;
const LANDS = 3.26;
const OFFERED = 3.48;
const SECONDS = 4;

/** Where the word stands above him: then it goes up and back, and leaves its place to the rose. */
const WORD = { y: 37.4, z: 0 };
const GOLDEN_WORD = { y: 44, z: -6 };
/** He stays under the word, that is a little to the left. */
const ASIDE = -3;
/** How high he leaps with his rose. */
const LEAP = 3.5;

const STARTLED: DrawnPose = {
  rightArm: [-0.5, -1.2],
  leftArm: [-0.5, 1.2],
  rightLeg: [-0.5, -0.3],
  leftLeg: [-0.5, 0.3],
  bend: 0.15,
  head: [-0.55, -0.3, 0],
};
/** A hand on his chin, like a big curious cat. */
const PUZZLED: DrawnPose = {
  turn: -0.35,
  rightArm: [-1.95, 0.62],
  leftArm: [-0.75, -0.5],
  leftLeg: [0, 0.14],
  bend: -0.08,
  head: [-0.4, -0.25, 0.4],
};
const FOUND: DrawnPose = {
  turn: -0.1,
  rightArm: [-2.9, -0.2],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  bend: -0.14,
  head: [-0.3, 0, -0.1],
  y: 3.5,
};
/** On tiptoe, the arm as long as it can be: his hips go the other way. */
const RUBBING_LEFT: DrawnPose = {
  x: -10,
  y: 4,
  turn: -0.15,
  lean: 0.1,
  rightArm: [-2.8, -0.28],
  leftArm: [0.5, 1.1],
  rightLeg: [0.15, 0],
  leftLeg: [0.35, 0.4],
  bend: -0.06,
  head: [-0.6, -0.2, 0.2],
};
const RUBBING_RIGHT: DrawnPose = {
  ...RUBBING_LEFT,
  x: -14.6,
  y: 2.5,
  lean: -0.08,
  rightArm: [-2.8, 0.1],
  leftArm: [0.2, 0.8],
  leftLeg: [0.1, 0.2],
  head: [-0.6, -0.1, -0.05],
};
/** The last stroke, that carries the cube away to the left. */
const RUBBING_OUT: DrawnPose = {
  ...RUBBING_LEFT,
  x: -7.5,
  y: 3,
  lean: 0.16,
  bend: 0.04,
};
const AMAZED: DrawnPose = {
  x: ASIDE + 1,
  rightArm: [-0.2, -1.75],
  leftArm: [-0.2, 1.75],
  rightLeg: [0.2, -0.2],
  leftLeg: [-0.3, 0.2],
  bend: -0.25,
  head: [-0.6, 0, 0],
};
const WAITING: DrawnPose = {
  x: ASIDE,
  rightArm: [-2.3, 0.05],
  leftArm: [-2.3, -0.05],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  bend: -0.1,
  head: [-0.7, 0, 0],
};
/** The pot is heavier than it looked. */
const CATCHING: DrawnPose = {
  x: ASIDE,
  rightArm: [-1.1, 0.2],
  leftArm: [-1.1, -0.2],
  rightLeg: [-0.7, -0.35],
  leftLeg: [-0.7, 0.35],
  bend: 0.3,
  head: [-0.45, 0, 0],
};
const RAISING: DrawnPose = {
  x: ASIDE,
  turn: -0.7,
  rightArm: [-1.9, 0.15],
  leftArm: [-1.9, -0.15],
  head: [-0.2, 0.5, 0.2],
};
/** On his head: his two hands have just let go of it. */
const PUTTING_DOWN: DrawnPose = {
  x: ASIDE,
  rightArm: [-2.6, -0.35],
  leftArm: [-2.6, 0.35],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
};
/** Look, no hands. His head stays straight, or else the pot would fall. */
const BALANCING: DrawnPose = {
  x: ASIDE,
  rightArm: [-0.1, -1.95],
  leftArm: [-0.1, 1.95],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
};
const OFFERING_IT: DrawnPose = turned(
  {
    x: ASIDE,
    turn: -0.45,
    rightArm: [-1.35, 0.2],
    leftArm: [-1.35, -0.2],
    rightLeg: [-0.2, -0.12],
    leftLeg: [0.2, 0.12],
    bend: 0.08,
    head: [-0.28, 0.3, 0],
  },
  1,
);

/** Where the pot is from the middle of his feet, moment after moment: in his hands, on his head, then in his hands again. */
const POT_PLACES: readonly { at: number; place: PropPlace; ease?: Ease }[] = [
  { at: POT_FALLS, place: { x: 0, y: 62, z: 11, roll: -0.5 } },
  { at: CAUGHT, place: { x: 0, y: 5, z: 12, roll: 0.25 }, ease: 'drop' },
  { at: CAUGHT + 0.1, place: { x: 0, y: 5, z: 12, roll: 0.25 } },
  { at: 2.58, place: { x: -7.5, y: 23, z: 9, turn: -0.7 } },
  { at: LIFTED, place: { x: 0, y: 31.8, z: 0 } },
  { at: LEAPS, place: { x: 0, y: 29.1, z: 0 } },
  { at: TOP, place: { x: 0, y: 32.6 + LEAP, z: 0 } },
  { at: LANDS, place: { x: 0, y: 31.8, z: 0 }, ease: 'drop' },
  { at: 3.37, place: { x: -8.5, y: 25, z: 9, turn: -0.45, spin: 0.4 } },
  { at: OFFERED, place: { x: -5.4, y: 14, z: 10.8, turn: -0.45 } },
];

function potAt(seconds: number): PropPlace | null {
  const next = POT_PLACES.findIndex(({ at }) => at > seconds);
  if (next === 0) {
    return null;
  }
  const last = POT_PLACES[POT_PLACES.length - 1];
  const from = next < 0 ? last : POT_PLACES[next - 1];
  const to = next < 0 ? last : POT_PLACES[next];
  const part = next < 0 ? 1 : progress(seconds, from.at, to.at, to.ease);
  const between = (key: 'x' | 'y' | 'z' | 'turn' | 'roll' | 'spin') =>
    mix(from.place[key] ?? 0, to.place[key] ?? 0, part);
  return {
    x: ASIDE + between('x'),
    y: between('y'),
    z: between('z'),
    turn: between('turn'),
    roll: between('roll'),
    spin: between('spin'),
    size: sizeBetween(seconds, POT_FALLS - 0.1, SECONDS - 0.05),
  };
}

/** The line of the word: it falls, trembles under the eraser, then goes up once it is golden. */
function lineAt(seconds: number): { y: number; z: number } {
  const falls = 9 * (1 - progress(seconds, 0, WORD_LANDS, 'drop'));
  const bounce = arc(seconds, WORD_LANDS, WORD_LANDS + 0.16) * 1.6;
  const rises = progress(seconds, 1.8, 2.08);
  return {
    y: mix(WORD.y, GOLDEN_WORD.y, rises) + falls + bounce,
    z: mix(WORD.z, GOLDEN_WORD.z, rises),
  };
}

const letters = LETTERS.map(({ model, x }, rank): PropTrack => {
  const lights = GOLDEN + rank * 0.03;
  const isOfTheU = rank < 2;
  return {
    model,
    placeAt: (seconds) => {
      const { y, z } = lineAt(seconds);
      const isRubbed = isOfTheU && seconds > RUBS && seconds < RUBBED;
      return {
        x: x + (isRubbed ? Math.sin(seconds * 62) * 0.35 : 0),
        y:
          y +
          pulse(seconds, lights, 0.12) * 2.4 +
          pulse(seconds, TOP + rank * 0.03, 0.14) * 1.4,
        z,
        shade: progress(seconds, lights - 0.05, lights + 0.03),
        size: sizeBetween(seconds, -0.06, SECONDS - 0.05),
      };
    },
  };
});

const rubbedCube: PropTrack = {
  model: RUBBED_CUBE.model,
  placeAt: (seconds) => {
    const flies = progress(seconds, RUBBED, RUBBED + 0.4, 'linear');
    const { y, z } = lineAt(Math.min(seconds, RUBBED));
    return {
      x: RUBBED_CUBE.x - flies * 15,
      y: y + flies * 26 - flies * flies * 50,
      z: z + flies * 12,
      // It turns without hiding its white front
      spin: flies * 7,
      size: sizeBetween(seconds, -0.06, RUBBED + 0.4),
    };
  },
};

const rubbing: Keyframe[] = alternate([RUBBING_LEFT, RUBBING_RIGHT], {
  from: RUBS,
  step: STROKE,
  count: 6,
});

/**
 * On 30 April 2021, after two and a half years on the server, he guesses where its name comes from: « UTOPIA »
 * and a rub of an eraser. MrSolarius confirms: « GG tu à découvert le potorose »: fiche c216.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: 'Il découvre le « potorose » du nom Litopia, 2021',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: 0.11, pose: STARTLED, ease: 'snap' },
      { at: 0.22, pose: { ...STARTLED, bend: 0.25 } },
      { at: 0.38, pose: PUZZLED },
      {
        at: 0.5,
        pose: { ...PUZZLED, head: [-0.4, 0.25, -0.4], lean: -0.05 },
      },
      { at: 0.61, pose: { ...PUZZLED, bend: 0.12, y: -0.4 } },
      { at: IDEA, pose: FOUND, ease: 'snap' },
      { at: 0.8, pose: { ...FOUND, y: 0 }, ease: 'drop' },
      ...rubbing,
      { at: 1.52, pose: RUBBING_OUT },
      { at: 1.68, pose: AMAZED, ease: 'snap' },
      {
        at: 1.78,
        pose: {
          ...AMAZED,
          y: 3.5,
          rightArm: [-0.2, -2.1],
          leftArm: [-0.2, 2.1],
        },
      },
      { at: 1.88, pose: { ...AMAZED, x: ASIDE, bend: -0.3 }, ease: 'drop' },
      { at: 2.06, pose: WAITING },
      { at: 2.26, pose: { ...WAITING, rightArm: [-2, 0.1] } },
      { at: CAUGHT, pose: CATCHING, ease: 'drop' },
      { at: CAUGHT + 0.1, pose: { ...CATCHING, bend: 0.36 } },
      { at: 2.58, pose: RAISING },
      { at: LIFTED, pose: PUTTING_DOWN },
      {
        at: LEAPS,
        pose: {
          ...BALANCING,
          rightLeg: CROUCHED.rightLeg,
          leftLeg: CROUCHED.leftLeg,
          rightArm: [-0.1, -1.2],
          leftArm: [-0.1, 1.2],
          turn: 0.5,
        },
      },
      {
        at: TOP,
        pose: { ...BALANCING, turn: Math.PI, y: LEAP },
        ease: 'linear',
      },
      { at: LANDS, pose: turned(BALANCING, 1), ease: 'linear' },
      { at: OFFERED, pose: OFFERING_IT, ease: 'snap' },
      { at: 3.7, pose: { ...OFFERING_IT, head: [-0.36, 0.3, 0.12] } },
      { at: SECONDS, pose: OFFERING_IT },
    ],
    props: [
      ...letters,
      rubbedCube,
      carried(ERASER, 'right-hand', { from: IDEA - 0.08, to: 1.74 }),
      { model: POT_OF_ROSE, placeAt: potAt },
    ],
    bursts: [
      {
        at: RUBS,
        until: RUBBED,
        kind: CRUMBS,
        count: 18,
        from: [-22, 37, 2],
        width: 4,
      },
      {
        at: GOLDEN,
        until: GOLDEN + 0.34,
        kind: 'glint',
        count: 14,
        from: [-6, 45, -14],
        width: 44,
      },
      { at: CAUGHT, kind: 'dust', count: 8, from: [ASIDE, 1, 6], width: 16 },
      {
        at: TOP - 0.08,
        until: LANDS + 0.4,
        kind: PETALS,
        count: 24,
        from: [ASIDE, 36, -8],
        width: 30,
      },
    ],
    shocks: [CAUGHT],
  },
};
