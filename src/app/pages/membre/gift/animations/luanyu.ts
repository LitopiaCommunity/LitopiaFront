import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  type Burst,
  PARTICLE_KINDS,
  type ParticleKind,
} from '../../../../characters/animation/particles';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
} from '../../../../characters/animation/story';
import { LIFTING } from '../../../../characters/animation/toolbox/poses';
import { arc } from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import {
  BACK_COVER,
  FRONT_COVER,
  HINGE,
  PAGES,
  ROOF,
  SHOP,
  SHOP_HEIGHT,
  STOREY,
  STOREY_HEIGHT,
  STREET_SIGN,
} from './luanyu-props';

const LIFTED = 0.13;
const SLAMMED = 0.44;
const OPENED = 0.7;
const SHOP_OUT = 0.74;
/** Faster and faster. */
const STOREYS_OUT = [1.06, 1.3, 1.5, 1.67, 1.82];
const ROOF_OUT = 1.98;
const ROOF_ON = 2.3;
const VOILA = 2.68;
const SIGN_OUT = 2.86;
const LEANS = 3.12;
const FOLDS = 3.44;
const SHUT = 3.86;
const SECONDS = 4.3;

/** The middle of the open book, and where its front looks: at the visitor, and a little at him. */
const BOOK: Point = [17, 0, -3];
const BOOK_TURN = -0.5;

/** Springs from 0 to 1, goes too far, and settles. */
function boing(seconds: number, at: number): number {
  const since = seconds - at;
  return since <= 0 ? 0 : 1 - Math.exp(-13 * since) * Math.cos(21 * since);
}

/** 1 until the building folds away: the top goes first. */
function unfolded(seconds: number, rank: number): number {
  const from = FOLDS + (STOREYS_OUT.length - rank) * 0.036;
  return 1 - progress(seconds, from, from + 0.12, 'drop');
}

function storeyOut(seconds: number, rank: number): number {
  return boing(seconds, STOREYS_OUT[rank]) * unfolded(seconds, rank);
}

/** The roof falls on it, and the whole building feels it. */
function squash(seconds: number): number {
  const since = Math.max(0, seconds - ROOF_ON);
  return 1 - 0.2 * Math.exp(-9 * since) * Math.sin(20 * since);
}

/** It gives way a little under his elbow. */
function tiltOf(seconds: number): number {
  const since = Math.max(0, seconds - LEANS);
  return -0.16 * Math.exp(-7 * since) * Math.sin(14 * since);
}

/** From the building, that stands on the book, to the stage. */
function onBuilding([x, y, z]: Point, seconds: number): PropPlace {
  const tilt = tiltOf(seconds);
  const right = x * Math.cos(tilt) - y * Math.sin(tilt);
  return {
    x: BOOK[0] + right * Math.cos(BOOK_TURN) + z * Math.sin(BOOK_TURN),
    y: HINGE + x * Math.sin(tilt) + y * Math.cos(tilt),
    z: BOOK[2] - right * Math.sin(BOOK_TURN) + z * Math.cos(BOOK_TURN),
    turn: BOOK_TURN,
    spin: tilt,
  };
}

function shopSize(seconds: number): number {
  return (
    boing(seconds, SHOP_OUT) *
    (1 - progress(seconds, SHUT - 0.18, SHUT - 0.04, 'drop'))
  );
}

/** The floor of each storey: until it comes out, it waits inside the one below. */
function floorOf(seconds: number, rank: number): number {
  let floor = mix(0.6, SHOP_HEIGHT, storeyOut(seconds, 0));
  for (let below = 1; below <= rank; below++) {
    floor += mix(0.3, STOREY_HEIGHT, storeyOut(seconds, below));
  }
  return floor * squash(seconds);
}

function storeyAt(seconds: number, rank: number): PropPlace {
  const shop = shopSize(seconds);
  return {
    ...onBuilding([0, floorOf(seconds, rank) * shop, 0], seconds),
    size: shop * mix(0.84, 1, storeyOut(seconds, rank)),
    // The lights go on from the bottom to the top
    shade: progress(
      seconds,
      ROOF_ON + 0.04 + rank * 0.07,
      ROOF_ON + 0.1 + rank * 0.07,
    ),
  };
}

/** Always on the top floor, never through it: it grows there, and is gone before the floor goes down. */
function roofAt(seconds: number): PropPlace {
  const shop = shopSize(seconds);
  const last = STOREYS_OUT.length - 1;
  const top =
    floorOf(seconds, last) +
    STOREY_HEIGHT * storeyOut(seconds, last) * squash(seconds);
  return {
    ...onBuilding(
      [0, (top + arc(seconds, ROOF_OUT, ROOF_ON) * 8) * shop, 0],
      seconds,
    ),
    size:
      shop *
      (progress(seconds, ROOF_OUT, ROOF_OUT + 0.1) -
        progress(seconds, FOLDS - 0.06, FOLDS + 0.03, 'drop')),
    shade: progress(seconds, ROOF_ON + 0.36, ROOF_ON + 0.42),
  };
}

function signAt(seconds: number): PropPlace {
  const since = Math.max(0, seconds - SIGN_OUT);
  const place = onBuilding([7.6, SHOP_HEIGHT + 7, 6.6], seconds);
  return {
    ...place,
    spin: 0.7 * Math.exp(-5 * since) * Math.sin(26 * since),
    size: boing(seconds, SIGN_OUT) * unfolded(seconds, STOREYS_OUT.length),
  };
}

/** Above his head, its cover towards the visitor, then down on the ground. */
function bookAt(seconds: number): PropPlace {
  const down = progress(seconds, 0.24, SLAMMED, 'drop');
  const up = progress(seconds, 0, LIFTED, 'snap');
  return {
    x: mix(5, BOOK[0], down),
    y: mix(mix(28, 42.5, up), HINGE, down) + arc(seconds, 0.24, SLAMMED) * 5,
    z: mix(2, BOOK[2], down),
    roll: ((1 - down) * Math.PI) / 2,
    turn: mix(-0.15, BOOK_TURN, down),
    size:
      progress(seconds, 0, 0.1, 'snap') -
      progress(seconds, SHUT + 0.12, SHUT + 0.32),
  };
}

/** Half a turn around the hinge: it rests on the other cover when the book is shut. */
function coverSpin(seconds: number): number {
  const open =
    progress(seconds, SLAMMED + 0.08, OPENED) -
    progress(seconds, SHUT - 0.14, SHUT, 'drop');
  return Math.PI * (1 - open);
}

const BRANDISHED: DrawnPose = {
  ...LIFTING,
  x: -1.5,
  turn: -0.15,
  bend: -0.12,
  head: [-0.25, 0, 0],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
};
const SLAMMING: DrawnPose = {
  x: -6,
  turn: 0.75,
  bend: 0.85,
  rightArm: [-1.05, 0.1],
  leftArm: [-1.05, -0.1],
  rightLeg: [-0.8, -0.2],
  leftLeg: [0.45, 0.2],
  head: [-0.35, 0, 0],
};
const OPENING: DrawnPose = {
  ...SLAMMING,
  x: -9,
  bend: 0.15,
  turn: 0.45,
  rightArm: [0.4, -0.6],
  leftArm: [-1.1, 1.3],
  rightLeg: [0.2, -0.2],
  leftLeg: [-0.3, 0.2],
};
/** A small shop, just as planned. */
const PLEASED: DrawnPose = {
  x: -11,
  turn: 0.5,
  rightArm: [-0.95, 0.55],
  leftArm: [-0.95, -0.55],
  bend: 0.08,
  head: [0.1, 0.1, 0.14],
  rightLeg: [0, -0.06],
  leftLeg: [0, 0.06],
};

/** Each storey startles him more than the one before, and he looks higher. */
const STARTLED: readonly { turn: number; up: number; x: number }[] = [
  { turn: 0.55, up: 0.1, x: -11.5 },
  { turn: 0.85, up: 0.3, x: -12.5 },
  { turn: 1.2, up: 0.45, x: -13.5 },
  { turn: 1.8, up: 0.58, x: -14 },
  { turn: 2.35, up: 0.7, x: -14 },
];

function startle(
  { turn, up, x }: (typeof STARTLED)[number],
  rank: number,
): Keyframe[] {
  const at = STOREYS_OUT[rank];
  const watching: DrawnPose = {
    x,
    turn,
    head: [-up, 0, 0],
    bend: -up * 0.3,
    rightArm: [-0.25, -0.3],
    leftArm: [-0.25, 0.3],
    rightLeg: [0.12, -0.12],
    leftLeg: [-0.12, 0.12],
  };
  return [
    {
      at: at + 0.08,
      pose: {
        ...watching,
        y: 3 + rank * 0.7,
        rightArm: [-0.5, -1.2 - rank * 0.25],
        leftArm: [-0.5, 1.2 + rank * 0.25],
        rightLeg: [0.3, -0.35],
        leftLeg: [-0.3, 0.35],
      },
      ease: 'snap',
    },
    { at: at + 0.17, pose: watching, ease: 'drop' },
  ];
}

/** Arms hanging, head right back: so high. */
const DWARFED: DrawnPose = {
  x: -14,
  turn: 2.35,
  head: [-0.85, 0, 0],
  bend: -0.24,
  rightArm: [0.3, -0.12],
  leftArm: [0.3, 0.12],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.1],
};
/** « Voilà »: one hand on the hip, the other one towards the building. */
const PRESENTING: DrawnPose = {
  x: -11,
  turn: -0.1,
  rightArm: [0.25, -0.8],
  leftArm: [-0.35, 1.75],
  rightLeg: [0, -0.12],
  leftLeg: [-0.1, 0.3],
  head: [-0.18, 0.1, -0.14],
  bend: -0.1,
  lean: 0.07,
};
/** All his weight on one hand against the building, one leg in front of the other. */
const LEANING: DrawnPose = {
  x: -9,
  turn: -0.12,
  lean: -0.34,
  leftArm: [-0.1, 2.35],
  rightArm: [0.25, -0.8],
  leftLeg: [0, 0.1],
  rightLeg: [-0.3, 0.45],
  head: [-0.12, -0.1, 0.3],
};
/** There is nothing left to lean on. */
const STUMBLING: DrawnPose = {
  x: -4,
  y: 1,
  turn: 0.35,
  lean: -0.55,
  bend: 0.25,
  rightArm: [-0.3, -2.1],
  leftArm: [-0.5, 1.9],
  rightLeg: [0.1, -0.75],
  leftLeg: [-0.3, 0.1],
  head: [0.1, 0.3, 0.2],
};
/** As if nothing had happened. */
const COMPOSED: DrawnPose = {
  x: -4,
  turn: -0.2,
  rightArm: [0.25, -0.8],
  leftArm: [0.25, 0.8],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
  head: [-0.22, 0, 0.12],
  bend: -0.08,
};

const FOOT: Point = [BOOK[0] - 1, 3, 9];

/** They fall around the roof: the ready ones leave through the top of the banner. */
const SPARKS: ParticleKind = {
  ...PARTICLE_KINDS.gold,
  life: [0.55, 0.95],
  speed: [14, 34],
};
const CORNICE = HINGE + SHOP_HEIGHT + STOREYS_OUT.length * STOREY_HEIGHT;

/** Each storey throws pages out, a little higher every time. */
const flyingPages: Burst[] = STOREYS_OUT.flatMap((at, rank) => [
  {
    at,
    kind: PAGES,
    count: 3,
    from: [BOOK[0], SHOP_HEIGHT + rank * STOREY_HEIGHT, 8] as const,
    width: 22,
  },
  // Most of them behind: the front must stay in sight
  {
    at,
    kind: PAGES,
    count: 5,
    from: [BOOK[0], SHOP_HEIGHT + rank * STOREY_HEIGHT, -12] as const,
    width: 26,
  },
]);

/**
 * On 30 June 2023, he shows his shop at the spawn of Season 7: L'Hausse Manient sells enchanted books, in a
 * Haussmann building of a hundred blocks high. NoeXWolf: « c'est pas un shop c'est un grate-ciel ». Fiches c296
 * and s7-l-hausse-manient; the blue sign is for the districts of the spawn, that he draws on the same day.
 */
export const STORY: CharacterStory = {
  aura: 'rune',
  animation: {
    caption:
      'Sa librairie de cent blocs\u00a0: «\u00a0un grate-ciel\u00a0», 2023',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: LIFTED, pose: { ...BRANDISHED, y: 2.5 }, ease: 'snap' },
      { at: 0.24, pose: BRANDISHED },
      { at: SLAMMED, pose: SLAMMING, ease: 'drop' },
      { at: 0.52, pose: { ...SLAMMING, y: 1 } },
      { at: OPENED, pose: OPENING, ease: 'snap' },
      { at: 0.86, pose: PLEASED },
      { at: 0.94, pose: { ...PLEASED, head: [0.38, 0.1, 0.14] } },
      { at: 1.04, pose: PLEASED },
      ...STARTLED.flatMap(startle),
      { at: 2.12, pose: DWARFED },
      { at: ROOF_ON, pose: DWARFED },
      { at: ROOF_ON + 0.08, pose: { ...DWARFED, y: 2.5 } },
      { at: ROOF_ON + 0.17, pose: DWARFED, ease: 'drop' },
      { at: VOILA - 0.02, pose: { ...PRESENTING, y: 1.5 } },
      { at: VOILA + 0.08, pose: PRESENTING, ease: 'drop' },
      { at: 2.94, pose: PRESENTING },
      { at: LEANS, pose: LEANING },
      // It moves: one look, then nothing happened
      {
        at: LEANS + 0.12,
        pose: { ...LEANING, lean: -0.38, head: [-0.3, 0.7, 0] },
      },
      { at: LEANS + 0.28, pose: LEANING },
      { at: FOLDS + 0.1, pose: LEANING },
      { at: FOLDS + 0.26, pose: STUMBLING, ease: 'drop' },
      {
        at: FOLDS + 0.36,
        pose: { ...STUMBLING, rightArm: [-0.3, -1.4], leftArm: [-0.5, 2.4] },
      },
      { at: SHUT + 0.12, pose: { ...COMPOSED, y: 1.5 } },
      { at: SHUT + 0.2, pose: COMPOSED, ease: 'drop' },
      { at: SECONDS, pose: COMPOSED },
    ],
    props: [
      { model: BACK_COVER, placeAt: bookAt },
      {
        model: FRONT_COVER,
        placeAt: (seconds) => ({
          ...bookAt(seconds),
          spin: coverSpin(seconds),
        }),
      },
      {
        model: SHOP,
        placeAt: (seconds) => ({
          ...onBuilding([0, 0, 0], seconds),
          size: shopSize(seconds),
        }),
      },
      ...STOREYS_OUT.map((_, rank) => ({
        model: STOREY,
        placeAt: (seconds: number) => storeyAt(seconds, rank),
      })),
      { model: ROOF, placeAt: roofAt },
      { model: STREET_SIGN, placeAt: signAt },
    ],
    bursts: [
      { at: SLAMMED, kind: 'dust', count: 10, from: FOOT, width: 26 },
      {
        at: 0.6,
        until: 0.95,
        kind: 'rune',
        count: 14,
        from: [BOOK[0], 6, -9],
        width: 26,
      },
      ...flyingPages,
      {
        at: ROOF_ON,
        kind: SPARKS,
        count: 14,
        from: [BOOK[0], CORNICE, -9],
        width: 28,
      },
      {
        at: ROOF_ON,
        kind: SPARKS,
        count: 6,
        from: [BOOK[0], CORNICE, 8],
        width: 28,
      },
      { at: SHUT, kind: PAGES, count: 8, from: [12, 4, 6], width: 14 },
      { at: SHUT, kind: 'dust', count: 6, from: [10, 1, 9], width: 18 },
    ],
    shocks: [SLAMMED, ROOF_ON],
  },
};
