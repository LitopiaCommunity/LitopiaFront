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
import type { StoryTiming } from '../../../../characters/animation/story-clock';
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
/** Its mouth is ajar, one sees its teeth: he does not. */
const AJAR = 0.76;
const OPENED = 0.92;
const OPEN_WIDE = 1.02;
/** He has seen it, a blink before he understands. */
const SEEN = 1.09;
/** He jumps back; the tongue has peeked out, and waits. */
const FRIGHT = 1.16;
const CAUGHT = 1.24;
/** He pulls, it drags him back, he pulls again. */
const DRAGGED = 1.29;
const PULLED = 1.34;
const IN_MOUTH = 1.54;
/** Three good bites. */
const CHOMPS = 3;
const CHEWED = 1.81;
const GULP = 1.9;
const INNOCENT = 1.98;
const LEFT_SEEN = 2.08;
const RIGHT_SEEN = 2.26;
/** Its belly swells once, a hiccup, then once more: the burp takes its time. */
const SWELLS = 2.32;
const HICCUP = 2.45;
/** Full to the brim: from there, it only shakes, more and more. */
const FULL = 2.64;
const BURP = 2.7;
/** Its second breath: « BUUR-RP ». */
const BURP_AGAIN = 3.04;
const BURPED = 3.2;
/** All is quiet again, but the word is still there. */
const SHUT = 3.24;
/** Miam: it licks its lips, then stays there a moment, mouth shut, very pleased with itself. */
const LICK = 3.3;
const LICKED = 3.54;
/** It draws back, before it spits. */
const WOUND_UP = 3.63;
const SPAT = 3.72;
const SPAT_OUT = SPAT + 0.08;
const BACK = 3.94;
/** He has slid back from where he fell. */
const SETTLED = 3.98;
/** Only then, its mouth claps shut. */
const CLAPS = 4;
const DIZZIED = 4.07;
const ACCUSED = 4.19;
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
/** Do not move… only the head goes to see. */
const PEEKING: DrawnPose = { ...FROZEN, head: [-0.2, 1.05, 0] };
/** That is a mouth! */
const FRIGHTENED: DrawnPose = {
  ...HIS,
  bend: -0.18,
  rightArm: [-0.35, -1.15],
  leftArm: [-0.35, 1.15],
  rightLeg: [-0.15, -0.3],
  leftLeg: [0.3, 0.3],
  head: [-0.25, 0.95, 0.1],
};
/** All his weight on the other side. */
const GRABBED: DrawnPose = {
  ...HIS,
  x: -9.5,
  lean: 0.28,
  rightArm: [-0.4, -2.2],
  leftArm: [-0.4, 2.2],
  rightLeg: [-0.4, -0.3],
  leftLeg: [0.4, 0.3],
  head: [-0.3, 0, 0],
};
/** His feet slide, his legs run on the spot. */
const DRAGGED_BACK: DrawnPose = {
  ...GRABBED,
  x: -7,
  lean: 0.04,
  rightLeg: GRABBED.leftLeg,
  leftLeg: GRABBED.rightLeg,
  head: [-0.1, 0, -0.2],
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

/** Its bites: 1 the mouth opens a little, -1 it closes on him. */
function biteAt(seconds: number): number {
  const chewed = progress(seconds, IN_MOUTH + 0.08, CHEWED, 'linear');
  return Math.sin(chewed * CHOMPS * 2 * Math.PI);
}

const KICKS = 3;
const KICKING_STEPS = 18;
/** His legs beat the air, faster than the eye would like, and each bite shakes him. */
const KICKING: Keyframe[] = Array.from(
  { length: KICKING_STEPS + 1 },
  (_, rank) => {
    const part = rank / KICKING_STEPS;
    const at = mix(IN_MOUTH, CHEWED, part);
    const apart = 0.5 + 0.5 * Math.cos(part * KICKS * 2 * Math.PI);
    const bite = biteAt(at);
    return {
      at,
      ease: rank === 0 ? 'snap' : 'linear',
      pose: {
        ...SWALLOWED,
        x: SWALLOWED.x! + 1.8 * part,
        y: SWALLOWED.y! - 0.55 * bite,
        lean: SWALLOWED.lean! + 0.1 * bite,
        rightLeg: [mix(-0.4, 0.4, apart), mix(0.1, -0.75, apart)],
        leftLeg: [mix(0.4, -0.4, apart), mix(-0.15, 0.5, apart)],
      },
    };
  },
);

/** He falls a little too far, then slides back to his place. */
const FALLEN_X = HIS.x - 2;
const FLIGHT_STEPS = 6;
/** Shot out flat, the air slows him down while he falls faster and faster: nothing stops him before the ground. */
const FLIGHT: Keyframe[] = Array.from({ length: FLIGHT_STEPS }, (_, rank) => {
  const part = (rank + 1) / (FLIGHT_STEPS + 1);
  const thrown = 1 - (1 - part) ** 3.5;
  return {
    at: mix(SPAT_OUT, BACK, part),
    pose: {
      ...SPITTED,
      x: mix(SPITTED.x!, FALLEN_X, thrown),
      y: SPITTED.y! * (1 - part ** 1.8),
      z: mix(SPITTED.z!, HIS.z, thrown),
      size: mix(SPITTED.size!, 1, Math.min(1, 1.5 * part)),
      lean: SPITTED.lean! * (1 - part),
    },
    ease: 'linear',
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
  { at: AJAR, pose: { ...SHRUGGING, head: [-0.05, 0, 0.2] } },
  { at: OPENED - 0.06, pose: { ...SHRUGGING, head: [-0.05, 0, 0.2] } },
  { at: OPENED, pose: { ...FROZEN, y: 2.5 }, ease: 'snap' },
  { at: 1, pose: FROZEN, ease: 'drop' },
  { at: OPEN_WIDE, pose: FROZEN },
  { at: SEEN, pose: PEEKING, ease: 'snap' },
  { at: 1.12, pose: { ...FRIGHTENED, y: 3 }, ease: 'snap' },
  { at: FRIGHT, pose: FRIGHTENED, ease: 'drop' },
  { at: CAUGHT - 0.02, pose: FRIGHTENED },
  { at: CAUGHT + 0.02, pose: GRABBED, ease: 'snap' },
  { at: DRAGGED, pose: DRAGGED_BACK },
  { at: DRAGGED + 0.025, pose: GRABBED },
  { at: PULLED, pose: { ...DRAGGED_BACK, lean: 0.14, x: -8.5 } },
  { at: 1.44, pose: FLYING, ease: 'drop' },
  ...KICKING,
  { at: GULP, pose: EATEN, ease: 'drop' },
  { at: SPAT - 0.03, pose: EATEN },
  { at: SPAT, pose: IN_THROAT, ease: 'linear' },
  { at: SPAT_OUT, pose: SPITTED, ease: 'linear' },
  ...FLIGHT,
  { at: BACK, pose: { ...CROUCHED, ...HIS, x: FALLEN_X }, ease: 'linear' },
  { at: SETTLED, pose: { ...CROUCHED, ...HIS, bend: 0.35 } },
  { at: 4.01, pose: { ...DIZZY, y: 1 } },
  { at: 4.04, pose: { ...DIZZY, lean: -0.1, head: [0.1, 0, -0.35] } },
  { at: DIZZIED, pose: { ...DIZZY, bend: 0.2, head: [0.25, 0, 0.2] } },
  { at: 4.13, pose: { ...ACCUSING, y: 2.5 }, ease: 'snap' },
  { at: ACCUSED, pose: ACCUSING, ease: 'drop' },
  { at: SECONDS, pose: { ...ACCUSING, x: -8 } },
];

/** 1 while it burps: it comes at once, and dies away. */
function burpAt(seconds: number): number {
  return (
    progress(seconds, BURP, BURP + 0.06) -
    progress(seconds, BURPED - 0.08, BURPED)
  );
}

/** 1 when the burp starts again. */
function againAt(seconds: number): number {
  return pulse(seconds, BURP_AGAIN, 0.05);
}

/** How wide its belly is open: 0 shut, 1 as wide as it can. */
function gapeAt(seconds: number, onScreen = seconds): number {
  const creep = 0.22 * progress(seconds, 0.64, AJAR);
  const wide = 0.78 * progress(seconds, OPENED - 0.1, OPENED + 0.06, 'snap');
  const onHim = 0.36 * progress(seconds, IN_MOUTH - 0.02, IN_MOUTH + 0.08);
  const munch = 0.13 * biteAt(seconds);
  // Wide open, it is hungry: it never quite stays still
  const panting =
    0.03 *
    (progress(seconds, OPENED + 0.06, OPEN_WIDE) -
      progress(seconds, CAUGHT, PULLED)) *
    Math.sin(onScreen * 10);
  const gasp = 0.16 * pulse(seconds, GULP - 0.07, 0.05);
  const shut = 0.64 * progress(seconds, GULP - 0.06, GULP + 0.04, 'drop');
  const hiccup = 0.1 * pulse(seconds, HICCUP + 0.03, 0.06);
  const burp =
    burpAt(seconds) *
    (0.55 +
      0.38 * pulse(seconds, BURP + 0.08, 0.1) -
      // It is nearly out of breath, then finds some more
      0.2 * pulse(seconds, BURP_AGAIN - 0.07, 0.05) +
      0.3 * againAt(seconds) +
      0.05 * Math.sin(onScreen * 75));
  const lick =
    0.13 *
    (progress(seconds, LICK - 0.06, LICK) -
      progress(seconds, LICKED - 0.04, LICKED + 0.02));
  const spit =
    progress(seconds, SPAT - 0.08, SPAT + 0.04, 'snap') -
    progress(seconds, CLAPS, CLAPS + 0.015, 'drop');
  return (
    creep +
    wide -
    onHim +
    panting +
    munch +
    gasp -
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
    0.5 * progress(seconds, HICCUP + 0.08, FULL, 'snap') -
    progress(seconds, BURP - 0.03, BURP + 0.03)
  );
}

/** It swells with its mouth, and gets squashed when it lands or swallows. */
function statueAt(
  seconds: number,
  onScreen = seconds,
): Required<Omit<PropPlace, 'shade'>> {
  const wide = progress(seconds, OPENED - 0.1, OPENED + 0.06, 'snap');
  const calm = progress(seconds, GULP, GULP + 0.12);
  const squashed =
    pulse(seconds, LANDED + 0.03, 0.09) +
    pulse(seconds, GULP + 0.06, 0.09) +
    0.8 * pulse(seconds, BURPED - 0.02, 0.05) +
    0.5 * pulse(seconds, CLAPS + 0.02, 0.02) +
    // Each time, it draws itself in before it bursts open
    pulse(seconds, OPENED - 0.12, 0.05) +
    0.7 *
      (progress(seconds, BURP - 0.1, BURP - 0.05) -
        progress(seconds, BURP - 0.02, BURP + 0.04)) +
    1.2 * windUpAt(seconds);
  // It can hardly hold it in, and less and less
  const straining =
    0.25 * progress(seconds, BURP - 0.12, FULL) +
    0.75 * progress(seconds, FULL, BURP - 0.04, 'linear') -
    progress(seconds, BURP - 0.02, BURP);
  const burp = burpAt(seconds);
  const pleased =
    progress(seconds, LICK, LICKED) - progress(seconds, SPAT - 0.08, SPAT);
  // It throws its whole weight behind him, then stands up again
  const spitting =
    progress(seconds, SPAT - 0.04, SPAT_OUT) -
    progress(seconds, SPAT_OUT + 0.04, CLAPS);
  return {
    x:
      PLACE.x +
      burp * 0.9 * Math.sin(onScreen * 88) +
      straining * 1.1 * Math.sin(onScreen * 70),
    y:
      4 * arc(seconds, 0.05, LANDED) +
      3 * arc(seconds, GULP, GULP + 0.16) +
      4.5 * arc(seconds, HICCUP, HICCUP + 0.13),
    z: PLACE.z,
    turn: PLACE.turn + 0.45 * lookAround(seconds),
    roll: 0,
    spin:
      0.1 * lookAround(seconds) +
      0.05 * burp * Math.sin(onScreen * 61) +
      0.12 * pleased -
      0.2 * windUpAt(seconds) +
      0.12 * spitting,
    size:
      sizeBetween(seconds, 0, GONE) *
      (0.95 +
        0.06 * wide * (1 - calm) +
        0.04 * swollenAt(seconds) +
        0.05 * againAt(seconds) -
        0.07 * squashed),
  };
}

/** Something comes back up: it shrinks and leans the other way, then lets go. */
function windUpAt(seconds: number): number {
  return (
    progress(seconds, WOUND_UP - 0.07, WOUND_UP) -
    progress(seconds, SPAT - 0.08, SPAT - 0.02)
  );
}

/** « qui ? moi ? »: -1 to the left of the screen, 1 to the right. */
function lookAround(seconds: number): number {
  return (
    -progress(seconds, INNOCENT, LEFT_SEEN, 'snap') +
    2 * progress(seconds, INNOCENT + 0.18, RIGHT_SEEN, 'snap') -
    progress(seconds, SWELLS - 0.06, SWELLS + 0.04)
  );
}

/** What turns with the statue: from its feet, before it turns itself. */
function onStatue(
  seconds: number,
  { x = 0, up, front }: { x?: number; up: number; front: number },
  { roll = 0, onScreen = seconds }: { roll?: number; onScreen?: number } = {},
): PropPlace {
  const statue = statueAt(seconds, onScreen);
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

const TONGUE_OUT = OPEN_WIDE + 0.04;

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
  return (seconds, onScreen = seconds) => {
    if (seconds < TONGUE_OUT || seconds > IN_MOUTH + 0.04) {
      return null;
    }
    const lash = progress(seconds, FRIGHT, CAUGHT, 'drop');
    const peek = 0.45 * progress(seconds, TONGUE_OUT, FRIGHT - 0.02);
    const reach = mix(peek, 1, lash) * part;
    const wriggle = part * (1 - lash) * Math.sin(onScreen * 14 - 3 * part);
    const waist = waistAt(seconds);
    // Tight each time he pulls
    const slack =
      1 -
      progress(seconds, CAUGHT, CAUGHT + 0.02) +
      0.8 * pulse(seconds, DRAGGED, 0.025);
    return {
      x: mix(PLACE.x, waist.x, reach),
      y:
        mix(14, waist.y, reach) +
        Math.sin(reach * Math.PI) * (3 + 10 * slack) +
        1.5 * wriggle +
        0.4 * (rank % 2),
      z: mix(PLACE.z, waist.z, reach),
      turn: PLACE.turn,
      size: 1.15 - 0.25 * part,
    };
  };
}

/** Round as a balloon, then flat at once when the air comes out. */
function bellyAt(seconds: number, onScreen?: number): PropPlace | null {
  const swollen = swollenAt(seconds);
  if (swollen < 0.02) {
    return null;
  }
  const place = onStatue(
    seconds,
    { up: BELLY.from + BELLY.height / 2, front: 0 },
    { onScreen },
  );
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
  return (seconds, onScreen = seconds) => {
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
        shaking * 0.9 * Math.sin(onScreen * 70 + rank * 2) +
        4 * progress(seconds, SHUT, WORD_GONE),
      z: mix(MOUTH.z, WORD_MIDDLE.z, out),
      spin:
        0.12 * (rank % 2 === 0 ? 1 : -1) +
        0.06 * shaking * Math.sin(onScreen * 64 + rank),
      size:
        (mix(0.3, 0.8, out) + 0.08 * againAt(seconds)) *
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
  return (seconds, onScreen = seconds) => {
    if (seconds < from || seconds > gone) {
      return null;
    }
    const out = 1 - (1 - progress(seconds, from, from + 0.3, 'linear')) ** 2;
    return {
      x: mix(MOUTH.x - 2, x, out),
      y:
        mix(MOUTH.y - 3, y, out) +
        3 * progress(seconds, from + 0.2, gone) +
        0.7 * Math.sin(rank * 2 + onScreen * 5),
      z: MOUTH.z + 5 + (rank % 3),
      spin: 0.12 * Math.sin(rank * 2 + onScreen * 6),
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

const TIMING: StoryTiming = {
  beats: [
    { name: 'thud', until: LANDED },
    { name: 'what-is-it', until: 0.46, lasts: 0.3, hold: 0.12 },
    { name: 'who-me', until: 0.64, lasts: 0.22, hold: 0.32 },
    { name: 'ajar', until: AJAR, lasts: 0.28 },
    { name: 'gapes', until: OPEN_WIDE, lasts: 0.22, hold: 0.25 },
    { name: 'sees-it', until: SEEN, lasts: 0.14, hold: 0.1 },
    { name: 'takes-fright', until: FRIGHT, lasts: 0.16, hold: 0.25 },
    { name: 'lash', until: CAUGHT, lasts: 0.1 },
    { name: 'pulls-away', until: PULLED, lasts: 0.22 },
    { name: 'yanked-in', until: IN_MOUTH, lasts: 0.14 },
    { name: 'chewed', until: CHEWED, lasts: 0.55 },
    { name: 'gulp', until: INNOCENT, lasts: 0.2, hold: 0.3 },
    { name: 'looks-left', until: LEFT_SEEN, lasts: 0.12, hold: 0.25 },
    { name: 'looks-right', until: RIGHT_SEEN, lasts: 0.18, hold: 0.14 },
    { name: 'swells', until: HICCUP - 0.02, lasts: 0.24 },
    { name: 'hiccup', until: 2.58, lasts: 0.17 },
    { name: 'swells-more', until: FULL, lasts: 0.12 },
    { name: 'about-to-burst', until: BURP - 0.04, lasts: 0.3, hold: 0.1 },
    { name: 'burp', until: 2.97, lasts: 0.24 },
    { name: 'roars', until: BURPED - 0.08, lasts: 0.36 },
    { name: 'shuts', until: SHUT, lasts: 0.14, hold: 0.25 },
    { name: 'licks', until: LICKED + 0.02, lasts: 0.45 },
    { name: 'draws-back', until: SPAT - 0.08, lasts: 0.14, hold: 0.14 },
    { name: 'spat-out', until: BACK, lasts: 0.24 },
    { name: 'slides', until: SETTLED, lasts: 0.12 },
    { name: 'dizzy', until: DIZZIED, lasts: 0.38 },
    { name: 'it-was-you', until: ACCUSED, lasts: 0.18, hold: 0.55 },
    { name: 'leaves', until: SECONDS, lasts: 0.3 },
  ],
};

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
    timing: TIMING,
    frames: FRAMES,
    props: [
      { model: STATUE, placeAt: statueAt },
      {
        model: STATUE_JAW,
        placeAt: (seconds, onScreen) =>
          onStatue(seconds, JAW_HINGE, {
            roll: 1.6 * gapeAt(seconds, onScreen),
            onScreen,
          }),
      },
      {
        model: STATUE_HEAD,
        placeAt: (seconds, onScreen) =>
          onStatue(seconds, HEAD_HINGE, {
            roll: -0.45 * gapeAt(seconds, onScreen),
            onScreen,
          }),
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
        at: WHO + 0.03 + rank * 0.05,
        kind: QUESTION_MARKS,
        count: 1,
        from: [x, 36 + 3 * rank, 8] as const,
      })),
      { at: 1.01, kind: 'sweat', count: 6, from: [-14, 32, 10], width: 6 },
      { at: 1.12, kind: 'sweat', count: 6, from: [-13, 32, 10], width: 8 },
      { at: IN_MOUTH, kind: 'sweat', count: 6, from: [-14, 24, 8], width: 6 },
      { at: GULP, kind: 'dust', count: 10, from: [9, 2, 0], width: 30 },
      // On its left: on a phone, the plaque is on its right
      ...[-22, -14].map((x, rank) => ({
        at: INNOCENT + 0.04 + rank * 0.18,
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
      { at: BACK, kind: 'dust', count: 8, from: [FALLEN_X, 1, 6], width: 14 },
      {
        at: BACK + 0.02,
        kind: 'glint',
        count: 5,
        from: [-12, 34, 6],
        width: 14,
      },
    ],
    shocks: [LANDED, GULP, BURP],
  },
};
