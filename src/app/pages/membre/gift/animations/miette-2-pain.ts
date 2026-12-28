import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { Burst } from '../../../../characters/animation/particles';
import type { DrawnPose } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  StoryClock,
  type StoryTiming,
} from '../../../../characters/animation/story-clock';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import { type Assembly, armourTracks, PIECES } from './miette-2-pain-armour';
import {
  burstOfLight,
  orbitingOrbs,
  type Swarm,
  veilOfOrbs,
} from './miette-2-pain-orbs';
import {
  BAR,
  BAR_STEPS,
  EXPERIENCE,
  FALLING_CRUMBS,
  LEVEL_GREEN,
  sparks,
  written,
} from './miette-2-pain-props';

/** Right leg, left leg, chest, right arm, left arm, helmet: one at a time to begin with, then faster and faster. */
const IRON = [0.92, 1.38, 1.66, 1.83, 1.94, 2.15];
const DIAMOND = [3.34, 3.42, 3.54, 3.66, 3.73, 3.86];
const NETHERITE = [4.95, 5.01, 5.12, 5.22, 5.28, 5.42];
const LEAPS = 5.98;
/** On one knee, a fist on the ground: level 700. */
const LANDS = 6.13;
/** At 700 the orbs hide him, then he takes them all: he is found again on his knee, all in black. */
const SWARM: Swarm = {
  // The last plate shuts so hard that it drives them away: he is seen all in black
  scattered: NETHERITE[5],
  back: 5.96,
  thickest: LANDS,
  absorbed: 6.55,
  gone: 6.66,
  settled: 7,
};
/** Still on his knee at level 700: a long breath in, then out. The clock gives it all its time. */
const BREATHES_IN = 6.99;
const STANDS = 7.3;
/** The bar starts again from nothing: he sees it, his shoulders drop, then he shows the next level. */
const EMPTIES = 7.52;
const PROUD_UNTIL = 7.61;
const NOTICES = 7.66;
const SAGS = 7.84;
const DECIDES = 7.99;
const POINTS = 8.06;
/** He has pointed twice: a look at the visitor, then he comes back to the number. */
const POINTED = POINTS + 0.27;
const GLANCES = 8.355;
const UNDRESSES = 8.38;
const SECONDS = 8.76;

/** The pieces and the orbs fly at their own speed: only what nothing crosses is held. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'calls-the-orbs', until: 0.14 },
    { name: 'floats', until: IRON[0] - 0.34 },
    { name: 'what-is-it', until: IRON[0] + 0.06, hold: 0.24 },
    { name: 'other-leg', until: IRON[1] + 0.06 },
    { name: 'iron-closes', until: IRON[5] + 0.06 },
    // He savours his first armour: one fist, then the other
    { name: 'not-bad', until: 2.98, lasts: 1.3, hold: 0.25 },
    { name: 'opens-his-arms', until: 3.2 },
    { name: 'twirls', until: 3.92 },
    { name: 'preens', until: 4.3, hold: 0.25 },
    // He admires his shoulder: he will not see the black one coming
    { name: 'admires', until: 4.56, lasts: 0.34, hold: 0.2 },
    { name: 'here-they-come', until: 4.92 },
    { name: 'too-heavy', until: NETHERITE[5] + 0.07 },
    // All in black, crushed: the last sight of him before the orbs close
    { name: 'bends', until: 5.7, lasts: 0.28, hold: 0.25 },
    { name: 'gathers', until: 5.88 },
    { name: 'leaps', until: LANDS, lasts: 0.29 },
    { name: 'silence', until: SWARM.absorbed },
    { name: 'takes-them-all', until: 6.78 },
    { name: 'looks-up', until: 6.98, hold: 0.3 },
    // The picture of the story: level 700, a fist on the ground, all in black. It is looked at
    { name: 'level-700', until: SWARM.settled, lasts: 1.4, hold: 0.4 },
    // The hero of level 700, his bar full: nothing else happens
    { name: 'stands', until: EMPTIES, hold: 0.4 },
    // The visitor sees it before he does
    { name: 'bar-empties', until: PROUD_UNTIL, lasts: 0.3, hold: 0.38 },
    { name: 'notices', until: NOTICES, lasts: 0.1, hold: 0.3 },
    { name: 'sags', until: SAGS, lasts: 0.32, hold: 0.35 },
    { name: 'makes-up-his-mind', until: DECIDES, lasts: 0.26, hold: 0.12 },
    { name: 'road-to-1000', until: POINTED, hold: 0.3 },
    // The number stays there long enough to be read twice
    { name: 'have-you-seen-it', until: UNDRESSES, lasts: 1.1, hold: 0.45 },
    { name: 'undresses', until: SECONDS },
  ],
};
const CLOCK = new StoryClock(SECONDS, TIMING);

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
    at: IRON[0] + 0.06,
    pose: hovering({
      rightLeg: [-0.75, 0.1],
      lean: -0.12,
      head: [0.4, -0.45, 0],
    }),
    ease: 'snap',
  },
  // It is on his leg, and here is another one
  {
    at: 1.14,
    pose: hovering({
      y: 4.4,
      rightLeg: [-0.35, 0],
      lean: -0.05,
      head: [0.4, -0.35, 0.12],
    }),
  },
  {
    at: IRON[1] - 0.02,
    pose: hovering({ y: 4.6, bend: 0.02, head: [0.1, 0.65, 0] }),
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
  { at: IRON[2] - 0.02, pose: hovering({ y: 4.2, head: [0, -0.5, 0] }) },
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
    at: IRON[3] - 0.02,
    pose: hovering({ x: 1.5, z: -2, bend: -0.1, head: [0.2, -0.5, 0] }),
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
    at: IRON[5] - 0.02,
    pose: hovering({
      y: 4.4,
      leftArm: [-0.6, 0.8],
      rightArm: [-0.4, -0.9],
      bend: -0.14,
      head: [-0.2, 0.5, 0],
    }),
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
  // « Not bad »: one fist, then the other
  {
    at: 2.44,
    pose: hovering({
      y: 3,
      rightArm: [-1.45, 0.1],
      leftArm: [-0.1, 0.5],
      head: [0.3, -0.45, 0],
      bend: 0.05,
    }),
  },
  {
    at: 2.6,
    pose: hovering({
      y: 3.4,
      rightArm: [-1.55, 0.2],
      leftArm: [-0.1, 0.5],
      head: [0.25, -0.5, -0.12],
      bend: 0.05,
    }),
  },
  {
    at: 2.8,
    pose: hovering({
      y: 3.6,
      rightArm: [-1.1, 0],
      leftArm: [-1.5, -0.15],
      head: [0.3, 0.45, 0.1],
    }),
  },
  {
    at: 2.88,
    pose: hovering({
      y: 3.6,
      rightArm: [-1.1, 0],
      leftArm: [-1.6, -0.2],
      head: [0.25, 0.5, 0.14],
    }),
  },
  {
    at: 2.98,
    pose: hovering({
      y: 3.4,
      rightArm: [-1.4, 0.1],
      leftArm: [-1.4, -0.1],
      head: [-0.12, 0.2, 0.08],
      bend: -0.08,
    }),
    ease: 'snap',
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
  // His shoulders go the other way first
  { at: 3.2, pose: { ...TWIRLING, y: 4, turn: -0.75 } },
  {
    at: 3.92,
    pose: { ...turned(TWIRLING, 1), turn: 2 * Math.PI - 0.25 },
  },
];
const after = (pose: DrawnPose): DrawnPose => turned(hovering(pose), 1);

/** Fists on his hips, chest out: this one is his. */
const PREENING: DrawnPose = after({
  y: 5,
  bend: -0.2,
  rightArm: [0.35, -0.85],
  leftArm: [0.35, 0.85],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [-0.3, 0.2, 0.08],
});

/** His arm comes forward for him to see it better. */
const ADMIRING: DrawnPose = {
  ...PREENING,
  y: 5.3,
  bend: -0.12,
  lean: -0.08,
  leftArm: [-0.5, 1.05],
  head: [0.2, 0.75, 0.16],
};
const SEEING_BLACK: DrawnPose = {
  ...PREENING,
  bend: 0.02,
  lean: 0.1,
  rightArm: [0.1, -0.6],
  leftArm: [0.1, 0.6],
  head: [0.05, -0.75, 0],
};

/** Now they all come at once, and they are heavy: he goes down under them. */
const inNetherite: Keyframe[] = [
  { at: 4.12, pose: PREENING, ease: 'snap' },
  { at: 4.3, pose: { ...PREENING, y: 5.5, bend: -0.26 } },
  // What a shoulder
  { at: 4.56, pose: ADMIRING },
  { at: 4.66, pose: ADMIRING },
  // The first one, on his right: it is black
  { at: 4.77, pose: SEEING_BLACK, ease: 'snap' },
  { at: 4.84, pose: SEEING_BLACK },
  {
    at: 4.92,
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
  // He gives way under them, then gathers himself
  {
    at: 5.7,
    pose: after({
      y: 0,
      bend: 0.72,
      rightArm: [0.3, -0.35],
      leftArm: [0.3, 0.35],
      rightLeg: [-0.85, -0.3],
      leftLeg: [-0.85, 0.3],
      head: [0.4, 0, 0],
    }),
  },
  {
    at: 5.88,
    pose: after({
      y: 0,
      bend: 0.62,
      rightArm: [0.95, -0.5],
      leftArm: [0.95, 0.5],
      rightLeg: [-0.9, -0.3],
      leftLeg: [-0.9, 0.3],
      head: [-0.2, 0, 0],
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
/** Once the orbs are gone: he leans on his fist, right down on the ground, and his face looks up from under the helmet. */
const HEAD_UP: DrawnPose = {
  ...LANDING,
  bend: 1,
  rightArm: [-1.06, -0.24],
  leftArm: [-1.2, 2.1],
  head: [-1.1, -0.25, 0],
};
/** His fist stays on the ground: only his chest, his raised arm and his head follow his breath. */
const BREATHING_IN: DrawnPose = {
  ...HEAD_UP,
  bend: 0.95,
  rightArm: [-0.98, -0.12],
  leftArm: [-1.26, 2.35],
  head: [-1.17, 0.15, 0.05],
};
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
/** As proud as can be, while the bar empties above him. */
const PROUDER: DrawnPose = {
  ...HERO,
  bend: -0.26,
  rightArm: [0.35, -0.75],
  leftArm: [0.35, 0.75],
  head: [-0.3, 0.15, 0],
};
/** He has seen nothing: his chest swells a little more. */
const PROUDEST: DrawnPose = {
  ...PROUDER,
  bend: -0.32,
  rightArm: [0.42, -0.85],
  leftArm: [0.42, 0.85],
  head: [-0.33, 0.2, 0.05],
};
/** What was that, up there? */
const NOTICING: DrawnPose = {
  ...PROUDER,
  bend: -0.1,
  rightArm: [0.1, -0.5],
  leftArm: [0.1, 0.5],
  head: [-0.95, -0.15, 0],
};
/** Level 700, and the bar is empty: his head and his shoulders drop. */
const SAGGING: DrawnPose = {
  ...HERO,
  bend: 0.32,
  rightArm: [-0.2, -0.06],
  leftArm: [-0.2, 0.06],
  rightLeg: [-0.1, -0.16],
  leftLeg: [-0.1, 0.16],
  head: [0.38, -0.1, 0.16],
};
/** He bends his knees and draws his arm back. */
const MAKING_UP_HIS_MIND: DrawnPose = {
  ...HERO,
  bend: 0.22,
  rightArm: [0.2, -0.4],
  leftArm: [0.45, 0.25],
  rightLeg: [-0.15, -0.24],
  leftLeg: [-0.15, 0.24],
  head: [0.15, 0.3, 0],
};
/** To the next one, already: twice, for it to be well understood. */
const POINTING: DrawnPose = {
  ...HERO,
  leftArm: [-0.4, 2.35],
  lean: -0.05,
  head: [-0.42, 0.65, 0],
};
const POINTING_LESS: DrawnPose = {
  ...POINTING,
  bend: 0,
  leftArm: [-0.4, 1.85],
  head: [-0.25, 0.5, 0],
};
/** « Have you seen it? »: his arm still shows the number. */
const GLANCING: DrawnPose = {
  ...POINTING,
  lean: 0.02,
  leftArm: [-0.4, 2.2],
  head: [-0.08, 0.1, 0.1],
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
  // Up to his level, then something shines on his right
  { at: 0.4, pose: hovering({ y: 4.6, head: [-0.5, 0.05, 0] }) },
  { at: 0.62, pose: hovering({ y: 4, head: [-0.35, 0.05, 0] }) },
  { at: 0.78, pose: hovering({ y: 4.3, head: [0, -0.7, 0] }), ease: 'snap' },
  { at: IRON[0] - 0.02, pose: hovering({ y: 4.5, head: [0.15, -0.65, 0] }) },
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
    ease: 'linear',
  },
  { at: LANDS, pose: LANDING, ease: 'drop' },
  { at: 6.78, pose: LANDING },
  { at: 6.98, pose: HEAD_UP, ease: 'snap' },
  { at: BREATHES_IN, pose: BREATHING_IN },
  { at: SWARM.settled, pose: HEAD_UP },
  { at: 7.14, pose: { ...HEAD_UP, bend: 1.12, head: [-0.7, -0.1, 0] } },
  { at: STANDS, pose: HERO, ease: 'snap' },
  { at: EMPTIES, pose: PROUDER },
  { at: PROUD_UNTIL, pose: PROUDEST },
  { at: NOTICES, pose: NOTICING, ease: 'snap' },
  { at: SAGS, pose: SAGGING },
  { at: DECIDES, pose: MAKING_UP_HIS_MIND },
  { at: POINTS + 0.05, pose: POINTING, ease: 'snap' },
  { at: POINTS + 0.17, pose: POINTING_LESS },
  { at: POINTED, pose: POINTING, ease: 'snap' },
  { at: GLANCES, pose: GLANCING },
  { at: UNDRESSES, pose: POINTING },
  { at: SECONDS, pose: turned({}, 1) },
];

/** From the helmet down to the legs. */
const WHOLE_ARMOUR = PIECES.map(
  (_, rank) => UNDRESSES + (PIECES.length - 1 - rank) * 0.02,
);
const ASSEMBLIES: readonly Assembly[] = [
  { lands: IRON, leaves: DIAMOND, way: 'across', fall: 0.42 },
  // Gone before he bends: what is held must not hang in the air
  { lands: DIAMOND, leaves: NETHERITE, way: 'across', fall: 0.28 },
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

/** First his look at the visitor; when he turns back to the next level, it gleams. In the seconds of the screen. */
const GLEAMS = CLOCK.screenAt(GLANCES) + 0.3;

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
      const left = 1 - progress(seconds, EMPTIES, PROUD_UNTIL - 0.01, 'linear');
      const next = progress(seconds, POINTS + 0.06, UNDRESSES, 'linear') * 2;
      return {
        x: LEVEL_MIDDLE,
        y: BAR_HEIGHT,
        z: 0,
        size: swell(seconds),
        shade:
          seconds < POINTS
            ? progress(seconds, 0.1, LANDS, 'linear') * left * BAR_STEPS
            : next,
      };
    },
  },
  {
    model: written('>1000', 1, [0xffd34d, 0xffffff]),
    placeAt: (seconds, onScreen = seconds) => ({
      x: 23.5,
      y: 35.5,
      z: 0,
      size: sizeBetween(seconds, POINTS, HUD_GONE),
      shade: 0.99 * pulse(onScreen, GLEAMS, 0.4),
    }),
  },
];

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
    // The orbs already hide most of the last ones
    count: (rank === 2 ? 4 : 2) / (armour === 2 ? 2 : 1),
    from: CLOSES_AT[rank],
    width: 5,
  })),
);

/**
 * On 25 November 2023, Miette posts a picture of the bar of experience: « lvl 700 ! », then « road to lvl 1000 »
 * (event c311-miette-niveau-700). The picture shows the level, and tools with the violet tint of enchantments.
 * Iron, then diamond, then netherite come from what the owner of the site remembers: Miette loves good gear,
 * « full en netherite ».
 * Staged by us, to give the two levels their time: the orbs that fall back around him at 700, his look at the
 * visitor and the gleam of the number at 1000.
 */
export const STORY: CharacterStory = {
  aura: FALLING_CRUMBS,
  animation: {
    caption:
      '«\u00a0lvl 700\u00a0!\u00a0», et déjà «\u00a0road to lvl 1000\u00a0», 2023',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: FRAMES,
    props: [
      ...armourTracks(FRAMES, ASSEMBLIES, (seconds) =>
        progress(seconds, STANDS, STANDS + 0.14, 'snap'),
      ),
      ...orbitingOrbs(FRAMES, SWARM, CLOCK),
      ...burstOfLight(FRAMES, SWARM),
      ...level,
    ],
    bursts: [
      ...clanks,
      ...veilOfOrbs(SWARM, CLOCK),
      // On each side: his knee and his fist stay in sight
      { at: LANDS, kind: 'dust', count: 3, from: [-17, 1, 2], width: 8 },
      { at: LANDS, kind: 'dust', count: 3, from: [17, 1, 2], width: 8 },
      {
        at: SWARM.gone - 0.03,
        kind: EXPERIENCE,
        count: 4,
        from: [0, 14, -6],
        width: 10,
      },
      // At both ends of the number, never on it
      { at: POINTS, kind: 'glint', count: 2, from: [11, 35, -2], width: 1 },
      { at: POINTS, kind: 'glint', count: 2, from: [36, 41, -2], width: 1 },
    ],
    shocks: [LANDS],
  },
};
