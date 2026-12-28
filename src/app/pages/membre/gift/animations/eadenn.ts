import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { ParticleKind } from '../../../../characters/animation/particles';
import {
  type DrawnPose,
  mirrored,
  mix,
} from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import { catwalk, CATWALK_TURN, END, START, strutting } from './eadenn-catwalk';
import {
  CARPET_PIECE,
  CARPET_ROLL,
  CARPET_STEP,
  FOX_GLASSES,
  HEART_GLASSES,
  POSING_FOX,
  SITTING_FOX,
  SITTING_FOX_EYES,
  WINKING_FOX,
} from './eadenn-props';

/** The gold stars of her poster. */
const STARS: ParticleKind = {
  shapes: [
    [
      '...4....',
      '...4....',
      '..343...',
      '4444444.',
      '..343...',
      '...4....',
      '...4....',
      '........',
    ],
  ],
  colors: [0xffae35, 0xffd36b],
  size: [4, 8],
  life: [0.6, 1.1],
  speed: [26, 60],
  spread: 1.4,
  gravity: 55,
  wander: 1,
};
/** A photographer in the audience: white, short, and it does not move. */
const CAMERA_FLASH: ParticleKind = {
  shapes: [
    [
      '...4....',
      '.3.4.3..',
      '..444...',
      '4444444.',
      '..444...',
      '.3.4.3..',
      '...4....',
      '........',
    ],
  ],
  colors: [0xffffff],
  size: [13, 15],
  life: [0.16, 0.2],
  speed: [0, 0.1],
  spread: 0,
  gravity: 0,
};
const WHERE_IS_HE: ParticleKind = {
  shapes: [
    [
      '..3443..',
      '.34..43.',
      '.....43.',
      '....43..',
      '...43...',
      '........',
      '...43...',
      '...43...',
    ],
  ],
  colors: [0xff5fc0],
  size: [9, 10],
  life: [0.75, 0.8],
  speed: [5, 6],
  spread: 0,
  gravity: 0,
};
const HEARTS: ParticleKind = {
  shapes: [
    [
      '........',
      '.33.33..',
      '3443443.',
      '3444443.',
      '.34443..',
      '..343...',
      '...3....',
      '........',
    ],
  ],
  colors: [0xff4fb0, 0xff8fc8],
  size: [5, 7],
  life: [0.7, 1],
  speed: [14, 24],
  spread: 0.7,
  gravity: -6,
  wander: 2,
};
const PINK_DUST: ParticleKind = {
  shapes: ['smoke'],
  colors: [0xf5b4d8, 0xffd9ec],
  size: [4, 7],
  life: [0.35, 0.6],
  speed: [16, 32],
  spread: 1.4,
  gravity: 40,
};

// --- When, in the seconds of the drawing: what the visitor sees is in TIMING
const POSED = 0.12;
const LOOKED_UP = 0.3;
const GLASSES_ON = 0.44;
const NODDED = 0.5;
const CROUCHED = 0.57;
const BACKSTAGE = 0.8;
const READY = 0.92;
const END_OF_CATWALK = 1.92;
const WOUND_UP = 2;
const SPUN = 2.3;
const STRUCK = 2.36;
const HAND_UP = 2.47;
const LEFT_SCANNED = 2.53;
const LEFT_SEEN = 2.6;
const TURNED = 2.73;
const RIGHT_SCANNED = 2.79;
const RIGHT_SEEN = 2.86;
const SHRUGGED = 2.96;
const GAVE_UP = 3.02;
/** A little after: the drawing holds just before it. */
const FOX_COMES = 3.03;
const FOX_SITS = 3.16;
const SEEN = 3.24;
const FRIGHT = 3.36;
const CHARMED = 3.5;
const GRABBED = 3.6;
const GLASSES_OFF = 3.66;
const SWUNG_BACK = 3.76;
/** She holds them until then. */
const GLASSES_THROWN = 3.82;
const GLASSES_CAUGHT = 4;
const WEARS_THEM = 4.1;
const TOGETHER = 4.18;
const POSED_TOGETHER = 4.34;
const WINK = 4.42;
const WINKED = 4.58;
const OVER = 4.66;
const SECONDS = 4.96;

/**
 * She takes her time to walk and to look for him; what falls, jumps or flies stays fast. And nothing happens twice:
 * before the fox comes, then before it poses.
 */
const TIMING: StoryTiming = {
  beats: [
    { name: 'poses', until: POSED },
    { name: 'unrolls', until: LOOKED_UP, lasts: 0.36 },
    { name: 'glasses-fall', until: GLASSES_ON, lasts: 0.28 },
    { name: 'glasses-on', until: NODDED, lasts: 0.1, hold: 0.3 },
    { name: 'crouches', until: CROUCHED, lasts: 0.16 },
    { name: 'leaps', until: BACKSTAGE, lasts: 0.36 },
    { name: 'backstage', until: READY, lasts: 0.2, hold: 0.15 },
    { name: 'catwalk', until: END_OF_CATWALK, lasts: 1.95 },
    { name: 'winds-up', until: WOUND_UP, lasts: 0.18 },
    { name: 'spins', until: SPUN, lasts: 0.4 },
    { name: 'end-of-catwalk', until: STRUCK, lasts: 0.1, hold: 0.4 },
    { name: 'looks-left', until: HAND_UP, lasts: 0.24 },
    { name: 'scans-left', until: LEFT_SCANNED, lasts: 0.5 },
    { name: 'peers-left', until: LEFT_SEEN, lasts: 0.28, hold: 0.2 },
    { name: 'looks-right', until: TURNED, lasts: 0.36 },
    { name: 'scans-right', until: RIGHT_SCANNED, lasts: 0.4 },
    { name: 'peers-right', until: RIGHT_SEEN, lasts: 0.28, hold: 0.2 },
    { name: 'nobody', until: SHRUGGED, lasts: 0.26, hold: 0.25 },
    { name: 'gives-up', until: GAVE_UP, lasts: 0.42, hold: 0.45 },
    { name: 'fox-comes', until: FOX_SITS, lasts: 0.16, hold: 0.12 },
    { name: 'sees-it', until: SEEN, lasts: 0.12, hold: 0.25 },
    { name: 'startled', until: FRIGHT, lasts: 0.24 },
    { name: 'charmed', until: CHARMED, lasts: 0.35, hold: 0.3 },
    { name: 'takes-them-off', until: GLASSES_OFF, lasts: 0.3 },
    { name: 'swings-back', until: SWUNG_BACK, lasts: 0.18, hold: 0.1 },
    { name: 'throws', until: GLASSES_THROWN, lasts: 0.1 },
    { name: 'flies', until: GLASSES_CAUGHT, lasts: 0.11 },
    { name: 'wears-them', until: WEARS_THEM, lasts: 0.14, hold: 0.4 },
    { name: 'gathers', until: TOGETHER, lasts: 0.14 },
    { name: 'together', until: POSED_TOGETHER, lasts: 0.2, hold: 0.4 },
    { name: 'wink', until: WINKED, lasts: 0.3, hold: 0.5 },
  ],
};

// --- Where
const CARPET = { x: -18, z: -11.5, turn: CATWALK_TURN, pieces: 7 };
const FOX = { x: 24, y: 0, z: 5, turn: -0.12 };
const HER_GLASSES = 0.9;

/** A hand on the hip, the other one to the sky, the hips aside. */
const MODEL: DrawnPose = {
  leftArm: [-0.35, 2.75],
  rightArm: [0.45, -0.85],
  rightLeg: [-0.12, -0.32],
  leftLeg: [0.1, 0.06],
  lean: 0.13,
  head: [-0.22, 0, -0.2],
};
const MODEL_AGAIN = mirrored(MODEL);

/** Her knees bent, before one leap to the other end. */
const CROUCHING: DrawnPose = {
  rightArm: [0.6, -0.4],
  leftArm: [0.6, 0.4],
  rightLeg: [-0.35, -0.2],
  leftLeg: [0.25, 0.2],
  bend: 0.4,
  turn: -0.3,
  y: -0.6,
  head: [-0.2, -0.2, 0],
};
const LEAPING: DrawnPose = {
  turn: 0.5,
  rightArm: [0, -1.5],
  leftArm: [0, 1.5],
  rightLeg: [0.2, -0.4],
  leftLeg: [-0.3, 0.3],
  head: [-0.2, 0, 0],
};
/** Straight, her chin up: here she goes. */
const BEFORE_WALKING = strutting(0, 0);

const LANDING: DrawnPose = {
  ...BEFORE_WALKING,
  rightArm: [-0.3, -0.9],
  leftArm: [-0.3, 0.9],
  rightLeg: [-0.2, -0.15],
  leftLeg: [0.2, 0.15],
  y: -0.3,
  bend: 0.24,
};

/** Wide open from the first images, and she never stops in the air. */
function leap(): Keyframe[] {
  const poses = [LEAPING, LEAPING, LEAPING, LEAPING, LANDING];
  return poses.map((pose, rank) => {
    const part = (rank + 1) / poses.length;
    return {
      at: mix(CROUCHED, BACKSTAGE, part),
      pose: {
        ...pose,
        x: START.x * part,
        z: START.z * part,
        y: part === 1 ? LANDING.y : 32 * part * (1 - part),
        turn: mix(0.2, CATWALK_TURN, part),
      },
      ease: 'linear',
    };
  });
}

const HERE: DrawnPose = { ...turned({}, 1), ...END };
const at = (pose: DrawnPose): DrawnPose => ({ ...pose, ...HERE });

/**
 * A hand above the eyes: where is he, this top model? She looks aside, and the hand is the one behind her head:
 * it goes past her forehead without hiding her face.
 */
const LOOKING_LEFT: DrawnPose = {
  rightArm: [-2.45, 0.08],
  leftArm: [0.35, 0.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  bend: 0.08,
  head: [-0.05, 0, 0],
};
/** Farther: her neck stretched, on one foot. */
const PEERING_LEFT: DrawnPose = {
  ...LOOKING_LEFT,
  leftArm: [0.75, 0.9],
  leftLeg: [0.35, 0.2],
  bend: 0.3,
  lean: 0.1,
  head: [-0.3, -0.25, -0.12],
};
/** Her hand stays where it is: only her head goes along the audience, from one end to the other. */
const SCANNING: readonly DrawnPose[] = [-0.42, 0.34].map((aside) => ({
  ...LOOKING_LEFT,
  bend: 0.12,
  head: [-0.05, aside, 0],
}));
const ASIDE = 0.8;
const searching = (pose: DrawnPose, side: 1 | -1): DrawnPose => ({
  ...at(side > 0 ? pose : mirrored(pose)),
  turn: 2 * Math.PI - side * ASIDE,
});
/** From one side to the other: a real step, her feet do not slide. */
const TURNING: DrawnPose = at({
  rightArm: [-0.7, -0.35],
  leftArm: [-0.7, 0.35],
  rightLeg: [-0.35, -0.1],
  leftLeg: [0.05, 0.1],
  y: 0.8,
  bend: 0.05,
  head: [0.05, -0.2, 0],
});
/** Both palms up, to the visitor: nobody. */
const SHRUGGING: DrawnPose = at({
  rightArm: [-0.75, -0.75],
  leftArm: [-0.75, 0.75],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.1],
  bend: -0.06,
  head: [0.05, -0.1, 0.3],
});
/** Her arms fall, with a sigh, and she looks away: she does not see what comes. */
const GIVING_UP: DrawnPose = {
  ...SHRUGGING,
  rightArm: [-0.2, -0.12],
  leftArm: [-0.2, 0.12],
  bend: 0.2,
  lean: 0.07,
  head: [0.12, -0.55, 0.12],
};
/** Only her head has understood. */
const SEEING_IT: DrawnPose = {
  ...GIVING_UP,
  bend: 0.1,
  lean: 0,
  head: [0.08, 0.95, 0],
};
const STARTLED: DrawnPose = at({
  rightArm: [-0.4, -1.5],
  leftArm: [-0.4, 1.5],
  rightLeg: [-0.3, -0.35],
  leftLeg: [0.2, 0.35],
  bend: -0.2,
  head: [0.25, 0.75, 0],
});
const STARTLED_LANDED: DrawnPose = {
  ...STARTLED,
  rightArm: [-0.6, -1.15],
  leftArm: [-0.7, 1.05],
  rightLeg: [0.1, -0.3],
  leftLeg: [-0.1, 0.25],
  bend: -0.16,
  lean: 0.14,
};
/** Her hands on her cheeks, bent over it: so cute. */
const MELTING: DrawnPose = at({
  rightArm: [-1.9, 0.5],
  leftArm: [-1.9, -0.5],
  rightLeg: [0.12, -0.12],
  leftLeg: [-0.05, 0.14],
  bend: 0.26,
  lean: -0.06,
  head: [0.05, 0.75, -0.3],
});
const TAKING_OFF: DrawnPose = at({
  leftArm: [-2.05, -0.35],
  rightArm: [0.3, -0.5],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [0.15, 0.35, 0],
  bend: 0.05,
});
const SWINGING_BACK: DrawnPose = at({
  leftArm: [-2.75, 0.15],
  rightArm: [-0.5, -0.8],
  rightLeg: [0.05, -0.28],
  leftLeg: [-0.3, 0.2],
  head: [0.05, 0.6, 0],
  bend: -0.16,
  lean: 0.14,
});
/** Her hand is still up, and at its fastest: they leave from there. */
const LETTING_GO: DrawnPose = at({
  leftArm: [-2.25, 0.5],
  rightArm: [0.5, -0.7],
  rightLeg: [0.1, -0.22],
  leftLeg: [-0.15, 0.2],
  head: [0.1, 0.55, 0],
  bend: 0.1,
  lean: -0.05,
});
const THROWING: DrawnPose = at({
  leftArm: [-0.75, 1.3],
  rightArm: [0.6, -0.8],
  rightLeg: [0.2, -0.25],
  leftLeg: [-0.3, 0.2],
  head: [0.1, 0.7, 0],
  bend: 0.12,
  lean: -0.1,
});
/** Well? She waits for its answer, on the tip of her toes. */
const WAITING: DrawnPose = {
  ...THROWING,
  leftArm: [-0.6, 0.5],
  rightArm: [-0.6, -0.5],
  bend: 0.1,
  head: [-0.15, 0.7, 0.25],
};
const GATHERING: DrawnPose = at({
  rightArm: [0.3, -0.35],
  leftArm: [0.3, 0.35],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
  y: -0.6,
  bend: 0.28,
  head: [0.1, 0.2, 0],
});

const FRAMES: Keyframe[] = [
  { at: 0, pose: {} },
  { at: POSED, pose: { ...MODEL, y: 1.5 }, ease: 'snap' },
  { at: 0.2, pose: MODEL, ease: 'drop' },
  { at: LOOKED_UP, pose: { ...MODEL, head: [-0.5, 0, -0.2] } },
  { at: GLASSES_ON, pose: { ...MODEL, head: [-0.4, 0, -0.2] } },
  // The glasses land on her nose: a nod
  {
    at: NODDED,
    pose: { ...MODEL, head: [0.08, 0, -0.1], bend: 0.12 },
    ease: 'snap',
  },
  // One leap to the other end
  { at: CROUCHED, pose: CROUCHING },
  ...leap(),
  { at: READY, pose: BEFORE_WALKING },
  ...catwalk({ from: READY, to: END_OF_CATWALK }),
  {
    at: WOUND_UP,
    pose: {
      ...END,
      turn: CATWALK_TURN - 0.5,
      y: -0.4,
      rightArm: [-0.3, 0.5],
      leftArm: [0.2, 1.1],
      rightLeg: [-0.1, -0.15],
      leftLeg: [0.1, 0.15],
      bend: 0.16,
      head: [0, 0.2, 0],
    },
  },
  {
    at: (WOUND_UP + SPUN) / 2,
    pose: {
      ...END,
      turn: Math.PI + 0.4,
      y: 2,
      rightArm: [0, -1],
      leftArm: [0, 1],
    },
    ease: 'linear',
  },
  {
    at: SPUN,
    pose: { ...at(MODEL_AGAIN), turn: 2 * Math.PI - 0.1 },
    ease: 'linear',
  },
  { at: STRUCK, pose: at({ ...MODEL_AGAIN, head: [-0.3, 0, 0.26] }) },
  { at: HAND_UP, pose: searching(LOOKING_LEFT, 1) },
  { at: 2.495, pose: searching(SCANNING[0], 1) },
  { at: LEFT_SCANNED, pose: searching(SCANNING[1], 1) },
  { at: LEFT_SEEN, pose: searching(PEERING_LEFT, 1) },
  { at: 2.665, pose: TURNING, ease: 'drop' },
  { at: TURNED, pose: searching(LOOKING_LEFT, -1), ease: 'linear' },
  { at: 2.755, pose: searching(SCANNING[0], -1) },
  { at: RIGHT_SCANNED, pose: searching(SCANNING[1], -1) },
  { at: RIGHT_SEEN, pose: searching(PEERING_LEFT, -1) },
  { at: 2.91, pose: { ...SHRUGGING, bend: 0.12, y: -0.2, head: [0.2, 0, 0] } },
  { at: SHRUGGED, pose: SHRUGGING, ease: 'snap' },
  { at: GAVE_UP, pose: GIVING_UP },
  { at: FOX_SITS, pose: GIVING_UP },
  { at: SEEN, pose: SEEING_IT, ease: 'snap' },
  { at: 3.29, pose: { ...STARTLED, y: 5 }, ease: 'snap' },
  { at: FRIGHT, pose: STARTLED_LANDED, ease: 'drop' },
  { at: CHARMED, pose: MELTING },
  { at: GRABBED, pose: TAKING_OFF },
  { at: GLASSES_OFF, pose: TAKING_OFF },
  { at: SWUNG_BACK, pose: SWINGING_BACK },
  { at: GLASSES_THROWN, pose: LETTING_GO, ease: 'drop' },
  { at: 3.94, pose: THROWING, ease: 'snap' },
  { at: GLASSES_CAUGHT, pose: THROWING },
  { at: WEARS_THEM, pose: WAITING },
  { at: TOGETHER, pose: GATHERING },
  // The same pose at the same moment, twice
  { at: 4.24, pose: at({ ...MODEL, y: 2.5 }), ease: 'snap' },
  { at: POSED_TOGETHER, pose: at(MODEL), ease: 'drop' },
  { at: WINK, pose: { ...GATHERING, bend: 0.14 } },
  { at: 4.48, pose: at({ ...MODEL_AGAIN, y: 2.5 }), ease: 'snap' },
  { at: WINKED, pose: at(MODEL_AGAIN), ease: 'drop' },
  { at: OVER, pose: at(MODEL_AGAIN) },
  { at: SECONDS - 0.02, pose: turned({}, 1) },
];

/** It unrolls under her feet, and rolls up at the end. */
function pieceOfCarpet(rank: number): PropTrack {
  const appears = 0.02 + rank * 0.037;
  const leaves = SECONDS - 0.05 - rank * 0.03;
  const far = (rank + 0.5) * CARPET_STEP;
  return {
    model: CARPET_PIECE,
    placeAt: (seconds) => ({
      ...onCarpet(far),
      y: -0.85,
      size:
        progress(seconds, appears, appears + 0.05) -
        progress(seconds, leaves - 0.06, leaves),
    }),
  };
}

function onCarpet(far: number) {
  const { x, z, turn } = CARPET;
  return { x: x + Math.sin(turn) * far, z: z + Math.cos(turn) * far, turn };
}

const ROLL: PropTrack = {
  model: CARPET_ROLL,
  placeAt: (seconds) => {
    const isEnding = seconds > 2;
    const part = isEnding
      ? 1 - progress(seconds, OVER, SECONDS - 0.05, 'linear')
      : progress(seconds, 0.02, 0.3, 'linear');
    return {
      ...onCarpet(part * CARPET.pieces * CARPET_STEP),
      y: 1.6,
      roll: part * 14,
      size: isEnding
        ? sizeBetween(seconds, OVER - 0.05, SECONDS - 0.01)
        : 1 - progress(seconds, 0.3, 0.38),
    };
  },
};

const WORN_GLASSES: PropTrack = {
  model: HEART_GLASSES,
  on: 'head',
  placeAt: (seconds) => {
    if (seconds < LOOKED_UP - 0.06 || seconds >= GLASSES_OFF) {
      return { x: 0, y: 0, z: 0, size: 0 };
    }
    const fall = progress(seconds, LOOKED_UP - 0.02, GLASSES_ON, 'drop');
    return {
      x: 0,
      y: -5.8 + (1 - fall) * 24 + pulse(seconds, GLASSES_ON + 0.03, 0.03),
      z: 5.2,
      spin: (1 - fall) * 0.5,
      size: progress(seconds, LOOKED_UP - 0.06, LOOKED_UP) * HER_GLASSES,
    };
  },
};

/** Turned back from her raised arm: they still look at the visitor. */
const HELD_GLASSES: PropTrack = {
  model: HEART_GLASSES,
  on: 'left-hand',
  placeAt: (seconds) => ({
    x: 0,
    y: -2,
    z: 1.5,
    roll: 1.9,
    size: seconds >= GLASSES_OFF && seconds < GLASSES_THROWN ? HER_GLASSES : 0,
  }),
};

/** Where her fist lets them go. */
const THROWN_FROM = { x: 13.1, y: 26.9, z: 10 };

const THROWN_GLASSES: PropTrack = {
  model: HEART_GLASSES,
  placeAt: (seconds) => {
    const isFlying = seconds >= GLASSES_THROWN && seconds < TOGETHER;
    const part = progress(seconds, GLASSES_THROWN, GLASSES_CAUGHT, 'linear');
    return {
      x: mix(THROWN_FROM.x, FOX.x, part),
      y:
        mix(THROWN_FROM.y, SITTING_FOX_EYES, part) +
        arc(seconds, GLASSES_THROWN, GLASSES_CAUGHT),
      z: mix(THROWN_FROM.z, FOX.z + 5.2, part),
      spin: -part * 2 * Math.PI,
      turn: FOX.turn * part,
      size: isFlying ? mix(HER_GLASSES, FOX_GLASSES, part) : 0,
    };
  },
};

/** One fox after the other at the same place: each change is a little leap. */
function fox(
  model: PropTrack['model'],
  { from, to }: { from: number; to: number },
): PropTrack {
  return {
    model,
    placeAt: (seconds, onScreen = seconds) => {
      const isThere = seconds >= from && seconds < to;
      const leaves = progress(seconds, OVER, SECONDS - 0.08);
      return {
        ...FOX,
        // It breathes, even when all the rest waits
        spin: 0.03 * Math.sin(onScreen * 3.4),
        y:
          arc(seconds, from, from + 0.14) * 3.5 -
          pulse(seconds, GLASSES_CAUGHT, 0.06),
        size: isThere
          ? (from === FOX_COMES
              ? progress(seconds, from, from + 0.1, 'snap')
              : 1) *
            (1 - leaves)
          : 0,
      };
    },
  };
}

/**
 * On 6 August 2023, Eadenn opens her fashion shop, the « Atelier de Création de Dedenne », which « ouvre ses
 * portes et recrute un top model ! »: fiche c304. Its poster shows a fox that winks behind heart-shaped
 * sunglasses: here, the fox gets the job.
 */
export const STORY: CharacterStory = {
  aura: { ...STARS, size: [3, 5], speed: [7, 13], spread: 0.3, gravity: -3 },
  animation: {
    caption: 'L’Atelier de Dedenne recrute un top model, 2023',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: FRAMES,
    props: [
      ...Array.from({ length: CARPET.pieces }, (_, rank) =>
        pieceOfCarpet(rank),
      ),
      ROLL,
      WORN_GLASSES,
      HELD_GLASSES,
      THROWN_GLASSES,
      fox(SITTING_FOX, { from: FOX_COMES, to: TOGETHER }),
      fox(POSING_FOX, { from: TOGETHER, to: WINK }),
      fox(WINKING_FOX, { from: WINK, to: SECONDS }),
    ],
    bursts: [
      { at: GLASSES_ON, kind: STARS, count: 4, from: [0, 31, -5], width: 12 },
      // At the second step, then at the fourth one
      { at: 1.17, kind: CAMERA_FLASH, count: 1, from: [20, 22, 0] },
      { at: 1.67, kind: CAMERA_FLASH, count: 1, from: [-20, 27, 0] },
      { at: STRUCK, kind: CAMERA_FLASH, count: 1, from: [20, 30, 0] },
      { at: HAND_UP, kind: WHERE_IS_HE, count: 1, from: [END.x, 38, 0] },
      { at: TURNED, kind: WHERE_IS_HE, count: 1, from: [END.x, 38, 0] },
      {
        at: FOX_COMES,
        kind: PINK_DUST,
        count: 12,
        from: [FOX.x, 4, FOX.z + 4],
        width: 12,
      },
      { at: 3.45, kind: HEARTS, count: 3, from: [6, 32, 4], width: 6 },
      {
        at: 4.24,
        kind: CAMERA_FLASH,
        count: 1,
        from: [14, 39, -8],
      },
      { at: TOGETHER, kind: STARS, count: 18, from: [12, 20, -9], width: 34 },
      { at: WINK, kind: STARS, count: 14, from: [12, 22, -9], width: 34 },
      {
        at: WINK + 0.05,
        kind: HEARTS,
        count: 5,
        from: [FOX.x, 27, FOX.z],
        width: 6,
      },
    ],
    shocks: [POSED_TOGETHER],
  },
};
