import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { Burst } from '../../../../characters/animation/particles';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropTrack,
} from '../../../../characters/animation/story';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import { type Assembly, armourTracks, PIECES } from './miette-2-pain-armour';
import {
  BAR,
  BAR_STEPS,
  EXPERIENCE,
  FALLING_CRUMBS,
  LEVEL_GREEN,
  ORB,
  sparks,
  written,
} from './miette-2-pain-props';

const SECONDS = 4.5;

/** Right leg, left leg, chest, right arm, left arm, helmet: faster and faster from one armour to the next. */
const IRON = [0.44, 0.53, 0.68, 0.81, 0.9, 1.05];
const DIAMOND = [1.45, 1.52, 1.63, 1.74, 1.81, 1.93];
const NETHERITE = [2.35, 2.4, 2.49, 2.57, 2.62, 2.73];
const LEAPS = 3.02;
/** On one knee, a fist on the ground: level 700. */
const LANDS = 3.19;
const STANDS = 3.75;
const POINTS = 3.88;
const UNDRESSES = 4.15;

const HOVERING: DrawnPose = {
  y: 4,
  turn: -0.25,
  rightArm: [-0.15, -1.05],
  leftArm: [-0.15, 1.05],
  rightLeg: [0.1, -0.14],
  leftLeg: [-0.1, 0.14],
  head: [-0.25, 0, 0],
  bend: -0.08,
};
const hovering = (pose: DrawnPose): DrawnPose => ({ ...HOVERING, ...pose });

/** He did not expect them: each piece shakes the limb that it closes on. */
const inIron: Keyframe[] = [
  {
    at: IRON[0] + 0.05,
    pose: hovering({
      rightLeg: [-0.75, 0.1],
      lean: -0.12,
      head: [0.4, -0.45, 0],
    }),
    ease: 'snap',
  },
  {
    at: IRON[1] + 0.06,
    pose: hovering({
      leftLeg: [-0.75, -0.1],
      lean: 0.12,
      head: [0.4, 0.45, 0],
    }),
    ease: 'snap',
  },
  {
    at: IRON[2] + 0.06,
    pose: hovering({
      x: 2.5,
      z: -3,
      bend: -0.34,
      rightArm: [-1, -0.7],
      leftArm: [-1, 0.7],
      rightLeg: [-0.5, -0.14],
      leftLeg: [-0.35, 0.14],
      head: [0.35, 0, 0],
    }),
    ease: 'snap',
  },
  {
    at: IRON[3] + 0.05,
    pose: hovering({
      x: 1.5,
      rightArm: [-0.4, -0.7],
      leftArm: [-0.2, 1.3],
      lean: -0.1,
      head: [0.05, -0.75, 0],
    }),
    ease: 'snap',
  },
  {
    at: IRON[4] + 0.06,
    pose: hovering({
      rightArm: [-0.2, -1.3],
      leftArm: [-0.4, 0.7],
      lean: 0.1,
      head: [0.05, 0.75, 0],
    }),
    ease: 'snap',
  },
  {
    at: IRON[5] + 0.06,
    pose: hovering({
      y: 1.6,
      bend: 0.24,
      head: [0.35, 0, 0.1],
      rightArm: [0.2, -0.6],
      leftArm: [0.2, 0.6],
      rightLeg: [-0.4, -0.2],
      leftLeg: [-0.4, 0.2],
    }),
    ease: 'snap',
  },
  // « Not bad », then he calls for more
  {
    at: 1.26,
    pose: hovering({
      y: 3,
      rightArm: [-1.35, 0.1],
      leftArm: [-1.35, -0.1],
      head: [0.35, 0.2, 0],
    }),
  },
];

/** He has understood: a whole turn, arms wide open, his cape around him. */
const TWIRLING: DrawnPose = hovering({
  y: 6,
  rightArm: [-0.1, -1.5],
  leftArm: [-0.1, 1.5],
  rightLeg: [0.2, -0.1],
  leftLeg: [-0.3, 0.1],
  head: [-0.3, 0, 0],
});
const inDiamond: Keyframe[] = [
  { at: 1.42, pose: { ...TWIRLING, turn: -0.5 }, ease: 'snap' },
  { at: 1.52, pose: { ...TWIRLING, turn: -0.4 } },
  {
    at: 1.96,
    pose: { ...turned(TWIRLING, 1), turn: 2 * Math.PI - 0.25 },
  },
];
const after = (pose: DrawnPose): DrawnPose => turned(hovering(pose), 1);

/** Now they all come at once, and they are heavy: he goes down under them. */
const inNetherite: Keyframe[] = [
  {
    at: 2.22,
    pose: after({
      y: 5,
      rightArm: [-1.5, -0.5],
      leftArm: [-1.5, 0.5],
      head: [-0.1, 0, 0],
      bend: 0.05,
    }),
    ease: 'snap',
  },
  {
    at: NETHERITE[1] + 0.04,
    pose: after({
      y: 2.4,
      rightLeg: [-0.5, -0.25],
      leftLeg: [-0.3, 0.25],
      rightArm: [-0.9, -0.9],
      leftArm: [-0.9, 0.9],
      head: [0.35, 0, 0],
      bend: 0.15,
    }),
    ease: 'drop',
  },
  {
    at: NETHERITE[2] + 0.05,
    pose: after({
      y: 1.4,
      z: -3,
      bend: -0.36,
      rightArm: [-0.8, -1.2],
      leftArm: [-0.8, 1.2],
      head: [0.3, 0, 0],
    }),
    ease: 'snap',
  },
  {
    at: NETHERITE[4] + 0.03,
    pose: after({
      y: 0.5,
      rightArm: [0, -0.8],
      leftArm: [0, 0.8],
      head: [0.1, 0, 0],
    }),
  },
  // Both to land and to leap again
  {
    at: NETHERITE[5] + 0.07,
    pose: after({
      y: 0,
      bend: 0.55,
      head: [0.1, 0, 0],
      rightArm: [0.7, -0.5],
      leftArm: [0.7, 0.5],
      rightLeg: [-0.75, -0.3],
      leftLeg: [-0.75, 0.3],
    }),
    ease: 'drop',
  },
  {
    at: 2.87,
    pose: after({
      y: 0,
      bend: 0.6,
      rightArm: [0.8, -0.5],
      leftArm: [0.8, 0.5],
      rightLeg: [-0.8, -0.3],
      leftLeg: [-0.8, 0.3],
      head: [0.1, 0, 0],
    }),
  },
];

/** A leg folded under him, the other one far aside, his right fist planted, the other one raised. */
const LANDING: DrawnPose = after({
  y: 1,
  turn: 0.1,
  bend: 0.82,
  rightLeg: [-1.25, 0],
  leftLeg: [0.15, 1.2],
  rightArm: [-0.82, -0.3],
  leftArm: [-1, 1.95],
  head: [-0.4, 0, 0],
});
/** Held for half a second: his face looks up from under the helmet. */
const HEAD_UP: DrawnPose = { ...LANDING, head: [-0.9, -0.25, 0] };
const HERO: DrawnPose = after({
  y: 0,
  turn: -0.3,
  bend: -0.14,
  rightLeg: [0, -0.24],
  leftLeg: [0, 0.24],
  rightArm: [0.25, -0.62],
  leftArm: [0.25, 0.62],
  head: [-0.2, 0.15, 0],
});
/** To the next one, already. */
const POINTING: DrawnPose = {
  ...HERO,
  leftArm: [-0.4, 2.35],
  lean: -0.05,
  head: [-0.42, 0.65, 0],
};

const FRAMES: Keyframe[] = [
  { at: 0, pose: {} },
  {
    at: 0.13,
    pose: hovering({
      y: 3,
      bend: -0.22,
      rightArm: [-0.2, -1.35],
      leftArm: [-0.2, 1.35],
      head: [-0.5, 0, 0],
    }),
    ease: 'snap',
  },
  { at: IRON[0] - 0.04, pose: hovering({ y: 4.6, head: [-0.1, -0.4, 0] }) },
  ...inIron,
  ...inDiamond,
  ...inNetherite,
  {
    at: LEAPS,
    pose: after({
      y: 8,
      turn: -0.4,
      rightArm: [-2.6, -0.3],
      leftArm: [0.5, 0.7],
      rightLeg: [-0.9, -0.1],
      leftLeg: [0.4, 0.1],
      head: [0, 0, 0],
    }),
  },
  { at: LANDS, pose: LANDING, ease: 'drop' },
  { at: LANDS + 0.09, pose: HEAD_UP, ease: 'snap' },
  { at: STANDS - 0.09, pose: { ...HEAD_UP, bend: 0.77 } },
  { at: STANDS, pose: HERO, ease: 'snap' },
  { at: POINTS - 0.05, pose: { ...HERO, y: 0.3 } },
  { at: POINTS, pose: POINTING, ease: 'snap' },
  { at: UNDRESSES, pose: POINTING },
  { at: SECONDS, pose: turned({}, 1) },
];

/** From the helmet down to the legs. */
const WHOLE_ARMOUR = PIECES.map(
  (_, rank) => UNDRESSES + (PIECES.length - 1 - rank) * 0.02,
);
const ASSEMBLIES: readonly Assembly[] = [
  { lands: IRON, leaves: DIAMOND, way: 'across', fall: 0.42 },
  { lands: DIAMOND, leaves: NETHERITE, way: 'across', fall: 0.42 },
  { lands: NETHERITE, leaves: WHOLE_ARMOUR, way: 'back', fall: 0.2 },
];

/** Above his head: he never goes in front of it. */
const LEVEL_HEIGHT = 47.4;
/** On a phone, the plaque of the gift covers what is higher than the bar, from 13 to the right. */
const LEVEL_MIDDLE = -3;
const BAR_HEIGHT = 43.4;
const HUD_GONE = SECONDS - 0.04;
const CELL = 1.2;
/** When each hundred is reached: a hundred for some pieces, another one for the helmet. */
const HUNDREDS = [0, IRON[2], IRON[5], DIAMOND[2], DIAMOND[5], NETHERITE[5]];
const LEVELS = [...HUNDREDS, LANDS];

const flash = (seconds: number) =>
  Math.max(
    ...LEVELS.map((at) => (seconds < at ? 0 : pulse(seconds, at, 0.16))),
  );
const swell = (seconds: number) =>
  sizeBetween(seconds, 0, HUD_GONE) *
  (1 + 0.16 * pulse(seconds, LANDS + 0.08, 0.18));

/** A part of the line, at so many letters' pixels from its middle. */
function levelPart(
  text: string,
  column: number,
  from: number,
  to: number,
): PropTrack {
  return {
    model: written(text, CELL, [LEVEL_GREEN, 0xffffff]),
    placeAt: (seconds) => {
      if (seconds < from || seconds >= to) {
        return null;
      }
      const size = swell(seconds);
      return {
        x: LEVEL_MIDDLE + column * CELL * size,
        y: LEVEL_HEIGHT,
        z: 0,
        size,
        shade: Math.min(0.99, flash(seconds)),
      };
    },
  };
}

const level: PropTrack[] = [
  levelPart('LVL', -6.5, 0, SECONDS),
  ...LEVELS.map((at, rank) =>
    levelPart(`${rank + 1}`, 2.5, at, LEVELS[rank + 1] ?? SECONDS),
  ),
  levelPart('00', 8.5, 0, SECONDS),
  {
    model: BAR,
    placeAt: (seconds) => {
      const next = progress(seconds, POINTS + 0.06, HUD_GONE, 'linear') * 2;
      return {
        x: LEVEL_MIDDLE,
        y: BAR_HEIGHT,
        z: 0,
        size: swell(seconds),
        shade:
          seconds < POINTS
            ? progress(seconds, 0.1, LANDS, 'linear') * BAR_STEPS
            : next,
      };
    },
  },
  {
    model: written('>1000', 1, [0xffd34d]),
    placeAt: (seconds) => ({
      x: 23.5,
      y: 35.5,
      z: 0,
      size: sizeBetween(seconds, POINTS, HUD_GONE),
    }),
  },
];

const ORBS = 16;
const ORB_FLIGHT = 0.62;
const LAST_ORB = LEAPS - 0.1;
/** Those which would pass in front of him while he twirls stay away: his face and the diamond are enough. */
const isInTheWay = (rank: number, leaves: number) =>
  rank % 3 === 0 && leaves > DIAMOND[0] - ORB_FLIGHT && leaves < DIAMOND[5];

/** They rush to him from everywhere, one after the other, and come back from elsewhere. */
const orbs = Array.from({ length: ORBS }, (_, rank): PropTrack => ({
  model: ORB,
  placeAt: (seconds) => {
    // Some are already on their way at the first image
    const clock = seconds + ORB_FLIGHT * (1 - rank / ORBS);
    const turn = Math.floor(clock / ORB_FLIGHT);
    const leaves = seconds - (clock % ORB_FLIGHT);
    if (leaves > LAST_ORB - ORB_FLIGHT || isInTheWay(rank, leaves)) {
      return null;
    }
    const part = (clock % ORB_FLIGHT) / ORB_FLIGHT;
    const angle = (rank * 5 + turn * 3) * 2.4;
    const { x, y } = poseAt(FRAMES, seconds);
    const near = part * part;
    const curl = Math.sin(part * Math.PI) * 6;
    return {
      x: mix(Math.cos(angle) * 38, x, near) - Math.sin(angle) * curl,
      y:
        mix(20 + Math.sin(angle) * 17, y + 17, near) +
        Math.cos(angle) * curl * 0.6,
      z: rank % 3 === 0 ? 7 : -5,
      spin: seconds * 5 + rank,
      size:
        progress(part, 0, 0.15) *
        (1 - 0.75 * progress(part, 0.8, 1)) *
        progress(seconds, 0, 0.1),
      shade: 0.5 + 0.49 * Math.sin(seconds * 20 + rank),
    };
  },
}));

/** Where each piece closes, for its sparks. */
const CLOSES_AT = [
  [-3, 10, 5],
  [3, 10, 5],
  [0, 22, 6],
  [-10, 22, 4],
  [10, 22, 4],
  [0, 36, 5],
] as const;
const METAL_NAMES = ['iron', 'diamond', 'netherite'] as const;
const clanks = [IRON, DIAMOND, NETHERITE].flatMap((lands, armour) =>
  lands.map((at, rank): Burst => ({
    at,
    kind: sparks(METAL_NAMES[armour]),
    count: rank === 2 ? 5 : 3,
    from: CLOSES_AT[rank],
    width: 5,
  })),
);

/**
 * On 25 November 2023, Miette posts a picture of the bar of experience: « lvl 700 ! », then « road to lvl 1000 »
 * (event c311-miette-niveau-700). The picture shows the level, and tools with the violet tint of enchantments.
 * Iron, then diamond, then netherite come from what the owner of the site remembers: Miette loves good gear,
 * « full en netherite ».
 */
export const STORY: CharacterStory = {
  aura: FALLING_CRUMBS,
  animation: {
    caption:
      '«\u00a0lvl 700\u00a0!\u00a0», et déjà «\u00a0road to lvl 1000\u00a0», 2023',
    seconds: SECONDS,
    zoom: 1,
    frames: FRAMES,
    props: [
      ...armourTracks(FRAMES, ASSEMBLIES, (seconds) =>
        progress(seconds, STANDS, STANDS + 0.14, 'snap'),
      ),
      ...orbs,
      ...level,
    ],
    bursts: [
      ...clanks,
      // On each side: his knee and his fist stay in sight
      { at: LANDS, kind: 'dust', count: 3, from: [-17, 1, 2], width: 8 },
      { at: LANDS, kind: 'dust', count: 3, from: [17, 1, 2], width: 8 },
      {
        at: LANDS,
        kind: EXPERIENCE,
        count: 20,
        from: [0, 14, -6],
        width: 26,
      },
      // At both ends of the number, never on it
      { at: POINTS, kind: 'glint', count: 2, from: [11, 35, -2], width: 1 },
      { at: POINTS, kind: 'glint', count: 2, from: [36, 41, -2], width: 1 },
    ],
    shocks: [LANDS],
  },
};
