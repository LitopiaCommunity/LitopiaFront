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
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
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
  life: [0.45, 0.5],
  speed: [6, 7],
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

// --- When
const POSED = 0.12;
const GLASSES_ON = 0.42;
const BACKSTAGE = 0.78;
const STEP = 0.23;
const STEPS = 4;
const END_OF_CATWALK = BACKSTAGE + STEP * STEPS;
const SPUN = 2.02;
const FOX_COMES = 2.55;
const GLASSES_OFF = 2.82;
/** She holds them until then. */
const GLASSES_THROWN = 2.9;
const GLASSES_CAUGHT = 3.1;
const TOGETHER = 3.16;
const WINK = 3.5;
const OVER = 4;
const SECONDS = 4.3;

// --- Where. The catwalk goes across the screen: straight at the visitor, nobody would see her steps
const CATWALK = { x: -17, z: -8, turn: 1.12, pieces: 7 };
const START = { x: -14, z: -6.5 };
const END = { x: 1, z: 2 };
const FOX = { x: 24, y: 0, z: 5, turn: -0.12 };
const WALKING = 0.72;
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

/** Her legs cross, her shoulders swing, and her head does not move at all: that is what is funny. */
function catwalk(): Keyframe[] {
  return Array.from({ length: STEPS * 2 }, (_, half) => {
    const rank = Math.floor(half / 2);
    const side = rank % 2 === 0 ? 1 : -1;
    const isDown = half % 2 === 1;
    const part = (half + 1) / (STEPS * 2);
    const stride = isDown ? 0.5 : 0.12;
    const sway = isDown ? 0.17 : 0.05;
    return {
      at: BACKSTAGE + ((half + 1) * STEP) / 2,
      pose: {
        x: mix(START.x, END.x, part),
        z: mix(START.z, END.z, part),
        y: isDown ? 0 : 1.6,
        turn: WALKING,
        rightLeg: [-stride * side, side > 0 ? 0.16 : -0.02],
        leftLeg: [stride * side, side < 0 ? -0.16 : 0.02],
        rightArm: [stride * side, -0.5],
        leftArm: [-stride * side, 0.5],
        bend: -0.1,
        lean: sway * side,
        head: [-0.2, -0.35, sway * side],
      },
      ease: isDown ? 'drop' : 'smooth',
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
  bend: 0.12,
  head: [-0.05, 0, 0],
};
const ASIDE = 0.8;
const SEARCHING_LEFT: DrawnPose = {
  ...at(LOOKING_LEFT),
  turn: 2 * Math.PI - ASIDE,
};
const SEARCHING_RIGHT: DrawnPose = {
  ...at(mirrored(LOOKING_LEFT)),
  turn: 2 * Math.PI + ASIDE,
};
const STARTLED: DrawnPose = at({
  rightArm: [-0.4, -1.5],
  leftArm: [-0.4, 1.5],
  rightLeg: [-0.3, -0.35],
  leftLeg: [0.2, 0.35],
  bend: -0.2,
  head: [0.25, 0.75, 0],
});
const TAKING_OFF: DrawnPose = at({
  leftArm: [-2.05, -0.35],
  rightArm: [0.3, -0.5],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [0.15, 0.35, 0],
  bend: 0.05,
});
/** Her hand is in front of her, still up: they leave from there. */
const LETTING_GO: DrawnPose = at({
  leftArm: [-1.7, 0.8],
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

const FRAMES: Keyframe[] = [
  { at: 0, pose: {} },
  { at: POSED, pose: { ...MODEL, y: 1.5 }, ease: 'snap' },
  { at: 0.3, pose: MODEL },
  { at: GLASSES_ON - 0.02, pose: { ...MODEL, head: [-0.4, 0, -0.2] } },
  // The glasses land on her nose: a nod
  {
    at: GLASSES_ON + 0.05,
    pose: { ...MODEL, head: [0.08, 0, -0.1], bend: 0.12 },
    ease: 'snap',
  },
  // One leap to the other end
  {
    at: 0.62,
    pose: {
      x: START.x / 2,
      z: START.z / 2,
      y: 6,
      turn: 0.4,
      rightArm: [0, -1.5],
      leftArm: [0, 1.5],
      rightLeg: [0.2, -0.4],
      leftLeg: [-0.3, 0.3],
      head: [-0.2, 0, 0],
    },
  },
  {
    at: BACKSTAGE,
    pose: {
      ...START,
      turn: WALKING,
      rightArm: [0.5, -0.8],
      leftArm: [0.5, 0.8],
      rightLeg: [0, -0.1],
      leftLeg: [0, 0.1],
      bend: -0.12,
      head: [-0.25, -0.35, 0],
    },
    ease: 'drop',
  },
  ...catwalk(),
  {
    at: (END_OF_CATWALK + SPUN) / 2 - 0.01,
    pose: {
      ...END,
      turn: Math.PI + 0.4,
      y: 2,
      rightArm: [0, -1],
      leftArm: [0, 1],
    },
    ease: 'linear',
  },
  { at: SPUN - 0.07, pose: at(MODEL_AGAIN), ease: 'snap' },
  { at: SPUN + 0.06, pose: at(MODEL_AGAIN) },
  { at: 2.18, pose: SEARCHING_LEFT },
  { at: 2.31, pose: SEARCHING_LEFT },
  { at: 2.43, pose: SEARCHING_RIGHT },
  { at: FOX_COMES + 0.04, pose: SEARCHING_RIGHT },
  { at: FOX_COMES + 0.12, pose: { ...STARTLED, y: 4 } },
  { at: GLASSES_OFF - 0.06, pose: TAKING_OFF, ease: 'drop' },
  { at: GLASSES_OFF, pose: TAKING_OFF },
  { at: GLASSES_THROWN, pose: LETTING_GO, ease: 'drop' },
  { at: GLASSES_THROWN + 0.09, pose: THROWING, ease: 'snap' },
  { at: GLASSES_CAUGHT, pose: THROWING },
  // The same pose at the same moment, twice
  { at: TOGETHER + 0.04, pose: at({ ...MODEL, y: 2 }), ease: 'snap' },
  { at: TOGETHER + 0.14, pose: at(MODEL), ease: 'drop' },
  { at: WINK - 0.06, pose: at(MODEL) },
  { at: WINK + 0.06, pose: at({ ...MODEL_AGAIN, y: 2 }), ease: 'snap' },
  { at: WINK + 0.16, pose: at(MODEL_AGAIN), ease: 'drop' },
  { at: OVER - 0.05, pose: at(MODEL_AGAIN) },
  { at: SECONDS - 0.02, pose: turned({}, 1) },
];

/** It unrolls under her feet, and rolls up at the end. */
function pieceOfCarpet(rank: number): PropTrack {
  const appears = 0.02 + rank * 0.04;
  const leaves = SECONDS - 0.05 - rank * 0.03;
  const far = (rank + 0.5) * CARPET_STEP;
  return {
    model: CARPET_PIECE,
    placeAt: (seconds) => ({
      ...onCatwalk(far),
      y: -0.85,
      size:
        progress(seconds, appears, appears + 0.05) -
        progress(seconds, leaves - 0.06, leaves),
    }),
  };
}

function onCatwalk(far: number) {
  const { x, z, turn } = CATWALK;
  return { x: x + Math.sin(turn) * far, z: z + Math.cos(turn) * far, turn };
}

const ROLL: PropTrack = {
  model: CARPET_ROLL,
  placeAt: (seconds) => {
    const isEnding = seconds > 2;
    const part = isEnding
      ? 1 - progress(seconds, OVER, SECONDS - 0.05, 'linear')
      : progress(seconds, 0.02, 0.32, 'linear');
    return {
      ...onCatwalk(part * CATWALK.pieces * CARPET_STEP),
      y: 1.6,
      roll: part * 14,
      size: isEnding
        ? sizeBetween(seconds, OVER - 0.05, SECONDS - 0.01)
        : 1 - progress(seconds, 0.32, 0.42),
    };
  },
};

const WORN_GLASSES: PropTrack = {
  model: HEART_GLASSES,
  on: 'head',
  placeAt: (seconds) => {
    if (seconds < 0.16 || seconds >= GLASSES_OFF) {
      return { x: 0, y: 0, z: 0, size: 0 };
    }
    const fall = progress(seconds, 0.16, GLASSES_ON, 'drop');
    return {
      x: 0,
      y: -5.8 + (1 - fall) * 24 + pulse(seconds, GLASSES_ON + 0.08, 0.07),
      z: 5.2,
      spin: (1 - fall) * 0.5,
      size: progress(seconds, 0.16, 0.24) * HER_GLASSES,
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
const THROWN_FROM = { x: 12, y: 23, z: 11 };

const THROWN_GLASSES: PropTrack = {
  model: HEART_GLASSES,
  placeAt: (seconds) => {
    const isFlying = seconds >= GLASSES_THROWN && seconds < TOGETHER;
    const part = progress(seconds, GLASSES_THROWN, GLASSES_CAUGHT, 'linear');
    return {
      x: mix(THROWN_FROM.x, FOX.x, part),
      y:
        mix(THROWN_FROM.y, SITTING_FOX_EYES, part) +
        arc(seconds, GLASSES_THROWN, GLASSES_CAUGHT) * 9,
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
    placeAt: (seconds) => {
      const isThere = seconds >= from && seconds < to;
      const leaves = progress(seconds, OVER, SECONDS - 0.08);
      return {
        ...FOX,
        y:
          arc(seconds, from, from + 0.2) * 3.5 -
          pulse(seconds, GLASSES_CAUGHT, 0.06),
        size: isThere
          ? (from === FOX_COMES
              ? progress(seconds, from, from + 0.14, 'snap')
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
    frames: FRAMES,
    props: [
      ...Array.from({ length: CATWALK.pieces }, (_, rank) =>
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
      {
        at: BACKSTAGE + STEP,
        kind: CAMERA_FLASH,
        count: 1,
        from: [20, 22, 0],
      },
      {
        at: BACKSTAGE + 3 * STEP,
        kind: CAMERA_FLASH,
        count: 1,
        from: [-20, 27, 0],
      },
      { at: 2.16, kind: WHERE_IS_HE, count: 1, from: [END.x, 38, 0] },
      {
        at: FOX_COMES,
        kind: PINK_DUST,
        count: 12,
        from: [FOX.x, 4, FOX.z + 4],
        width: 12,
      },
      {
        at: TOGETHER + 0.08,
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
    shocks: [TOGETHER + 0.14],
  },
};
