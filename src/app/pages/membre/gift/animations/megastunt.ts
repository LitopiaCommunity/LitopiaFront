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
import {
  CROUCHED,
  LIFTING,
} from '../../../../characters/animation/toolbox/poses';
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
const IDEA = 0.8;
const RUBS = 1;
const STROKE = 0.1;
const RUBBED = 1.6;
const GOLDEN = 1.74;
const CAUGHT = 2.32;
const LIFTED = 2.68;
const LEAPS = 2.8;
const TOP = 3;
const LANDS = 3.22;
const OFFERED = 3.44;
const SECONDS = 4;

/** Where the word stands above him: then it goes up and back, and leaves its place to the rose. */
const WORD = { y: 37.4, z: 0 };
const GOLDEN_WORD = { y: 45, z: -6 };
/** He stays under the word, that is a little to the left. */
const ASIDE = -3;
/** How high he leaps with his rose. */
const LEAP = 4;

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
  x: -13.8,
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
  x: -13.4,
  y: 2.5,
  lean: -0.08,
  rightArm: [-2.8, 0.1],
  leftArm: [0.2, 0.8],
  leftLeg: [0.1, 0.2],
  head: [-0.6, -0.1, -0.05],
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
  rightArm: [-1.9, 0.15],
  leftArm: [-1.9, -0.15],
  head: [-0.2, 0, 0],
};
const TRIUMPH: DrawnPose = {
  x: ASIDE,
  ...LIFTING,
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
  head: [-0.2, 0, 0],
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

/** Where the pot is from the middle of his feet, moment after moment: always between his two hands once he has caught it. */
const POT_PLACES: readonly { at: number; place: PropPlace; ease?: Ease }[] = [
  { at: 1.96, place: { x: 0, y: 60, z: 11, roll: -0.5 } },
  { at: CAUGHT, place: { x: 0, y: 5, z: 12, roll: 0.25 }, ease: 'drop' },
  { at: CAUGHT + 0.1, place: { x: 0, y: 5, z: 12, roll: 0.25 } },
  { at: 2.54, place: { x: 0, y: 22, z: 12 } },
  { at: LIFTED, place: { x: 0, y: 33, z: 1.5 } },
  { at: LEAPS, place: { x: 0, y: 29.5, z: 2.5 } },
  { at: TOP, place: { x: 0, y: 33 + LEAP, z: 1 } },
  { at: LANDS, place: { x: 0, y: 32.5, z: 1 }, ease: 'drop' },
  { at: 3.33, place: { x: -4, y: 24, z: 10 } },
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
  const between = (key: 'x' | 'y' | 'z' | 'turn' | 'roll') =>
    mix(from.place[key] ?? 0, to.place[key] ?? 0, part);
  return {
    x: ASIDE + between('x'),
    y: between('y'),
    z: between('z'),
    turn: between('turn'),
    roll: between('roll'),
    size: sizeBetween(seconds, 1.86, SECONDS - 0.05),
  };
}

/** The line of the word: it falls, trembles under the eraser, then goes up once it is golden. */
function lineAt(seconds: number): { y: number; z: number } {
  const falls = 9 * (1 - progress(seconds, 0, WORD_LANDS, 'drop'));
  const bounce = arc(seconds, WORD_LANDS, WORD_LANDS + 0.16) * 1.6;
  const rises = progress(seconds, 1.9, 2.2);
  return {
    y: mix(WORD.y, GOLDEN_WORD.y, rises) + falls + bounce,
    z: mix(WORD.z, GOLDEN_WORD.z, rises),
  };
}

const letters = LETTERS.map(({ model, x }, rank): PropTrack => {
  const lights = GOLDEN + rank * 0.045;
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
      x: RUBBED_CUBE.x - flies * 9,
      y: y + flies * 26 - flies * flies * 50,
      z: z + flies * 14,
      roll: flies * 7,
      spin: flies * 5,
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
        at: 0.55,
        pose: { ...PUZZLED, head: [-0.4, 0.25, -0.4], lean: -0.05 },
      },
      { at: 0.68, pose: { ...PUZZLED, bend: 0.12, y: -0.4 } },
      { at: IDEA, pose: FOUND, ease: 'snap' },
      { at: 0.88, pose: { ...FOUND, y: 0 }, ease: 'drop' },
      ...rubbing,
      { at: RUBBED, pose: { ...RUBBING_LEFT, y: 3.5 } },
      { at: 1.76, pose: AMAZED, ease: 'snap' },
      {
        at: 1.86,
        pose: {
          ...AMAZED,
          y: 3.5,
          rightArm: [-0.2, -2.1],
          leftArm: [-0.2, 2.1],
        },
      },
      { at: 1.98, pose: { ...AMAZED, x: ASIDE, bend: -0.3 }, ease: 'drop' },
      { at: 2.14, pose: WAITING },
      { at: 2.24, pose: { ...WAITING, rightArm: [-2, 0.1] } },
      { at: CAUGHT, pose: CATCHING, ease: 'drop' },
      { at: CAUGHT + 0.1, pose: { ...CATCHING, bend: 0.36 } },
      { at: 2.54, pose: RAISING },
      { at: LIFTED, pose: TRIUMPH },
      {
        at: LEAPS,
        pose: { ...CROUCHED, ...LIFTING, x: ASIDE, bend: 0.12, turn: 0.5 },
      },
      {
        at: TOP,
        pose: { ...TRIUMPH, turn: Math.PI, y: LEAP },
        ease: 'linear',
      },
      { at: LANDS, pose: turned(TRIUMPH, 1), ease: 'linear' },
      { at: OFFERED, pose: OFFERING_IT, ease: 'snap' },
      { at: 3.7, pose: { ...OFFERING_IT, head: [-0.36, 0.3, 0.12] } },
      { at: SECONDS, pose: OFFERING_IT },
    ],
    props: [
      ...letters,
      rubbedCube,
      carried(ERASER, 'right-hand', { from: IDEA - 0.08, to: 1.82 }),
      { model: POT_OF_ROSE, placeAt: potAt },
    ],
    bursts: [
      {
        at: RUBS,
        until: RUBBED,
        kind: CRUMBS,
        count: 22,
        from: [-20, 38, 6],
        width: 8,
      },
      {
        at: GOLDEN,
        until: GOLDEN + 0.34,
        kind: 'gold',
        count: 24,
        from: [-6, 42, -8],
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
