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
  BUBBLE,
  BURP_LETTERS,
  BURP_WAVE,
  GLOOM,
  LETTER_STEP,
  PUFFS,
} from './ialion-burp-props';
import {
  BELLY,
  HEAD_HINGE,
  JAW_HINGE,
  LICKING_TONGUE,
  MESSY_HAIR,
  QUESTION_MARKS,
  STATUE,
  STATUE_HEAD,
  STATUE_JAW,
  SWOLLEN_BELLY,
  TONGUE_LOOP,
  TONGUE_RING,
} from './ialion-props';

const LANDED = 0.28;
const WHO = 0.54;
const OPENED = 0.92;
const CAUGHT = 1.24;
const IN_MOUTH = 1.54;
const GULP = 1.9;
const INNOCENT = 1.98;
/** Its belly swells once, a hiccup, then once more: the burp takes its time. */
const SWELLS = 2.32;
const HICCUP = 2.45;
const BURP = 2.7;
const BURPED = 3.2;
/** Miam: it licks its lips, then stays there a moment, mouth shut, very pleased with itself. */
const LICK = 3.27;
const LICKED = 3.53;
const SPAT = 3.72;
const BACK = 3.98;
const GONE = 4.42;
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
/** A speck in the stone of its leg: even when it burps, one does not see him. */
const EATEN: DrawnPose = { x: 1.8, y: 7, z: -13, size: 0.03, lean: -0.5 };
/** At the bottom of the throat, still a speck: he only grows on his way out. */
const IN_THROAT: DrawnPose = { ...EATEN, x: 6, y: 13, z: -14 };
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
const KICKING: Keyframe[] = Array.from({ length: 4 }, (_, rank) => {
  const isApart = rank % 2 === 0;
  return {
    at: IN_MOUTH + rank * 0.09,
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
  { at: 0.36, pose: STARING },
  { at: 0.46, pose: { ...STARING, bend: 0.2, head: [-0.2, 0.55, -0.1] } },
  { at: WHO, pose: { ...SHRUGGING, y: 2.5 }, ease: 'snap' },
  { at: 0.64, pose: SHRUGGING, ease: 'drop' },
  { at: OPENED - 0.08, pose: { ...SHRUGGING, head: [-0.05, 0, 0.2] } },
  { at: OPENED, pose: { ...FROZEN, y: 1.5 }, ease: 'snap' },
  { at: 1.02, pose: FROZEN },
  { at: CAUGHT - 0.08, pose: { ...FROZEN, head: [-0.2, 1.05, 0] } },
  { at: CAUGHT, pose: GRABBED, ease: 'snap' },
  { at: 1.33, pose: { ...GRABBED, lean: 0.22, x: -12.5 } },
  { at: 1.44, pose: FLYING, ease: 'linear' },
  ...KICKING,
  { at: GULP, pose: EATEN, ease: 'drop' },
  { at: SPAT - 0.03, pose: EATEN },
  { at: SPAT, pose: IN_THROAT, ease: 'linear' },
  { at: SPAT + 0.1, pose: SPITTED, ease: 'linear' },
  {
    at: SPAT + 0.24,
    pose: { ...SPITTED, x: -7, y: 18, size: 1, lean: -0.4 },
    ease: 'linear',
  },
  { at: BACK, pose: { ...CROUCHED, ...HIS }, ease: 'drop' },
  { at: 4.04, pose: { ...DIZZY, y: 1 } },
  { at: 4.1, pose: { ...DIZZY, lean: -0.1, head: [0.1, 0, -0.35] } },
  { at: 4.17, pose: { ...ACCUSING, y: 1.5 }, ease: 'snap' },
  { at: 4.3, pose: ACCUSING },
  { at: SECONDS, pose: { ...ACCUSING, x: -8 } },
];

/** 1 while it burps: it comes at once, and dies away. */
function burpAt(seconds: number): number {
  return (
    progress(seconds, BURP, BURP + 0.06) -
    progress(seconds, BURPED - 0.08, BURPED)
  );
}

/** How wide its belly is open: 0 shut, 1 as wide as it can. */
function gapeAt(seconds: number): number {
  const creep = 0.08 * progress(seconds, 0.72, 0.82);
  const wide = 0.92 * progress(seconds, OPENED - 0.1, OPENED + 0.06, 'snap');
  const onHim = 0.36 * progress(seconds, IN_MOUTH - 0.02, IN_MOUTH + 0.08);
  const munch = 0.1 * Math.sin((seconds - IN_MOUTH) * 31);
  const isMunching = seconds > IN_MOUTH + 0.08 && seconds < GULP - 0.06;
  const shut = 0.64 * progress(seconds, GULP - 0.06, GULP + 0.04, 'drop');
  const hiccup = 0.1 * pulse(seconds, HICCUP + 0.03, 0.06);
  const burp =
    burpAt(seconds) *
    (0.55 +
      0.25 * pulse(seconds, BURP + 0.08, 0.1) +
      0.05 * Math.sin(seconds * 75));
  const lick =
    0.13 *
    (progress(seconds, LICK - 0.06, LICK) -
      progress(seconds, LICKED - 0.04, LICKED + 0.02));
  const spit =
    progress(seconds, SPAT - 0.08, SPAT + 0.04, 'snap') -
    progress(seconds, SPAT + 0.24, SPAT + 0.36, 'drop');
  return (
    creep +
    wide -
    onHim +
    (isMunching ? munch : 0) -
    shut +
    hiccup +
    burp +
    lick +
    spit
  );
}

/** How swollen its belly is: 0 flat, 1 about to burst. */
function swollenAt(seconds: number): number {
  return (
    0.5 * progress(seconds, SWELLS, HICCUP - 0.02, 'snap') +
    0.5 * progress(seconds, HICCUP + 0.08, BURP - 0.06, 'snap') -
    progress(seconds, BURP - 0.02, BURP + 0.1)
  );
}

/** It swells with its mouth, and gets squashed when it lands or swallows. */
function statueAt(seconds: number): Required<Omit<PropPlace, 'shade'>> {
  const wide = progress(seconds, OPENED - 0.1, OPENED + 0.06, 'snap');
  const calm = progress(seconds, GULP, GULP + 0.12);
  const squashed =
    pulse(seconds, LANDED + 0.03, 0.09) +
    pulse(seconds, GULP + 0.06, 0.09) +
    0.8 * pulse(seconds, BURPED + 0.03, 0.1);
  const burp = burpAt(seconds);
  const pleased =
    progress(seconds, LICK, LICKED) - progress(seconds, SPAT - 0.08, SPAT);
  return {
    x: PLACE.x + burp * 0.9 * Math.sin(seconds * 88),
    y:
      4 * arc(seconds, 0.05, LANDED) +
      3 * arc(seconds, GULP, GULP + 0.16) +
      3.5 * arc(seconds, HICCUP, HICCUP + 0.13),
    z: PLACE.z,
    turn: PLACE.turn + 0.45 * lookAround(seconds),
    roll: 0,
    spin:
      0.1 * lookAround(seconds) +
      0.05 * burp * Math.sin(seconds * 61) +
      0.12 * pleased,
    size:
      sizeBetween(seconds, 0, GONE) *
      (0.95 +
        0.06 * wide * (1 - calm) +
        0.04 * swollenAt(seconds) -
        0.07 * squashed),
  };
}

/** « qui ? moi ? »: -1 to the left of the screen, 1 to the right. */
function lookAround(seconds: number): number {
  return (
    -progress(seconds, INNOCENT, INNOCENT + 0.1) +
    2 * progress(seconds, INNOCENT + 0.18, INNOCENT + 0.28) -
    progress(seconds, SWELLS - 0.06, SWELLS + 0.04)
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
  if (seconds < LICK || seconds > LICKED - 0.02) {
    return null;
  }
  const side = progress(seconds, LICK + 0.03, LICKED - 0.05);
  const out = pulse(seconds, (LICK + LICKED) / 2, 0.2);
  return onStatue(seconds, {
    x: mix(-8, 8, side),
    up: JAW_HINGE.up + 14.5 + 1.5 * Math.sin(side * Math.PI),
    front: JAW_HINGE.front - 2 + 5 * Math.min(1, 2 * out),
  });
}

const TONGUE_OUT = OPENED + 0.14;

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

/** Round as a balloon, then flat at once when the air comes out. */
function bellyAt(seconds: number): PropPlace | null {
  const swollen = swollenAt(seconds);
  if (swollen < 0.02) {
    return null;
  }
  const place = onStatue(seconds, {
    up: BELLY.from + BELLY.height / 2,
    front: 0,
  });
  return { ...place, size: place.size! * (0.75 + 0.55 * swollen) };
}

/** From the mouth, before the statue: where all the burp comes from. */
const MOUTH = { x: 5, y: 28, z: 8 };
/** On the left, where he was: on a phone, the plaque is on the right. */
const WORD_MIDDLE = { x: -15.5, y: 36, z: 16 };
const WORD_GONE = BURPED + 0.26;

/** The letters are thrown out in the order one reads them, over each other, shake as long as it burps, then hang there a moment. */
function letterAt(rank: number): PropTrack['placeAt'] {
  const from = BURP + 0.02 + rank * 0.035;
  const place = {
    x: WORD_MIDDLE.x + (rank - (BURP_LETTERS.length - 1) / 2) * LETTER_STEP,
    y: WORD_MIDDLE.y + (rank % 2 === 0 ? 1.4 : -1.4),
  };
  return (seconds) => {
    if (seconds < from || seconds > WORD_GONE) {
      return null;
    }
    const out = progress(seconds, from, from + 0.14, 'snap');
    const shaking = burpAt(seconds);
    return {
      x: mix(MOUTH.x, place.x, out),
      y:
        mix(MOUTH.y, place.y, out) +
        5 * arc(seconds, from, from + 0.14) +
        shaking * 0.9 * Math.sin(seconds * 70 + rank * 2) +
        4 * progress(seconds, BURPED, WORD_GONE),
      z: mix(MOUTH.z, WORD_MIDDLE.z, out),
      spin:
        0.12 * (rank % 2 === 0 ? 1 : -1) +
        0.06 * shaking * Math.sin(seconds * 64 + rank),
      size:
        mix(0.3, 0.8, out) *
        (1 - progress(seconds, WORD_GONE - 0.14, WORD_GONE)),
    };
  };
}

/** Where each puff of the cloud goes: to the left, below the letters. */
const CLOUD = [
  { x: -22, y: 18 },
  { x: -15, y: 20 },
  { x: -18, y: 14.5 },
  { x: -9, y: 17.5 },
  { x: -26, y: 14 },
  { x: -12, y: 13 },
  { x: -4, y: 20 },
] as const;
const CLOUD_GONE = BURPED + 0.2;

/** Blown out of the mouth, it swells on its way, then melts as it rises. */
function puffAt(rank: number): PropTrack['placeAt'] {
  const from = BURP + 0.03 + rank * 0.045;
  const gone = CLOUD_GONE - (CLOUD.length - 1 - rank) * 0.02;
  const { x, y } = CLOUD[rank];
  return (seconds) => {
    if (seconds < from || seconds > gone) {
      return null;
    }
    const out = 1 - (1 - progress(seconds, from, from + 0.3, 'linear')) ** 2;
    return {
      x: mix(MOUTH.x - 2, x, out),
      y: mix(MOUTH.y - 3, y, out) + 3 * progress(seconds, from + 0.2, gone),
      z: MOUTH.z + 5 + (rank % 3),
      spin: 0.12 * Math.sin(rank * 2 + seconds * 6),
      size: mix(0.3, 1, out) * (1 - progress(seconds, gone - 0.2, gone)),
    };
  };
}

const WAVES = 3;

/** Around its mouth, one after the other. */
function waveAt(rank: number): PropTrack['placeAt'] {
  const from = BURP + 0.02 + rank * 0.1;
  return (seconds) => {
    const part = progress(seconds, from, from + 0.24, 'linear');
    return part === 0 || part === 1
      ? null
      : {
          x: MOUTH.x - 4 * part,
          y: MOUTH.y,
          z: MOUTH.z + 4,
          turn: PLACE.turn,
          size: mix(0.4, 2, part),
        };
  };
}

/**
 * In the evening of 3 July 2024 (Saison 8), Abeegillr finds a statue of Amogus: « qui a fait ca? XD ». Everybody
 * suspects the band of ialion, who answers: « qui ? moi ? ». Nobody ever said who had built it, and neither do we:
 * fiche c319. Here the statue swallows him, plays innocent in its turn, burps, then spits him out.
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
      { model: SWOLLEN_BELLY, placeAt: bellyAt },
      ...BURP_LETTERS.map((model, rank) => ({
        model,
        placeAt: letterAt(rank),
      })),
      ...CLOUD.map((_, rank) => ({
        model: PUFFS[rank % PUFFS.length],
        placeAt: puffAt(rank),
      })),
      ...Array.from({ length: WAVES }, (_, rank) => ({
        model: BURP_WAVE,
        placeAt: waveAt(rank),
      })),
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
      { at: 1.04, kind: 'sweat', count: 6, from: [-14, 32, 10], width: 6 },
      { at: IN_MOUTH, kind: 'sweat', count: 6, from: [-14, 24, 8], width: 6 },
      { at: GULP, kind: 'dust', count: 10, from: [9, 2, 0], width: 30 },
      // On its left: on a phone, the plaque is on its right
      ...[-22, -8].map((x, rank) => ({
        at: INNOCENT + 0.04,
        kind: QUESTION_MARKS,
        count: 1,
        from: [x, 40 + 6 * rank, 4] as const,
      })),
      {
        at: 0.7,
        until: OPENED + 0.1,
        kind: GLOOM,
        count: 9,
        from: [9, 2, 2],
        width: 34,
      },
      { at: HICCUP + 0.02, kind: BUBBLE, count: 1, from: [-6, 30, 8] },
      { at: SPAT, kind: 'dust', count: 8, from: [6, 20, 12], width: 12 },
      { at: SPAT + 0.04, kind: 'sweat', count: 8, from: [4, 20, 14], width: 8 },
      { at: BACK, kind: 'dust', count: 8, from: [-12, 1, 6], width: 14 },
      { at: 4.05, kind: 'glint', count: 5, from: [-12, 34, 6], width: 14 },
    ],
    shocks: [LANDED, GULP, BURP],
  },
};
