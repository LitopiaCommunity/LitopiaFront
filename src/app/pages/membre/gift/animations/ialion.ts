import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { DrawnPose } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
} from '../../../../characters/animation/story';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import { CROUCHED } from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import { FRIENDLY_ARM, QUESTION_MARKS, STATUE } from './ialion-props';

const LANDED = 0.36;
const SEEN = 0.55;
const CAUGHT = 1.05;
const PEEKS = [1.32, 1.62];
const WHO = 1.92;
const ME = 2.45;
const SHRUG = 2.92;
const HUG = 3.24;
const GONE = 4.2;
const SECONDS = 4.3;

const STARTLED: DrawnPose = {
  y: 5,
  rightArm: [-0.3, -1.9],
  leftArm: [-0.3, 1.9],
  rightLeg: [-0.3, -0.35],
  leftLeg: [0.25, 0.35],
  head: [0.2, 0, 0],
  bend: 0.15,
};
/** Back to the visitor, chin up: it is really tall. */
const LOOKING_UP: DrawnPose = {
  turn: Math.PI - 0.25,
  x: -5,
  z: 6,
  rightArm: [0.15, -0.5],
  leftArm: [0.15, 0.5],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [-0.75, 0, 0],
  bend: -0.16,
};
/** Nothing to see here. */
const HIDING: DrawnPose = {
  ...turned({}, 1),
  z: 5,
  rightArm: [-0.15, -1.45],
  leftArm: [-0.15, 1.45],
  rightLeg: [0, -0.4],
  leftLeg: [0, 0.4],
  head: [-0.05, 0, 0],
};
const ASKING: DrawnPose = {
  ...turned({}, 1),
  z: 5,
  rightArm: [-0.75, -0.45],
  leftArm: [-0.75, 0.45],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
};
/** One hand on the heart, thrown back: innocence itself. */
const OUTRAGED: DrawnPose = {
  ...turned({ turn: 0.3 }, 1),
  z: 5,
  rightArm: [-1.05, 0.75],
  leftArm: [0.25, 0.75],
  rightLeg: [-0.15, -0.1],
  leftLeg: [0.2, 0.15],
  head: [-0.12, -0.3, 0.24],
  bend: -0.2,
};
const SHRUGGING: DrawnPose = {
  ...turned({}, 1),
  x: -3,
  z: 5,
  rightArm: [-0.55, -0.85],
  leftArm: [-0.55, 0.85],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.05, 0, -0.28],
};
/** Closer to each other than he would like. */
const HUGGED: DrawnPose = {
  ...turned({}, 1),
  x: -5,
  z: 5,
  rightArm: [0.05, -0.12],
  leftArm: [0.05, 0.12],
  head: [0.05, 0, 0],
};

/** A sigh, and his head falls to its side: friends, then. */
const RESIGNED: DrawnPose = {
  ...HUGGED,
  rightArm: [-0.2, 0.05],
  leftArm: [-0.2, -0.05],
  head: [0.16, 0, -0.3],
  bend: 0.16,
};

/** He slides to the side where it looks over his shoulder. */
function hide(at: number, side: number): Keyframe[] {
  const there: DrawnPose = {
    ...HIDING,
    x: 9 * side,
    lean: -0.16 * side,
    head: [-0.05, 0.25 * side, 0],
  };
  return [
    { at, pose: { ...there, y: 1.5 }, ease: 'snap' },
    { at: at + 0.13, pose: there },
  ];
}

/** From three quarters, as in the picture: one sees that it has a bag. */
const STATUE_TURN = -0.35;
/** A little to the right: one sees its legs, and the visor above his crown. */
const STATUE_PLACE = { x: 5, z: -12 };

/** It leans, turns and gets squashed all in one piece: it is made of stone. */
function statueAt(seconds: number): PropPlace {
  const hug = progress(seconds, HUG - 0.14, HUG + 0.08, 'snap');
  const peek =
    progress(seconds, PEEKS[0] - 0.2, PEEKS[0] - 0.04, 'snap') -
    2 * progress(seconds, PEEKS[1] - 0.18, PEEKS[1] - 0.02, 'snap') +
    progress(seconds, WHO - 0.16, WHO);
  return {
    ...STATUE_PLACE,
    y: 3 * arc(seconds, 0.06, LANDED),
    // It looks for the culprit too, exactly as he does
    turn: STATUE_TURN + 0.6 * lookAround(seconds),
    spin: -0.2 * peek + 0.15 * hug,
    size:
      sizeBetween(seconds, 0, GONE) *
      (1 - 0.07 * pulse(seconds, LANDED + 0.03, 0.09)),
  };
}

/** -1: to the left of the screen, 1: to the right. */
function lookAround(seconds: number): number {
  return (
    -progress(seconds, WHO, WHO + 0.12) +
    2 * progress(seconds, WHO + 0.2, WHO + 0.34) -
    progress(seconds, ME - 0.14, ME)
  );
}

/**
 * In the evening of 3 July 2024 (Saison 8), Abeegillr finds a statue of Amogus: « qui a fait ca? XD ». Everybody
 * thinks of the Royaume de l'AMOGUS, and ialion answers: « qui ? moi ? ». Nobody ever said who had built it, and
 * neither do we: fiche c319.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption:
      'La statue d’Amogus\u00a0? «\u00a0qui\u00a0? moi\u00a0?\u00a0», 2024',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: 0.12, pose: STARTLED, ease: 'snap' },
      { at: 0.24, pose: { ...STARTLED, y: 6 } },
      {
        at: 0.38,
        pose: { ...CROUCHED, z: 5, head: [0.1, 0, 0] },
        ease: 'drop',
      },
      {
        at: SEEN,
        pose: { ...LOOKING_UP, head: [0, 0, 0], y: 1 },
        ease: 'smooth',
      },
      { at: 0.78, pose: LOOKING_UP },
      { at: 0.88, pose: LOOKING_UP },
      { at: CAUGHT, pose: { ...HIDING, y: 5 }, ease: 'snap' },
      { at: 1.15, pose: HIDING, ease: 'drop' },
      ...hide(PEEKS[0], 1),
      ...hide(PEEKS[1], -1),
      { at: WHO, pose: { ...ASKING, x: -2 }, ease: 'snap' },
      { at: WHO + 0.12, pose: { ...ASKING, head: [0, -0.95, 0] } },
      { at: WHO + 0.2, pose: { ...ASKING, head: [0, -0.95, 0] } },
      { at: WHO + 0.34, pose: { ...ASKING, head: [0, 0.95, 0] } },
      { at: WHO + 0.4, pose: { ...ASKING, head: [0, 0.95, 0] } },
      { at: ME, pose: { ...OUTRAGED, y: 1 }, ease: 'snap' },
      { at: 2.78, pose: OUTRAGED },
      { at: SHRUG, pose: { ...SHRUGGING, y: 2.5 }, ease: 'snap' },
      { at: 3.06, pose: SHRUGGING, ease: 'drop' },
      { at: HUG - 0.05, pose: SHRUGGING },
      // Heavier than it looks
      {
        at: HUG + 0.04,
        pose: { ...HUGGED, bend: 0.22, lean: -0.1, head: [0.2, 0, 0] },
        ease: 'drop',
      },
      { at: 3.42, pose: { ...HUGGED, head: [0.25, -0.85, 0] } },
      { at: 3.54, pose: { ...HUGGED, head: [0.25, -0.85, 0] } },
      { at: 3.66, pose: { ...HUGGED, y: 1, head: [-0.15, 0, 0] } },
      { at: 3.8, pose: RESIGNED, ease: 'drop' },
      { at: 4.12, pose: RESIGNED },
      { at: SECONDS, pose: HUGGED },
    ],
    props: [
      { model: STATUE, placeAt: statueAt },
      {
        model: FRIENDLY_ARM,
        placeAt: (seconds) => {
          const above = 1 - progress(seconds, HUG - 0.14, HUG + 0.02, 'drop');
          const size = sizeBetween(seconds, HUG - 0.2, GONE);
          // Its shoulder stays on the statue, that shrinks down to its feet
          const statue = sizeBetween(seconds, 0, GONE);
          return {
            // From the outside: his face stays in sight
            x: STATUE_PLACE.x + 6.5 * statue - 23 * size - 4 * above,
            y: 24.2 * statue + 12 * above,
            z: STATUE_PLACE.z + 8 * statue + 9 * size,
            roll: -0.7 * above,
            size,
          };
        },
      },
    ],
    bursts: [
      { at: 0.03, kind: 'dust', count: 14, from: [0, 2, -4], width: 34 },
      { at: LANDED, kind: 'dust', count: 14, from: [0, 1, -4], width: 34 },
      { at: PEEKS[0], kind: 'sweat', count: 6, from: [20, 28, 6], width: 3 },
      { at: PEEKS[1], kind: 'sweat', count: 6, from: [-20, 28, 6], width: 3 },
      ...[-20, 0, 15].map((x, rank) => ({
        at: WHO + 0.06 + rank * 0.14,
        kind: QUESTION_MARKS,
        count: 1,
        from: [x, 38, 4] as const,
      })),
      { at: HUG, kind: 'dust', count: 5, from: [-17, 25, 4], width: 4 },
      // The visor winks
      { at: 3.66, kind: 'glint', count: 1, from: [-16, 38, 4] },
      { at: 3.74, kind: 'glint', count: 2, from: [-8, 38, 4], width: 8 },
    ],
    shocks: [LANDED],
  },
};
