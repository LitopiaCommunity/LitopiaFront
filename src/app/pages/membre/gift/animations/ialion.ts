import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { CROUCHED } from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  HINGE,
  IDOL_JAW,
  IDOL_LID,
  IDOL_PUPILS,
  MESSY_HAIR,
  QUESTION_MARKS,
  TONGUE_LOOP,
  TONGUE_RING,
} from './ialion-props';

const LANDED = 0.34;
const WHO = 0.82;
const OPENED = 1.42;
const CAUGHT = 1.8;
const IN_MOUTH = 2.12;
const GULP = 2.62;
const INNOCENT = 2.86;
const SPAT = 3.34;
const BACK = 3.72;
const GONE = 4.35;
const SECONDS = 4.5;

const IDOL = { x: 14.5, z: -9, turn: -0.32 };
/** Where he stands: next to it, never in front of its mouth. */
const HIS = { x: -12, z: 4 };

const STARTLED: DrawnPose = {
  ...HIS,
  x: -9,
  y: 5,
  turn: 0.35,
  rightArm: [-0.3, -1.9],
  leftArm: [-0.3, 1.9],
  rightLeg: [-0.3, -0.35],
  leftLeg: [0.25, 0.35],
  head: [0.1, 0.5, 0],
  bend: -0.15,
};
/** What is that thing? */
const STARING: DrawnPose = {
  ...HIS,
  turn: 0.75,
  rightArm: [0.15, -0.35],
  leftArm: [0.15, 0.35],
  rightLeg: [-0.15, -0.1],
  leftLeg: [0.2, 0.1],
  head: [0, 0.45, 0.12],
  bend: 0.15,
};
const SHRUGGING: DrawnPose = {
  ...HIS,
  turn: -0.1,
  rightArm: [-0.55, -0.95],
  leftArm: [-0.55, 0.95],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.05, 0, -0.28],
};
/** A warm breath on his neck. */
const FROZEN: DrawnPose = {
  ...HIS,
  rightArm: [0.05, -0.3],
  leftArm: [0.05, 0.3],
  head: [0, 0.2, 0],
};
const GRABBED: DrawnPose = {
  ...HIS,
  x: -10,
  lean: 0.16,
  rightArm: [-0.4, -2.2],
  leftArm: [-0.4, 2.2],
  rightLeg: [-0.4, -0.3],
  leftLeg: [0.4, 0.3],
  head: [-0.3, 0, 0],
};
const FLYING: DrawnPose = {
  x: 2,
  y: 17,
  z: 6,
  size: 0.8,
  lean: -1.7,
  rightArm: [0, -2.6],
  leftArm: [0, 2.6],
  rightLeg: [-0.5, -0.4],
  leftLeg: [0.5, 0.4],
};
/** Head first: only his legs come out of the mouth. */
const SWALLOWED: DrawnPose = {
  x: IDOL.x,
  y: 18.6,
  z: IDOL.z + 5,
  size: 0.68,
  lean: -Math.PI,
  rightArm: [0, -0.1],
  leftArm: [0, 0.1],
};
const EATEN: DrawnPose = { ...SWALLOWED, y: 10, size: 0.2 };
const DIZZY: DrawnPose = {
  ...HIS,
  rightArm: [-0.2, -0.75],
  leftArm: [-0.2, 0.75],
  rightLeg: [0, -0.25],
  leftLeg: [0, 0.25],
  head: [0.1, 0, 0.35],
  lean: 0.1,
};
/** It was the statue, all along! */
const ACCUSING: DrawnPose = {
  ...HIS,
  turn: -0.15,
  rightArm: [0.2, -0.6],
  leftArm: [-0.25, 1.5],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [-0.1, -0.1, -0.1],
  bend: -0.08,
};

/** His legs beat the air, faster than the eye would like. */
const KICKING: Keyframe[] = Array.from({ length: 5 }, (_, rank) => {
  const side = rank % 2 === 0 ? 1 : -1;
  return {
    at: IN_MOUTH + rank * 0.095,
    pose: {
      ...SWALLOWED,
      y: SWALLOWED.y! - (rank % 2),
      rightLeg: [0.75 * side, -0.35],
      leftLeg: [-0.75 * side, 0.35],
    },
  };
});

const FRAMES: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: STARTLED, ease: 'snap' },
  { at: 0.22, pose: { ...STARTLED, y: 6 } },
  { at: LANDED, pose: { ...CROUCHED, ...HIS, turn: 0.5 }, ease: 'drop' },
  { at: 0.48, pose: STARING },
  { at: 0.7, pose: { ...STARING, bend: 0.25, head: [-0.15, 0.45, -0.12] } },
  { at: WHO, pose: { ...SHRUGGING, y: 2.5 }, ease: 'snap' },
  { at: 0.94, pose: SHRUGGING, ease: 'drop' },
  { at: OPENED - 0.1, pose: { ...SHRUGGING, head: [-0.05, 0, 0.2] } },
  { at: OPENED, pose: { ...FROZEN, y: 1.5 }, ease: 'snap' },
  { at: 1.54, pose: FROZEN },
  { at: CAUGHT - 0.06, pose: { ...FROZEN, head: [-0.2, 1.05, 0] } },
  { at: CAUGHT, pose: GRABBED, ease: 'snap' },
  { at: 1.88, pose: { ...GRABBED, lean: 0.22, x: -10.5 } },
  { at: 2, pose: FLYING, ease: 'linear' },
  ...KICKING,
  { at: GULP, pose: EATEN, ease: 'drop' },
  { at: SPAT, pose: EATEN },
  {
    at: SPAT + 0.16,
    pose: { ...FLYING, x: 4, lean: -1.5, size: 0.8 },
    ease: 'linear',
  },
  { at: BACK - 0.08, pose: { ...DIZZY, y: 11, lean: -0.2 }, ease: 'linear' },
  { at: BACK, pose: { ...CROUCHED, ...HIS }, ease: 'drop' },
  { at: 3.84, pose: { ...DIZZY, y: 1 } },
  { at: 3.96, pose: { ...DIZZY, lean: -0.1, head: [0.1, 0, -0.35] } },
  { at: 4.08, pose: { ...ACCUSING, y: 1.5 }, ease: 'snap' },
  { at: 4.22, pose: ACCUSING },
  { at: SECONDS, pose: { ...ACCUSING, x: -8 } },
];

/** How wide its mouth is open, in radians. */
function gapeAt(seconds: number): number {
  const creep = 0.16 * progress(seconds, 1.08, 1.24);
  const wide = 1.62 * progress(seconds, OPENED - 0.12, OPENED + 0.04, 'snap');
  const onHisLegs = 0.95 * progress(seconds, IN_MOUTH, IN_MOUTH + 0.1, 'drop');
  const munch = 0.12 * Math.sin((seconds - IN_MOUTH) * 33);
  const isMunching = seconds > IN_MOUTH + 0.1 && seconds < GULP - 0.06;
  const shut = 0.83 * progress(seconds, GULP - 0.06, GULP + 0.03, 'drop');
  const spit =
    1.5 *
    (progress(seconds, SPAT - 0.08, SPAT + 0.04, 'snap') -
      progress(seconds, SPAT + 0.24, SPAT + 0.36, 'drop'));
  const chew = 0.16 * pulse(seconds, INNOCENT - 0.1, 0.07);
  return (
    creep + wide - onHisLegs + (isMunching ? munch : 0) - shut + chew + spit
  );
}

/** It swells with its mouth, and gets squashed when it lands or swallows. */
function idolAt(seconds: number): Required<Omit<PropPlace, 'roll' | 'shade'>> {
  const wide = progress(seconds, OPENED - 0.12, OPENED + 0.04, 'snap');
  const calm = progress(seconds, GULP, GULP + 0.12);
  const burp = pulse(seconds, SPAT + 0.06, 0.2);
  const squashed =
    pulse(seconds, LANDED + 0.03, 0.09) + pulse(seconds, GULP + 0.06, 0.09);
  return {
    ...IDOL,
    y: 4 * arc(seconds, 0.06, LANDED) + 3 * arc(seconds, GULP, GULP + 0.16),
    spin: 0.07 * Math.sin((seconds - GULP) * 26) * pulse(seconds, 2.78, 0.16),
    size:
      sizeBetween(seconds, 0, GONE) *
      (1 + 0.2 * wide * (1 - calm) + 0.12 * burp - 0.07 * squashed),
  };
}

/** Its lid, from the hinge at its back. `aside`: to the right, along its face. */
function onHinge(seconds: number, aside = 0): PropPlace {
  const { x, y, z, turn, spin, size } = idolAt(seconds);
  const right = aside * size - Math.sin(spin) * HINGE.up * size;
  const back = HINGE.back * size;
  return {
    x: x + right * Math.cos(turn) - back * Math.sin(turn),
    y: y + HINGE.up * size,
    z: z - right * Math.sin(turn) - back * Math.cos(turn),
    turn,
    spin,
    size,
    roll: -gapeAt(seconds),
  };
}

/** Towards him, then to the sky and away once he is inside: « qui ? moi ? ». */
function glanceAt(seconds: number): number {
  return (
    -2.2 * progress(seconds, 0.98, 1.08) +
    2.2 * progress(seconds, GULP, GULP + 0.1) -
    2.2 * progress(seconds, INNOCENT, INNOCENT + 0.08) +
    4.4 * progress(seconds, INNOCENT + 0.18, INNOCENT + 0.28) -
    2.2 * progress(seconds, SPAT - 0.1, SPAT) +
    2.2 * progress(seconds, 4.02, 4.1)
  );
}

const TONGUE_OUT = OPENED + 0.2;

/** The middle of his belly, wherever he flies. */
function waistAt(seconds: number) {
  const { x, y, z, lean, size } = poseAt(FRAMES, seconds);
  return {
    x: x - Math.sin(lean) * 14 * size,
    y: y + Math.cos(lean) * 14 * size,
    z,
    lean,
    size,
  };
}

const RINGS = 11;

/** From its throat to his belly: it whips out in a curve, then pulls straight. */
function ringAt(rank: number): PropTrack['placeAt'] {
  const part = rank / (RINGS - 1);
  return (seconds) => {
    if (seconds < TONGUE_OUT || seconds > IN_MOUTH + 0.04) {
      return null;
    }
    const reach = progress(seconds, TONGUE_OUT, CAUGHT, 'drop') * part;
    const waist = waistAt(seconds);
    const slack = 1 - progress(seconds, CAUGHT, CAUGHT + 0.1);
    return {
      x: mix(IDOL.x, waist.x, reach),
      y:
        mix(8, waist.y, reach) +
        Math.sin(reach * Math.PI) * (7 + 6 * slack) +
        0.4 * (rank % 2),
      z: mix(IDOL.z, waist.z, reach),
      turn: IDOL.turn,
      size: 1.15 - 0.25 * part,
    };
  };
}

/**
 * In the evening of 3 July 2024 (Saison 8), Abeegillr finds a statue: « qui a fait ca? XD ». Everybody suspects the
 * band of ialion, who answers: « qui ? moi ? ». Nobody ever said who had built it, and neither do we: fiche c319.
 * Here the statue is an idol of our own: it swallows him, plays innocent in its turn, then spits him out.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption:
      'Qui a posé la statue\u00a0? «\u00a0qui\u00a0? moi\u00a0?\u00a0», 2024',
    seconds: SECONDS,
    zoom: 1,
    frames: FRAMES,
    props: [
      { model: IDOL_JAW, placeAt: idolAt },
      { model: IDOL_LID, placeAt: (seconds) => onHinge(seconds) },
      {
        model: IDOL_PUPILS,
        placeAt: (seconds) => onHinge(seconds, glanceAt(seconds)),
      },
      ...Array.from({ length: RINGS }, (_, rank) => ({
        model: TONGUE_RING,
        placeAt: ringAt(rank),
      })),
      {
        model: TONGUE_LOOP,
        placeAt: (seconds) => {
          if (seconds < CAUGHT - 0.02 || seconds > IN_MOUTH + 0.04) {
            return null;
          }
          const { lean, ...waist } = waistAt(seconds);
          return { ...waist, spin: lean };
        },
      },
      {
        model: MESSY_HAIR,
        on: 'head',
        placeAt: (seconds) =>
          seconds < SPAT
            ? null
            : { x: 0, y: 0, z: 0, size: sizeBetween(seconds, SPAT, SECONDS) },
      },
    ],
    bursts: [
      { at: 0.03, kind: 'dust', count: 10, from: [14, 2, 6], width: 30 },
      { at: LANDED, kind: 'dust', count: 14, from: [14, 1, 6], width: 34 },
      ...[-22, -4].map((x, rank) => ({
        at: WHO + 0.06 + rank * 0.14,
        kind: QUESTION_MARKS,
        count: 1,
        from: [x, 36, 6] as const,
      })),
      { at: 1.56, kind: 'sweat', count: 6, from: [-14, 32, 8], width: 6 },
      { at: IN_MOUTH, kind: 'sweat', count: 5, from: [14, 22, 6], width: 24 },
      { at: GULP, kind: 'dust', count: 10, from: [14, 2, 6], width: 30 },
      ...[6, 23].map((x, rank) => ({
        at: INNOCENT + 0.04 + rank * 0.14,
        kind: QUESTION_MARKS,
        count: 1,
        from: [x, 34, 6] as const,
      })),
      { at: SPAT, kind: 'dust', count: 8, from: [8, 16, 8], width: 12 },
      { at: SPAT + 0.04, kind: 'sweat', count: 8, from: [8, 18, 8], width: 8 },
      { at: BACK, kind: 'dust', count: 8, from: [-12, 1, 6], width: 14 },
      { at: 3.8, kind: 'glint', count: 5, from: [-12, 34, 6], width: 14 },
    ],
    shocks: [LANDED, GULP],
  },
};
