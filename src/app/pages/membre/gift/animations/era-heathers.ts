import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { ParticleKind } from '../../../../characters/animation/particles';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  spin,
  turned,
} from '../../../../characters/animation/toolbox/gestures';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  BLACK_CAT,
  bottle,
  BREW,
  CAT_TAIL,
  CAULDRON,
  GREEN,
  RED,
  SURFACE,
  SYRUP,
  SYRUP_WAND,
  VIOLET,
} from './era-heathers-props';

const BUBBLES: ParticleKind = {
  shapes: [
    [
      '..3333..',
      '.3....3.',
      '3.44...3',
      '3.4....3',
      '3......3',
      '3.....23',
      '.3...23.',
      '..3333..',
    ],
  ],
  colors: [GREEN, VIOLET],
  size: [3, 5.5],
  life: [0.5, 0.95],
  speed: [16, 30],
  spread: 0.35,
  gravity: -8,
  wander: 2,
};
const SYRUP_DROPS: ParticleKind = {
  shapes: ['drop'],
  colors: [SYRUP, 0xffc65c, 0xe5322f],
  size: [4, 6.5],
  life: [0.45, 0.8],
  speed: [40, 72],
  spread: 1,
  gravity: 170,
};
const SPELL: ParticleKind = {
  shapes: ['spark', 'swirl', 'rune'],
  colors: [VIOLET, 0xffa8f2, 0xffd34d],
  size: [5, 8],
  life: [0.4, 0.8],
  speed: [34, 70],
  spread: 1.1,
  gravity: 20,
  wander: 1,
};
const PUFF: ParticleKind = {
  shapes: ['smoke'],
  colors: [0xd9b8ff, 0xb98cff, 0xf3e6ff],
  size: [7, 11],
  life: [0.4, 0.7],
  speed: [14, 34],
  spread: 1.3,
  gravity: -6,
};

const RAISED = 0.12;
const STIRRING = 0.52;
const STUCK = 1.12;
const FREE = 1.62;
const TURNED = 1.98;
const SPELL_CAST = 2.1;
const ASKING = 2.5;
const CAT_OUT = 2.86;
const CAT_DOWN = 3.2;
const BOWING = 3.35;
const LEAVING = 4.1;
const SECONDS = 4.2;

/** On the left of the screen, on the side of the wand. */
const CAULDRON_AT = { x: -15, z: 5 };
const ERA_X = 5;
const TO_THE_CAULDRON = -0.9;

const RAISING: DrawnPose = {
  x: ERA_X,
  turn: -0.25,
  rightArm: [-2.75, -0.35],
  leftArm: [0.3, 0.85],
  rightLeg: [0, -0.28],
  leftLeg: [0, 0.28],
  head: [-0.35, -0.2, 0],
  bend: -0.12,
};

const STIRRING_POSE: DrawnPose = {
  x: ERA_X,
  turn: TO_THE_CAULDRON,
  rightArm: [-1.3, 0.1],
  leftArm: [-1.2, -0.5],
  rightLeg: [-0.25, -0.15],
  leftLeg: [0.3, 0.15],
  bend: 0.25,
  head: [0.2, 0, 0],
};
const ROUND = 0.3;
const STEP = 0.05;

/** The whole body follows the wand around the cauldron. */
function stirring(seconds: number): Keyframe {
  const angle = ((seconds - STIRRING) / ROUND) * 2 * Math.PI;
  const [side, front] = [Math.sin(angle), Math.cos(angle)];
  return {
    at: seconds,
    pose: {
      ...STIRRING_POSE,
      rightArm: [-1.35 - 0.12 * front, 0.16 * side - 0.08],
      leftArm: [-1.25 - 0.12 * front, 0.16 * side - 0.55],
      turn: TO_THE_CAULDRON - 0.1 * side,
      bend: 0.25 + 0.12 * front,
      lean: 0.06 * side,
      head: [0.05, 0.35 + 0.1 * side, 0.2 * side],
    },
    ease: 'linear',
  };
}

const PULLING: DrawnPose = {
  ...STIRRING_POSE,
  x: ERA_X + 2,
  rightArm: [-1.75, 0.1],
  leftArm: [-1.65, -0.45],
  bend: -0.35,
  rightLeg: [-0.9, -0.1],
  leftLeg: [0.25, 0.15],
  head: [-0.1, 0.35, -0.2],
};

const SPINNING: DrawnPose = {
  x: ERA_X + 2,
  rightArm: [-0.3, -1.6],
  leftArm: [-0.3, 1.6],
  rightLeg: [0.2, -0.2],
  leftLeg: [-0.5, 0.1],
  head: [-0.2, 0, 0],
};
const CASTING: DrawnPose = {
  x: ERA_X,
  turn: -0.95,
  rightArm: [-1.4, -0.05],
  leftArm: [0.7, 0.7],
  rightLeg: [-0.6, -0.15],
  leftLeg: [0.55, 0.15],
  bend: 0.2,
  head: [0, 0, 0],
};
/** « Three potions for one diamond »: the left hand waits for it. */
const PRICE: DrawnPose = {
  x: ERA_X,
  turn: 0.1,
  rightArm: [-1.45, -0.2],
  leftArm: [-1.15, 0.95],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  lean: -0.05,
  head: [-0.05, 0, 0.18],
};
const STARTLED: DrawnPose = {
  x: ERA_X + 3,
  y: 6,
  turn: -0.35,
  rightArm: [-0.4, -2.2],
  leftArm: [-0.4, 2.2],
  rightLeg: [0.2, -0.55],
  leftLeg: [-0.2, 0.55],
  lean: -0.16,
  bend: -0.15,
  head: [0, -0.4, 0],
};
const BOW: DrawnPose = {
  x: ERA_X + 2,
  turn: -0.15,
  rightArm: [-1.75, -0.2],
  leftArm: [-0.55, 1.25],
  rightLeg: [-0.35, -0.12],
  leftLeg: [0.4, 0.15],
  bend: 0.35,
  head: [-0.35, 0, 0.12],
};

/** Upright, plunged into the cauldron, then pointed at it. */
function wandAt(seconds: number): PropPlace {
  const plunged = progress(seconds, 0.3, STIRRING);
  const stuck = progress(seconds, STUCK, STUCK + 0.1);
  const freed = progress(seconds, FREE, FREE + 0.12);
  const pointed = progress(seconds, TURNED - 0.1, SPELL_CAST, 'snap');
  const lowered = progress(seconds, SPELL_CAST + 0.2, ASKING);
  const roll = mix(
    mix(mix(mix(1.1, mix(1.9, 2.4, stuck), plunged), 0.9, freed), 1.5, pointed),
    -0.35,
    lowered,
  );
  return { x: 0, y: 0, z: 0, roll, size: sizeBetween(seconds, 0, LEAVING) };
}

/** It sticks to the wand, comes up with it, falls back; later, something moves in it. */
function cauldronAt(seconds: number): PropPlace {
  const pulled =
    pulse(seconds, STUCK + 0.13, 0.11) * 3 +
    progress(seconds, STUCK + 0.24, STUCK + 0.38, 'snap') *
      (1 - progress(seconds, FREE, FREE + 0.13, 'drop')) *
      9;
  const shaken =
    (seconds > ASKING + 0.1 && seconds < CAT_OUT) ||
    (seconds > STUCK + 0.24 && seconds < FREE)
      ? Math.sin(seconds * 75)
      : 0;
  const bounce =
    arc(seconds, FREE + 0.13, FREE + 0.27) * 2 + arc(seconds, 0.14, 0.28) * 1.5;
  return {
    x: CAULDRON_AT.x + shaken * 0.5,
    y: pulled + bounce,
    z: CAULDRON_AT.z,
    turn: 0.15,
    spin: shaken * 0.05 + pulled * 0.025,
    size: sizeBetween(seconds, 0, LEAVING),
  };
}

const CAT_SIZE = 1.2;
const CAT_FLOOR = SURFACE - 3.4;

function catAt(seconds: number): PropPlace | null {
  if (seconds < CAT_OUT) {
    return null;
  }
  const out = progress(seconds, CAT_OUT, CAT_OUT + 0.12);
  const leap = arc(seconds, CAT_OUT, CAT_DOWN) * 17;
  const settled = arc(seconds, CAT_DOWN, CAT_DOWN + 0.16) * 1.6;
  return {
    x: CAULDRON_AT.x,
    y: mix(2, CAT_FLOOR, out) + leap + settled,
    z: CAULDRON_AT.z + 0.6,
    turn: 0.2 + arc(seconds, CAT_OUT, CAT_DOWN) * 0.5,
    shade: Math.min(1, pulse(seconds, 3.72, 0.11) * 2),
    size:
      CAT_SIZE *
      mix(0.5, 1, out) *
      (1 - progress(seconds, LEAVING - 0.2, LEAVING)),
  };
}

function tailAt(seconds: number): PropPlace | null {
  const cat = catAt(seconds);
  return (
    cat && {
      ...cat,
      x: cat.x + 4 * (cat.size ?? 1),
      y: cat.y + 2,
      z: cat.z - 3,
      spin: -0.35 + Math.sin((seconds - CAT_OUT) * 9) * 0.3,
    }
  );
}

/** Out of the cauldron one after the other, then in a fan over the hair of the witch. */
function brewed(model: PropModel, rank: -1 | 0 | 1): PropTrack {
  const leaves = SPELL_CAST + 0.05 + (rank + 1) * 0.08;
  const lands = leaves + 0.38;
  return {
    model,
    placeAt: (seconds) => {
      const part = progress(seconds, leaves, lands);
      return {
        x: mix(CAULDRON_AT.x, ERA_X + 3 + rank * 13, part),
        y:
          mix(SURFACE, rank === 0 ? 41 : 36, part) +
          arc(seconds, leaves, lands) * 9 +
          Math.sin(seconds * 6 + rank) * 0.7 * part,
        z: mix(CAULDRON_AT.z, 0, part),
        spin: (1 - part) * 2 * Math.PI - rank * 0.22,
        size: sizeBetween(seconds, leaves, LEAVING),
      };
    },
  };
}

/** After the turn that opens the cape. */
const facing = (pose: DrawnPose) => turned(pose, 1);

/**
 * On 28 July 2020, Era_Heathers opens « La mort en bouteille », three potions for one diamond, as its « directrice
 * des lieux et sorcière à la baguette de sirop »: fiche c126 and group entreprise-steam. In November, the shop becomes
 * « La chaumière du chat noir »: place s4-la-mort-en-bouteille.
 */
export const STORY: CharacterStory = {
  aura: { ...BUBBLES, colors: [VIOLET, RED], size: [2.5, 4] },
  animation: {
    caption: '« Sorcière à la baguette de sirop » de Litopia, 2020',
    seconds: SECONDS,
    zoom: 1.02,
    frames: [
      { at: 0, pose: {} },
      { at: RAISED, pose: { ...RAISING, y: 3 }, ease: 'snap' },
      { at: 0.22, pose: RAISING, ease: 'drop' },
      { at: 0.32, pose: { ...RAISING, bend: -0.18 } },
      ...Array.from(
        { length: Math.round((STUCK - STIRRING) / STEP) + 1 },
        (_, rank) => stirring(STIRRING + rank * STEP),
      ),
      { at: STUCK + 0.13, pose: { ...PULLING, x: ERA_X + 1, bend: -0.1 } },
      {
        at: STUCK + 0.22,
        pose: { ...STIRRING_POSE, rightArm: [-1.6, 0], bend: 0.15 },
      },
      { at: STUCK + 0.38, pose: PULLING, ease: 'snap' },
      { at: FREE, pose: { ...PULLING, x: ERA_X + 3, bend: -0.45 } },
      ...spin(
        { from: FREE, to: TURNED },
        { start: TO_THE_CAULDRON, pose: SPINNING },
      ),
      { at: SPELL_CAST, pose: facing(CASTING), ease: 'snap' },
      { at: SPELL_CAST + 0.16, pose: facing(CASTING) },
      { at: ASKING, pose: facing(PRICE), ease: 'snap' },
      { at: CAT_OUT, pose: facing({ ...PRICE, head: [-0.05, 0, 0.24] }) },
      { at: CAT_OUT + 0.12, pose: facing(STARTLED), ease: 'snap' },
      { at: CAT_DOWN, pose: facing({ ...STARTLED, y: 0 }), ease: 'drop' },
      { at: BOWING + 0.15, pose: facing(BOW), ease: 'snap' },
      { at: SECONDS, pose: facing(BOW) },
    ],
    props: [
      { model: SYRUP_WAND, on: 'right-hand', placeAt: wandAt },
      { model: CAULDRON, placeAt: cauldronAt },
      {
        model: BREW,
        placeAt: (seconds) => ({
          ...cauldronAt(seconds),
          shade: 2 * progress(seconds, STIRRING, STUCK, 'linear'),
        }),
      },
      brewed(bottle(RED), -1),
      brewed(bottle(GREEN), 0),
      brewed(bottle(VIOLET), 1),
      { model: BLACK_CAT, placeAt: catAt },
      { model: CAT_TAIL, placeAt: tailAt },
    ],
    bursts: [
      { at: 0.12, kind: SYRUP_DROPS, count: 5, from: [-3, 42, 3], width: 4 },
      {
        at: 0.3,
        until: 1.6,
        kind: BUBBLES,
        count: 26,
        from: [CAULDRON_AT.x, 12, 7],
        width: 10,
      },
      { at: FREE, kind: SYRUP_DROPS, count: 12, from: [-12, 20, 7], width: 5 },
      { at: FREE + 0.13, kind: 'dust', count: 8, from: [-15, 1, 8], width: 14 },
      { at: SPELL_CAST, kind: SPELL, count: 18, from: [-15, 13, 8], width: 8 },
      { at: SPELL_CAST, kind: PUFF, count: 9, from: [-15, 12, 3], width: 10 },
      {
        at: CAT_OUT,
        kind: SYRUP_DROPS,
        count: 14,
        from: [-15, 13, 8],
        width: 8,
      },
      { at: CAT_OUT, kind: PUFF, count: 7, from: [-15, 12, -5], width: 12 },
      {
        at: BOWING,
        until: 3.8,
        kind: 'glint',
        count: 12,
        from: [ERA_X, 30, -4],
        width: 34,
      },
    ],
    shocks: [FREE + 0.13, SPELL_CAST],
  },
};
