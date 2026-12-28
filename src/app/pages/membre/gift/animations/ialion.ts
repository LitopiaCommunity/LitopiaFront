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
  HEAD_HINGE,
  JAW_HINGE,
  LICKING_TONGUE,
  MESSY_HAIR,
  QUESTION_MARKS,
  STATUE,
  STATUE_HEAD,
  STATUE_JAW,
  TONGUE_LOOP,
  TONGUE_RING,
} from './ialion-props';

const LANDED = 0.32;
const WHO = 0.66;
const OPENED = 1.14;
const CAUGHT = 1.5;
const IN_MOUTH = 1.84;
const GULP = 2.36;
const LICK = 2.5;
const INNOCENT = 2.8;
const SPAT = 3.42;
const BACK = 3.8;
const GONE = 4.35;
const SECONDS = 4.5;

/** Behind his shoulder, from three quarters: one sees its bag. */
const PLACE = { x: 9, z: -11, turn: -0.3 };
const HIS = { x: -12, z: 6 };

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
/** Above the lower teeth, before he goes down between them. */
const FLYING: DrawnPose = {
  x: -3,
  y: 18.5,
  z: 14,
  size: 0.85,
  lean: -1.2,
  rightArm: [0, -2.6],
  leftArm: [0, 2.6],
  rightLeg: [-0.5, -0.4],
  leftLeg: [0.5, 0.4],
};
/** Across the mouth, head first: only his legs stick out of its corner. */
const SWALLOWED: DrawnPose = {
  x: -13,
  y: 18.4,
  z: 0.5,
  size: 0.68,
  lean: -1.3,
  rightArm: [0, -2.8],
  leftArm: [0, 2.8],
};
const EATEN: DrawnPose = {
  ...SWALLOWED,
  x: 8,
  y: 16,
  z: -9,
  size: 0.2,
  lean: -0.5,
};
/** Out of the throat, above the lower teeth. */
const SPITTED: DrawnPose = {
  ...FLYING,
  x: 0,
  y: 18.5,
  z: 14,
  size: 0.7,
  lean: -0.8,
};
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
  const isApart = rank % 2 === 0;
  return {
    at: IN_MOUTH + rank * 0.1,
    pose: {
      ...SWALLOWED,
      x: SWALLOWED.x! + rank * 0.6,
      rightLeg: isApart ? [0.4, -0.75] : [-0.4, 0.1],
      leftLeg: isApart ? [-0.4, 0.5] : [0.4, -0.15],
    },
  };
});

const FRAMES: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: STARTLED, ease: 'snap' },
  { at: 0.2, pose: { ...STARTLED, y: 6 } },
  { at: LANDED, pose: { ...CROUCHED, ...HIS, turn: 0.5 }, ease: 'drop' },
  { at: 0.44, pose: STARING },
  { at: 0.56, pose: { ...STARING, bend: 0.2, head: [-0.2, 0.55, -0.1] } },
  { at: WHO, pose: { ...SHRUGGING, y: 2.5 }, ease: 'snap' },
  { at: 0.78, pose: SHRUGGING, ease: 'drop' },
  { at: OPENED - 0.08, pose: { ...SHRUGGING, head: [-0.05, 0, 0.2] } },
  { at: OPENED, pose: { ...FROZEN, y: 1.5 }, ease: 'snap' },
  { at: 1.24, pose: FROZEN },
  { at: CAUGHT - 0.08, pose: { ...FROZEN, head: [-0.2, 1.05, 0] } },
  { at: CAUGHT, pose: GRABBED, ease: 'snap' },
  { at: 1.6, pose: { ...GRABBED, lean: 0.22, x: -12.5 } },
  { at: 1.73, pose: FLYING, ease: 'linear' },
  ...KICKING,
  { at: GULP, pose: EATEN, ease: 'drop' },
  { at: SPAT, pose: EATEN },
  { at: SPAT + 0.1, pose: SPITTED, ease: 'linear' },
  {
    at: SPAT + 0.24,
    pose: { ...SPITTED, x: -7, y: 18, size: 1, lean: -0.4 },
    ease: 'linear',
  },
  { at: BACK, pose: { ...CROUCHED, ...HIS }, ease: 'drop' },
  { at: 3.9, pose: { ...DIZZY, y: 1 } },
  { at: 4, pose: { ...DIZZY, lean: -0.1, head: [0.1, 0, -0.35] } },
  { at: 4.1, pose: { ...ACCUSING, y: 1.5 }, ease: 'snap' },
  { at: 4.24, pose: ACCUSING },
  { at: SECONDS, pose: { ...ACCUSING, x: -8 } },
];

/** How wide its belly is open: 0 shut, 1 as wide as it can. */
function gapeAt(seconds: number): number {
  const creep = 0.08 * progress(seconds, 0.9, 1);
  const wide = 0.92 * progress(seconds, OPENED - 0.1, OPENED + 0.06, 'snap');
  const onHim = 0.36 * progress(seconds, IN_MOUTH - 0.02, IN_MOUTH + 0.08);
  const munch = 0.1 * Math.sin((seconds - IN_MOUTH) * 31);
  const isMunching = seconds > IN_MOUTH + 0.08 && seconds < GULP - 0.06;
  const shut = 0.64 * progress(seconds, GULP - 0.06, GULP + 0.04, 'drop');
  const lick =
    0.13 *
    (progress(seconds, LICK - 0.06, LICK) -
      progress(seconds, INNOCENT - 0.08, INNOCENT));
  const spit =
    progress(seconds, SPAT - 0.1, SPAT + 0.04, 'snap') -
    progress(seconds, SPAT + 0.24, SPAT + 0.36, 'drop');
  return creep + wide - onHim + (isMunching ? munch : 0) - shut + lick + spit;
}

/** It swells with its mouth, and gets squashed when it lands or swallows. */
function statueAt(seconds: number): Required<Omit<PropPlace, 'shade'>> {
  const wide = progress(seconds, OPENED - 0.1, OPENED + 0.06, 'snap');
  const calm = progress(seconds, GULP, GULP + 0.12);
  const squashed =
    pulse(seconds, LANDED + 0.03, 0.09) + pulse(seconds, GULP + 0.06, 0.09);
  return {
    x: PLACE.x,
    y: 4 * arc(seconds, 0.05, LANDED) + 3 * arc(seconds, GULP, GULP + 0.16),
    z: PLACE.z,
    turn: PLACE.turn + 0.45 * lookAround(seconds),
    roll: 0,
    spin: 0.1 * lookAround(seconds),
    size:
      sizeBetween(seconds, 0, GONE) *
      (0.95 + 0.06 * wide * (1 - calm) - 0.07 * squashed),
  };
}

/** « qui ? moi ? »: -1 to the left of the screen, 1 to the right. */
function lookAround(seconds: number): number {
  return (
    -progress(seconds, INNOCENT, INNOCENT + 0.12) +
    2 * progress(seconds, INNOCENT + 0.24, INNOCENT + 0.38) -
    progress(seconds, SPAT - 0.2, SPAT - 0.08)
  );
}

/** What turns with the statue: from its feet, before it turns itself. */
function onStatue(
  seconds: number,
  { x = 0, up, front }: { x?: number; up: number; front: number },
  roll = 0,
): PropPlace {
  const statue = statueAt(seconds);
  const { turn, spin, size } = statue;
  const right = (x * Math.cos(spin) - up * Math.sin(spin)) * size;
  return {
    x: statue.x + right * Math.cos(turn) + front * size * Math.sin(turn),
    y: statue.y + (x * Math.sin(spin) + up * Math.cos(spin)) * size,
    z: statue.z - right * Math.sin(turn) + front * size * Math.cos(turn),
    turn,
    spin,
    roll,
    size,
  };
}

/** Its tongue goes along its lips, from one side to the other: miam. */
function lickAt(seconds: number): PropPlace | null {
  if (seconds < LICK || seconds > INNOCENT - 0.04) {
    return null;
  }
  const side = progress(seconds, LICK + 0.04, INNOCENT - 0.08);
  const out = pulse(seconds, (LICK + INNOCENT) / 2, 0.2);
  return onStatue(seconds, {
    x: mix(-8, 8, side),
    up: JAW_HINGE.up + 14.5 + 1.5 * Math.sin(side * Math.PI),
    front: JAW_HINGE.front - 2 + 5 * Math.min(1, 2 * out),
  });
}

const TONGUE_OUT = OPENED + 0.18;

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
      x: mix(PLACE.x, waist.x, reach),
      y:
        mix(14, waist.y, reach) +
        Math.sin(reach * Math.PI) * (7 + 6 * slack) +
        0.4 * (rank % 2),
      z: mix(PLACE.z, waist.z, reach),
      turn: PLACE.turn,
      size: 1.15 - 0.25 * part,
    };
  };
}

/**
 * In the evening of 3 July 2024 (Saison 8), Abeegillr finds a statue of Amogus: « qui a fait ca? XD ». Everybody
 * suspects the band of ialion, who answers: « qui ? moi ? ». Nobody ever said who had built it, and neither do we:
 * fiche c319. Here the statue swallows him, plays innocent in its turn, then spits him out.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption:
      'La statue d’Amogus\u00a0? «\u00a0qui\u00a0? moi\u00a0?\u00a0», 2024',
    seconds: SECONDS,
    zoom: 1,
    frames: FRAMES,
    props: [
      { model: STATUE, placeAt: statueAt },
      {
        model: STATUE_JAW,
        placeAt: (seconds) =>
          onStatue(seconds, JAW_HINGE, 1.6 * gapeAt(seconds)),
      },
      {
        model: STATUE_HEAD,
        placeAt: (seconds) =>
          onStatue(seconds, HEAD_HINGE, -0.45 * gapeAt(seconds)),
      },
      { model: LICKING_TONGUE, placeAt: lickAt },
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
      { at: 0.03, kind: 'dust', count: 10, from: [9, 2, 0], width: 30 },
      { at: LANDED, kind: 'dust', count: 14, from: [9, 1, 0], width: 34 },
      ...[-24, -10].map((x, rank) => ({
        at: WHO + 0.04 + rank * 0.1,
        kind: QUESTION_MARKS,
        count: 1,
        from: [x, 36 + 3 * rank, 8] as const,
      })),
      { at: 1.28, kind: 'sweat', count: 6, from: [-14, 32, 10], width: 6 },
      { at: IN_MOUTH, kind: 'sweat', count: 6, from: [-14, 24, 8], width: 6 },
      { at: GULP, kind: 'dust', count: 10, from: [9, 2, 0], width: 30 },
      // On its left: on a phone, the plaque is on its right
      ...[-22, -8].map((x, rank) => ({
        at: INNOCENT + 0.04,
        kind: QUESTION_MARKS,
        count: 1,
        from: [x, 40 + 6 * rank, 4] as const,
      })),
      { at: SPAT, kind: 'dust', count: 8, from: [6, 20, 12], width: 12 },
      { at: SPAT + 0.04, kind: 'sweat', count: 8, from: [4, 20, 14], width: 8 },
      { at: BACK, kind: 'dust', count: 8, from: [-12, 1, 6], width: 14 },
      { at: 3.88, kind: 'glint', count: 5, from: [-12, 34, 6], width: 14 },
    ],
    shocks: [LANDED, GULP],
  },
};
