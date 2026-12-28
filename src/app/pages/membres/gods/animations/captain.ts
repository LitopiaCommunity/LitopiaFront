import {
  CharacterAnimation,
  PropPlace,
} from '../../../../characters/animation/story';
import {
  alternate,
  Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { DrawnPose, mix } from '../../../../characters/animation/pose';
import { CAPTAIN_CAP, PLANE, PROPELLER } from './captain-props';

/** From the side: the plane is easier to see. */
const TURN = -0.7;
/** He leaves with a whole circle: he does not undo it. */
const LANDED = TURN - 2 * Math.PI;

/** Then he faces the visitor. */
const FACING = -0.25;
const SALUTE: DrawnPose = {
  turn: FACING,
  rightArm: [-2.35, -0.1],
  leftArm: [0, 0.06],
  head: [-0.12, 0, 0],
  bend: -0.08,
};
const RUNNING: DrawnPose = {
  turn: TURN,
  x: 2,
  y: 1.6,
  bend: 0.12,
  rightArm: [0.2, -1.35],
  leftArm: [0.2, 1.35],
  rightLeg: [-0.95, 0],
  leftLeg: [0.95, 0],
  head: [-0.1, 0, 0],
};
const RUNNING_ON: DrawnPose = {
  ...RUNNING,
  y: 0.8,
  rightLeg: [0.95, 0],
  leftLeg: [-0.95, 0],
};
const FLYING: DrawnPose = {
  rightArm: [0.1, -1.57],
  leftArm: [0.1, 1.57],
  // His legs trail behind
  rightLeg: [0.75, -0.08],
  leftLeg: [0.6, 0.08],
  head: [-0.2, 0, 0],
};
/** The engine has stopped: he understands before he falls. */
const HANGING: DrawnPose = {
  turn: LANDED,
  y: 8,
  rightArm: [0, -1.9],
  leftArm: [0, 1.9],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.1],
  head: [0.05, 0.5, 0],
};
const FLAPPING: DrawnPose = {
  ...HANGING,
  rightArm: [0, -1.05],
  leftArm: [0, 1.05],
  rightLeg: [-0.6, -0.1],
  leftLeg: [0.6, 0.1],
};
/** On his bottom. */
const SEATED: DrawnPose = {
  turn: LANDED,
  y: 1.5,
  rightArm: [-0.5, -0.9],
  leftArm: [-0.5, 0.9],
  rightLeg: [-1.5, -0.25],
  leftLeg: [-1.5, 0.25],
  bend: 0.3,
  head: [0.3, 0.2, 0.1],
};
const PROUD: DrawnPose = { ...SALUTE, turn: FACING - 2 * Math.PI };

const PLANE_COMES = 0.62;
const TAKE_OFF = 1.2;
const CUT = 2.1;
const CRASH = 2.62;
const PLANE_GOES = 3.02;
const CIRCLE = 5;
const CIRCLE_STEPS = 6;

/** Around his pedestal, leaning into the turn. */
function circle(_: unknown, step: number): Keyframe {
  const part = (step + 1) / CIRCLE_STEPS;
  const around = part * 2 * Math.PI;
  return {
    at: mix(TAKE_OFF, CUT, part),
    ease: 'linear',
    pose: {
      ...FLYING,
      turn: TURN - around,
      x: -Math.sin(around) * CIRCLE,
      z: (Math.cos(around) - 1) * CIRCLE,
      y: 8 * Math.sin((part * Math.PI) / 2) + Math.sin(around) * 0.8,
      lean: Math.sin(part * Math.PI) * 0.28,
    },
  };
}

function planeAt(seconds: number): PropPlace {
  const crushed = progress(seconds, CRASH, CRASH + 0.12, 'snap');
  return {
    x: 0,
    y: mix(0, 1.2, crushed),
    z: 0,
    roll: crushed * 0.16,
    size:
      progress(seconds, PLANE_COMES, PLANE_COMES + 0.18, 'snap') -
      progress(seconds, PLANE_GOES, PLANE_GOES + 0.18),
  };
}

/** Faster and faster, then it dies with the engine: in turns. */
function propellerTurns(seconds: number): number {
  const running = Math.min(seconds, CUT) - PLANE_COMES;
  return Math.max(0, running) * 3.7 + progress(seconds, CUT, CRASH) * 0.4;
}

/** The fall throws it into the air: it lands on his head. */
function capHeight(seconds: number): number {
  const part = progress(seconds, CRASH - 0.12, CRASH + 0.66, 'linear');
  return 60 * part * (1 - part);
}

/**
 * On 6 September 2022, he announces Season 6 as a flight, with its take-off, its crew and its rules on
 * board: « Ici votre commandant de bord », fiche j42.
 */
export const CAPTAIN: CharacterAnimation = {
  caption: '« Ici votre commandant de bord », Saison 6, 2022',
  seconds: 3.95,
  zoom: 1,
  frames: [
    { at: 0, pose: {} },
    { at: 0.13, pose: { ...SALUTE, y: 2.5 } },
    { at: 0.24, pose: SALUTE, ease: 'drop' },
    { at: 0.6, pose: SALUTE },
    { at: 0.72, pose: { ...RUNNING, rightLeg: [0, 0], leftLeg: [0, 0], y: 3 } },
    ...alternate([RUNNING, RUNNING_ON], { from: 0.8, step: 0.08, count: 5 }),
    { at: TAKE_OFF, pose: { ...RUNNING_ON, x: 0 } },
    ...Array.from({ length: CIRCLE_STEPS }, circle),
    { at: CUT + 0.1, pose: HANGING },
    ...alternate([FLAPPING, HANGING], {
      from: CUT + 0.17,
      step: 0.065,
      count: 4,
    }),
    { at: CRASH, pose: SEATED, ease: 'drop' },
    { at: CRASH + 0.1, pose: { ...SEATED, y: 3, bend: 0.1 } },
    { at: CRASH + 0.2, pose: SEATED, ease: 'drop' },
    // The cap comes back
    { at: 3.06, pose: { ...SEATED, head: [-0.1, 0.4, 0] } },
    { at: 3.14, pose: { ...SEATED, head: [0.25, 0.4, 0] } },
    { at: 3.32, pose: { ...PROUD, y: 5 } },
    { at: 3.44, pose: PROUD, ease: 'drop' },
    { at: 3.95, pose: PROUD },
  ],
  props: [
    {
      model: CAPTAIN_CAP,
      on: 'head',
      placeAt: (seconds) => ({
        x: 0,
        y: mix(9, 0, progress(seconds, 0, 0.12, 'drop')) + capHeight(seconds),
        z: 0,
        turn: progress(seconds, CRASH - 0.12, CRASH + 0.66) * 2 * Math.PI,
        size:
          progress(seconds, 0, 0.08, 'snap') - progress(seconds, 3.72, 3.92),
      }),
    },
    { model: PLANE, on: 'waist', placeAt: planeAt },
    {
      model: PROPELLER,
      on: 'waist',
      placeAt: (seconds) => {
        const { y, roll = 0, size } = planeAt(seconds);
        const nose = 11.4;
        return {
          x: 0,
          y: y + 1 - nose * Math.sin(roll),
          z: nose * Math.cos(roll),
          roll,
          spin: propellerTurns(seconds) * 2 * Math.PI,
          size,
        };
      },
    },
  ],
  bursts: [
    {
      at: 0.8,
      until: TAKE_OFF,
      kind: 'dust',
      count: 12,
      from: [8, 1, -3],
      width: 6,
    },
    {
      at: TAKE_OFF,
      until: CUT,
      kind: 'cloud',
      count: 22,
      from: [0, 14, -8],
      width: 26,
    },
    {
      at: CUT,
      until: CRASH,
      kind: 'smoke',
      count: 6,
      // Behind his head: his face is what matters
      from: [-11, 22, -4],
      width: 3,
    },
    { at: CRASH, kind: 'dust', count: 16, from: [0, 1, 10], width: 24 },
    // The bags of the passengers
    { at: CRASH, kind: 'luggage', count: 9, from: [2, 10, -4], width: 14 },
  ],
  shocks: [CRASH],
};
