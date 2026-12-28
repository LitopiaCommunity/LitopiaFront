import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { ParticleKind } from '../../../../characters/animation/particles';
import type { DrawnPose } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropHolder,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  StoryClock,
  type StoryTiming,
} from '../../../../characters/animation/story-clock';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import {
  type Animal,
  CAKE,
  CAT,
  CAT_TAIL,
  COW,
  FINGER,
  HAY,
  HEN,
  HEN_WING,
  PIG,
  SHEEP,
  SHOUT,
} from './xevilior-props';

const FEATHERS: ParticleKind = {
  shapes: [
    [
      '......44',
      '....4443',
      '...4443.',
      '..44343.',
      '.44343..',
      '.4343...',
      '.33.....',
      '2.......',
    ],
  ],
  colors: [0xffffff, 0xf1ebdf],
  size: [4, 5.5],
  life: [0.9, 1.4],
  speed: [8, 24],
  spread: 1.4,
  gravity: 22,
  wander: 3,
};

const HEARTS: ParticleKind = {
  shapes: [
    [
      '.33..33.',
      '34433443',
      '34444443',
      '34444443',
      '.344443.',
      '..3443..',
      '...33...',
      '........',
    ],
  ],
  colors: [0xff5c8a],
  size: [3.5, 4.5],
  life: [0.5, 0.8],
  speed: [10, 18],
  spread: 0.5,
  gravity: -8,
  wander: 2,
};

const HUDDLED_UP = 0.92;
/** He has had enough: he shakes, then springs up. */
const FED_UP = 1.03;
export const HUSH = 1.21;
/** His knees have taken the shock: nothing moves any more. */
const SILENCE = 1.25;
/** Every head has turned to him. */
const STARED_AT = 1.36;
const LEFT_CHECKED = 1.46;
/** He has looked closer, right under the nose of the sheep. */
const LEFT_PEERED = 1.52;
const RIGHT_CHECKED = 1.62;
/** Just in case, he looks back at the left. */
const DOUBTED = 1.68;
const NODDED = 1.73;
/** Not a sound: he nods. From there, she holds her cluck in, less and less. */
export const PLEASED = 1.78;
export const HEN_LEAPS = 1.84;
export const HEN_LANDS = 2.14;
const HIT_DOWN = 2.19;
/** His head comes back up under her: both faces are seen. */
const STUNNED_BY_HER = 2.24;
/** One small cluck, right on his head. */
export const CLUCKS = 2.31;
const CLUCKED = 2.38;
/** His chest is full. */
const SIGHED = 2.43;
const SPINS = 2.48;
const WOUND_UP = 2.54;
const SERVES = 2.88;
const SERVED = 3.06;
const CAT_COMES = 3.1;
const CAT_SITS = 3.3;
/** He looks down at the cat, that licks its lips. */
const ADMIRED = 3.36;
const CHOIR = 3.42;
const SUNG = 3.72;
const LEAVES = 3.95;
const SECONDS = 4.15;

const TIMING: StoryTiming = {
  beats: [
    { name: 'uproar', until: 0.26 },
    { name: 'deafened', until: 0.68, lasts: 0.85 },
    { name: 'huddles', until: HUDDLED_UP, lasts: 0.3 },
    { name: 'fed-up', until: FED_UP, lasts: 0.4 },
    { name: 'hush', until: SILENCE, lasts: 0.28, hold: 0.25 },
    { name: 'all-stare', until: STARED_AT, lasts: 0.2, hold: 0.2 },
    { name: 'checks-left', until: LEFT_CHECKED, lasts: 0.24 },
    { name: 'peers', until: LEFT_PEERED, lasts: 0.35, hold: 0.3 },
    { name: 'checks-right', until: RIGHT_CHECKED, lasts: 0.45, hold: 0.3 },
    { name: 'doubts', until: DOUBTED, lasts: 0.16, hold: 0.25 },
    { name: 'pleased', until: PLEASED, lasts: 0.65 },
    { name: 'cannot-hold-it', until: HEN_LEAPS, lasts: 0.65 },
    { name: 'flies', until: HEN_LANDS, lasts: 0.34 },
    { name: 'lands', until: STUNNED_BY_HER, lasts: 0.22, hold: 0.45 },
    { name: 'clucks', until: CLUCKED, lasts: 0.24, hold: 0.25 },
    { name: 'sighs', until: SIGHED, lasts: 0.45, hold: 0.1 },
    { name: 'gives-up', until: SPINS, lasts: 0.2, hold: 0.3 },
    { name: 'winds-up', until: WOUND_UP, lasts: 0.16 },
    { name: 'spins', until: SERVES, lasts: 0.42 },
    { name: 'serves', until: SERVED, lasts: 0.22, hold: 0.45 },
    { name: 'cat-comes', until: CAT_SITS, lasts: 0.32, hold: 0.2 },
    { name: 'licks', until: CHOIR, lasts: 0.6, hold: 0.3 },
    { name: 'choir', until: SUNG, lasts: 1.2 },
    { name: 'leaves', until: SECONDS, lasts: 0.4 },
  ],
};
const CLOCK = new StoryClock(SECONDS, TIMING);
const beatOf = (name: string) =>
  CLOCK.beats.find((beat) => beat.name === name)!;
/** The small moves that keep the holds alive follow the seconds of the screen. */
const SHEEP_BACKS_OFF = beatOf('peers').holdsFrom + 0.04;
const PIG_LOOKS_AWAY = beatOf('checks-right').holdsFrom + 0.1;
const PIG_LOOKS_BACK = beatOf('doubts').holdsFrom;
const HEN_TWITCHES = beatOf('gives-up').holdsFrom + 0.08;
const LICKS = beatOf('licks').start;
const LICKED = beatOf('licks').holdsFrom;
const CHOIR_STARTS = beatOf('choir').start;

/** Both arms along his ears. */
const DEAFENED: DrawnPose = {
  rightArm: [-2.85, 0.02],
  leftArm: [-2.85, -0.02],
  rightLeg: [-0.3, -0.22],
  leftLeg: [-0.3, 0.22],
  bend: 0.18,
  head: [0.12, 0, 0],
};
const HUDDLED: DrawnPose = {
  ...DEAFENED,
  turn: -0.55,
  bend: 0.62,
  rightLeg: [-0.85, -0.3],
  leftLeg: [-0.75, 0.3],
  head: [0.3, 0, 0],
};
/** One hand before his mouth, the other one stops everybody. */
const HUSHING: DrawnPose = {
  turn: 0.3,
  rightArm: [-1.8, 0.45],
  leftArm: [-0.35, 1.5],
  rightLeg: [0, -0.32],
  leftLeg: [0, 0.32],
  bend: 0.1,
  head: [0.05, -0.2, 0],
};
const HIT: DrawnPose = {
  ...HUSHING,
  bend: 0.24,
  rightLeg: [-0.35, -0.4],
  leftLeg: [-0.35, 0.4],
  head: [0.12, -0.3, 0],
};
const RESIGNED: DrawnPose = {
  turn: 0.1,
  rightArm: [0.1, -0.12],
  leftArm: [0.1, 0.12],
  bend: 0.12,
  head: [-0.3, 0, 0.12],
};
const SERVING: DrawnPose = turned(
  {
    turn: -0.12,
    rightArm: [-1.1, 0],
    leftArm: [-1.1, 0],
    rightLeg: [-0.4, -0.14],
    leftLeg: [0.35, 0.14],
    bend: 0.2,
    head: [-0.2, 0, 0],
  },
  1,
);
const PRINCELY: DrawnPose = {
  ...SERVING,
  bend: -0.06,
  rightArm: [-0.85, 0],
  leftArm: [-0.85, 0],
  rightLeg: [-0.2, -0.14],
  leftLeg: [0.15, 0.14],
  head: [-0.22, 0.12, 0.06],
};

/** He lands with all his weight. */
const STOMPING: DrawnPose = {
  ...HUSHING,
  bend: 0.3,
  rightLeg: [-0.3, -0.42],
  leftLeg: [-0.3, 0.42],
  head: [-0.1, -0.2, 0],
};
/** He dares not move: she is there. */
const STUNNED: DrawnPose = { ...HUSHING, bend: 0, head: [-0.12, -0.2, 0] };
const STERN: DrawnPose = { ...HUSHING, bend: 0, head: [-0.14, -0.2, 0] };
const LOOKING_LEFT: DrawnPose = {
  ...HUSHING,
  turn: 0.1,
  lean: 0.05,
  head: [0.1, -0.8, 0.08],
};
/** Pleased with himself, too early. */
const NODDING: DrawnPose = { ...HUSHING, bend: 0.2, head: [0.3, -0.25, 0] };
/** He breathes in, before all of him drops. */
const SIGHING: DrawnPose = {
  turn: 0.2,
  rightArm: [-0.5, -0.3],
  leftArm: [-0.5, 0.3],
  bend: -0.12,
  y: 1,
  head: [-0.35, 0, 0],
};
const WINDING_UP: DrawnPose = {
  turn: 0.55,
  rightArm: [0.5, -0.5],
  leftArm: [-0.7, 0.3],
  rightLeg: [-0.4, -0.2],
  leftLeg: [-0.4, 0.2],
  bend: 0.32,
  head: [0, -0.3, 0],
};

/** Head in his arms, he shakes more and more. */
const SHAKING: Keyframe[] = Array.from({ length: 6 }, (_, rank) => {
  const side = rank % 2 === 0 ? 1 : -1;
  return {
    at: HUDDLED_UP + ((rank + 1) / 6) * (FED_UP - HUDDLED_UP),
    pose: {
      ...HUDDLED,
      bend: 0.62 + 0.02 * rank,
      lean: side * (0.02 + 0.008 * rank),
      head: [0.3 + 0.02 * rank, side * 0.12, 0],
    },
  };
});

const FRAMES: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...DEAFENED, y: 3, bend: -0.05 }, ease: 'snap' },
  { at: 0.26, pose: DEAFENED, ease: 'drop' },
  {
    at: 0.42,
    pose: { ...DEAFENED, turn: -0.4, lean: 0.06, head: [0.1, -0.4, 0.12] },
  },
  {
    at: 0.68,
    pose: {
      ...DEAFENED,
      turn: 0.4,
      lean: -0.06,
      bend: 0.28,
      head: [0.15, 0.4, -0.12],
    },
  },
  { at: HUDDLED_UP, pose: HUDDLED },
  ...SHAKING,
  { at: 1.13, pose: { ...HUSHING, y: 6, bend: -0.12 }, ease: 'snap' },
  { at: HUSH, pose: STOMPING, ease: 'drop' },
  { at: SILENCE, pose: HUSHING },
  // He lifts his chin: who else?
  { at: STARED_AT, pose: STERN },
  // Nothing moves any more: only he checks one side, then the other
  {
    at: LEFT_CHECKED,
    pose: LOOKING_LEFT,
    ease: 'snap',
  },
  {
    at: LEFT_PEERED,
    pose: {
      ...LOOKING_LEFT,
      turn: 0,
      lean: 0.14,
      bend: 0.2,
      head: [-0.12, -0.75, 0.04],
    },
  },
  {
    at: RIGHT_CHECKED,
    pose: { ...HUSHING, turn: 0.45, lean: -0.05, head: [0.1, 0.45, -0.08] },
  },
  { at: DOUBTED, pose: LOOKING_LEFT, ease: 'snap' },
  { at: NODDED, pose: NODDING },
  { at: PLEASED, pose: { ...HUSHING, bend: 0, head: [-0.12, -0.25, 0] } },
  // He hears something: too late
  { at: 1.81, pose: { ...HUSHING, bend: 0, head: [-0.12, -0.25, 0] } },
  { at: HEN_LEAPS, pose: { ...HUSHING, bend: 0.06, head: [0.2, 0.4, 0] } },
  { at: 2, pose: { ...HUSHING, bend: -0.04, head: [-0.35, 0.3, 0] } },
  { at: HEN_LANDS, pose: { ...HUSHING, bend: -0.04, head: [-0.2, -0.1, 0] } },
  { at: HIT_DOWN, pose: HIT, ease: 'snap' },
  { at: STUNNED_BY_HER, pose: STUNNED },
  { at: CLUCKS, pose: { ...STUNNED, bend: 0.12, head: [0.02, -0.2, 0.05] } },
  { at: CLUCKED, pose: STUNNED },
  { at: SIGHED, pose: SIGHING },
  { at: SPINS, pose: RESIGNED, ease: 'drop' },
  { at: WOUND_UP, pose: WINDING_UP },
  {
    at: 2.7,
    pose: {
      ...SERVING,
      turn: Math.PI,
      rightArm: [-0.4, -0.8],
      leftArm: [-0.4, 0.8],
      y: 2.5,
    },
    ease: 'linear',
  },
  // A little too far, then back
  {
    at: SERVES,
    pose: { ...SERVING, ...turned({ turn: 0.12 }, 1) },
    ease: 'linear',
  },
  { at: SERVED, pose: PRINCELY, ease: 'snap' },
  { at: CAT_COMES, pose: PRINCELY },
  { at: CAT_SITS, pose: { ...PRINCELY, bend: 0.04, head: [0.12, 0.45, 0] } },
  {
    at: ADMIRED,
    pose: { ...PRINCELY, bend: 0.08, lean: 0.03, head: [0.3, 0.6, 0.1] },
  },
  { at: CHOIR, pose: PRINCELY },
  // It starts again: he jumps, then does not turn a hair
  {
    at: CHOIR + 0.03,
    pose: { ...PRINCELY, y: 2.5, bend: 0.1, head: [0.12, 0, 0] },
    ease: 'snap',
  },
  {
    at: CHOIR + 0.06,
    pose: { ...PRINCELY, bend: 0.12, head: [0.15, 0, 0] },
    ease: 'drop',
  },
  { at: CHOIR + 0.13, pose: { ...PRINCELY, head: [-0.28, 0.1, 0.06] } },
  { at: CHOIR + 0.2, pose: { ...PRINCELY, head: [-0.28, -0.12, -0.08] } },
  { at: SUNG, pose: { ...PRINCELY, head: [-0.28, 0.12, 0.08] } },
  { at: SECONDS, pose: turned({}, 1) },
];

/** What stands on another prop: it moves, turns and shrinks with it. */
function on(
  { x, y, z, turn = 0, roll = 0, size = 1 }: PropPlace,
  [right, up, front]: Animal['neck'],
  own: Partial<PropPlace> = {},
): PropPlace {
  const height = up * Math.cos(roll) - front * Math.sin(roll);
  const depth = up * Math.sin(roll) + front * Math.cos(roll);
  return {
    ...own,
    x: x + (right * Math.cos(turn) + depth * Math.sin(turn)) * size,
    y: y + height * size,
    z: z + (depth * Math.cos(turn) - right * Math.sin(turn)) * size,
    turn: turn + (own.turn ?? 0),
    roll: roll + (own.roll ?? 0),
    size: size * (own.size ?? 1),
  };
}

interface Voice {
  /** Between two shouts, in seconds of the screen. */
  every: number;
  /** When the first one is the loudest, after the noise has started. */
  first: number;
  /** Where its lines go: 0 upwards, positive to the left of the screen. */
  towards: number;
}

/**
 * From 0 to 1: everybody together at first, in turn, then not a sound; and all over again. The voices keep their own
 * rhythm, however slow he is.
 */
function shoutAt(
  seconds: number,
  { every, first }: Voice,
  onScreen = CLOCK.screenAt(seconds),
): number {
  const isSecond = seconds > CHOIR;
  // Cut short: every mouth is shut when he lands, and again before the farm is put away
  const loudness = isSecond
    ? 1 - progress(seconds, SUNG - 0.04, SUNG)
    : 1 - progress(seconds, HUSH - 0.05, HUSH);
  const start = first + (isSecond ? CLOCK.screenAt(CHOIR + 0.001) : 0);
  const beat = Math.cos(((onScreen - start) / every) * Math.PI);
  return Math.min(1, beat * beat * 1.3) * loudness;
}

const LINES = [-0.42, 0, 0.42];

/** Its body, its head, its mouth, and the lines of its shouts. */
function animalTracks(
  { body, head, mouth, neck, lips }: Animal,
  {
    placeAt,
    shout,
    lookAt,
    backsOff = () => 0,
    isStraining = () => false,
    towards,
    holder,
  }: {
    placeAt: PropTrack['placeAt'];
    shout: (seconds: number, onScreen?: number) => number;
    /** How far its head turns. */
    lookAt: (seconds: number, onScreen: number) => number;
    /** From 0 to 1: it pulls its head back. */
    backsOff?: (onScreen: number) => number;
    /** Its eyes are squeezed shut, but its mouth too. */
    isStraining?: (seconds: number) => boolean;
    towards: number;
    holder?: PropHolder;
  },
): PropTrack[] {
  const [right, up, front] = neck;
  const headAt: PropTrack['placeAt'] = (
    seconds,
    onScreen = CLOCK.screenAt(seconds),
  ) => {
    const base = placeAt(seconds, onScreen);
    const strength = shout(seconds, onScreen);
    const back = backsOff(onScreen);
    return (
      base &&
      on(base, [right, up + 0.8 * back, front - 2.2 * back], {
        turn: lookAt(seconds, onScreen),
        roll: -0.5 * strength - 0.16 * back,
        shade: strength > 0.25 || isStraining(seconds) ? 1 : 0,
      })
    );
  };
  const mouthAt: PropTrack['placeAt'] = (seconds, onScreen) => {
    const base = headAt(seconds, onScreen);
    return base && on(base, lips, { size: shout(seconds, onScreen) });
  };
  const lines = LINES.map((spread): PropTrack => {
    const spin = towards + spread;
    return {
      model: SHOUT,
      on: holder,
      placeAt: (seconds, onScreen) => {
        const from = mouthAt(seconds, onScreen);
        if (!from) {
          return null;
        }
        const strength = shout(seconds, onScreen);
        const far = 5 + 3 * strength;
        return {
          x: from.x - Math.sin(spin) * far,
          y: from.y + Math.cos(spin) * far,
          z: from.z,
          spin,
          size: from.size,
        };
      },
    };
  });
  return [
    { model: body, on: holder, placeAt },
    { model: head, on: holder, placeAt: headAt },
    { model: mouth, on: holder, placeAt: mouthAt },
    ...lines,
  ];
}

/** Next to him: it hops as it shouts, freezes, then leans towards the cake. */
function neighbour(
  animal: Animal,
  { x, y = 0, z, turn }: { x: number; y?: number; z: number; turn: number },
  voice: Voice,
  gone: number,
  {
    backsOff,
    looksAway = () => 0,
  }: {
    backsOff?: (onScreen: number) => number;
    /** From 0, it stares at him, to 1, it has never seen him. */
    looksAway?: (onScreen: number) => number;
  } = {},
): PropTrack[] {
  const shout = (seconds: number, onScreen?: number) =>
    shoutAt(seconds, voice, onScreen);
  return animalTracks(animal, {
    shout,
    towards: voice.towards,
    backsOff,
    placeAt: (seconds, onScreen) => ({
      x,
      y: y + 2.6 * shout(seconds, onScreen),
      z,
      turn,
      size: sizeBetween(seconds, -0.06, gone),
    }),
    // In the silence, it stares at him; then at what he serves
    lookAt: (seconds, onScreen) =>
      -Math.sign(x) *
      (0.6 * progress(seconds, SILENCE, STARED_AT, 'snap') -
        0.8 * looksAway(onScreen) +
        0.15 * progress(seconds, SERVES, SERVES + 0.15)),
  });
}

const HEN_VOICE: Voice = { every: 0.36, first: 0.2, towards: -1 };
const HEN_SPOT = { x: 11, z: 8, turn: -0.15 };
/** The top of his head when she lands on it. */
const HEAD_TOP = { x: 0.6, y: 31.6, z: 1.4 };

/** How badly she wants to cluck, from 0 to 1; she lets go as she leaps. */
const itchAt = (seconds: number) =>
  progress(seconds, 1.72, HEN_LEAPS, 'drop') *
  (1 - progress(seconds, HEN_LEAPS, HEN_LEAPS + 0.06));

/** She cannot hold it in; `isUp`: on his head, that carries her. */
function henTracks(isUp: boolean): PropTrack[] {
  const shout = (seconds: number, onScreen?: number) =>
    Math.max(
      shoutAt(seconds, HEN_VOICE, onScreen),
      pulse(seconds, CLUCKS, CLUCKED - CLUCKS),
    );
  const flutter = (seconds: number, onScreen: number) =>
    Math.max(
      shout(seconds, onScreen) * 0.5,
      0.25 * itchAt(seconds),
      arc(seconds, HEN_LEAPS - 0.02, HEN_LANDS + 0.1),
    ) *
    (0.75 + 0.25 * Math.sin(onScreen * 60));
  const placeAt: PropTrack['placeAt'] = (seconds, onScreen = seconds) => {
    if (seconds >= HEN_LANDS !== isUp) {
      return null;
    }
    const size = sizeBetween(seconds, -0.06, LEAVES + 0.12);
    if (isUp) {
      return {
        x: 0,
        y: 0.5 + shout(seconds, onScreen),
        z: 0,
        turn: -0.1,
        size,
      };
    }
    const part = progress(seconds, HEN_LEAPS, HEN_LANDS, 'linear');
    const itch = itchAt(seconds);
    return {
      x:
        HEN_SPOT.x +
        (HEAD_TOP.x - HEN_SPOT.x) * part +
        Math.sin(onScreen * 75) * 0.8 * itch,
      y:
        HEAD_TOP.y * part +
        arc(seconds, HEN_LEAPS, HEN_LANDS) * 13 +
        2.4 * shout(seconds, onScreen),
      z: HEN_SPOT.z + (HEAD_TOP.z - HEN_SPOT.z) * part,
      turn: HEN_SPOT.turn + 0.35 * part,
      // She swells with it
      size: size * (1 + 0.16 * itch),
    };
  };
  const holder = isUp ? 'head' : undefined;
  const wings = [-1, 1].map((side): PropTrack => ({
    model: HEN_WING,
    on: holder,
    placeAt: (seconds, onScreen = seconds) => {
      const base = placeAt(seconds, onScreen);
      return (
        base &&
        on(base, [side * 3.5, 6, 0], {
          spin: side * 2.1 * flutter(seconds, onScreen),
        })
      );
    },
  }));
  return [
    ...animalTracks(HEN, {
      placeAt,
      shout,
      holder,
      towards: isUp ? 0 : HEN_VOICE.towards,
      lookAt: (seconds, onScreen) =>
        isUp
          ? 0.6 * pulse(onScreen, HEN_TWITCHES, 0.18)
          : -0.6 * progress(seconds, SILENCE, STARED_AT, 'snap'),
      isStraining: (seconds) => itchAt(seconds) > 0.12,
    }),
    ...wings,
  ];
}

/** Once to the left, once to the right; then not a move until the noise is back. */
const lickAt = (onScreen: number) => {
  if (onScreen < LICKS || (onScreen > LICKED && onScreen < CHOIR_STARTS)) {
    return 0;
  }
  const since = onScreen - (onScreen < CHOIR_STARTS ? LICKS : CHOIR_STARTS);
  return Math.sin((since / (LICKED - LICKS)) * 2 * Math.PI);
};

const CAT_SPOT = { x: 12, y: 0, z: 10, turn: -0.45 };

/** From La Ronronnerie: it cannot take its eyes off the cake, then enjoys it while the farm shouts. */
function catTracks(): PropTrack[] {
  const happy = (seconds: number) =>
    progress(seconds, CAT_SITS, CHOIR, 'linear');
  const placeAt = (seconds: number): PropPlace => ({
    ...CAT_SPOT,
    y: arc(seconds, CAT_COMES, CAT_SITS) * 5,
    size: sizeBetween(seconds, CAT_COMES, LEAVES + 0.1),
  });
  const headAt = (seconds: number, onScreen = seconds) =>
    on(placeAt(seconds), CAT.neck, {
      turn: -0.3 * (1 - happy(seconds)),
      roll: -0.32 + 0.2 * happy(seconds),
      spin: 0.16 * happy(seconds) * Math.sin(onScreen * 11),
      shade: happy(seconds),
    });
  return [
    { model: CAT.body, placeAt },
    { model: CAT.head, placeAt: headAt },
    {
      model: CAT.mouth,
      placeAt: (seconds, onScreen = CLOCK.screenAt(seconds)) => {
        const [right, up, front] = CAT.lips;
        const lick = lickAt(onScreen);
        return on(headAt(seconds, onScreen), [right + 1.2 * lick, up, front], {
          size: Math.min(1, 1.4 * Math.abs(lick)),
        });
      },
    },
    {
      model: CAT_TAIL,
      placeAt: (seconds, onScreen = seconds) =>
        on(placeAt(seconds), [3, 1, -3], {
          spin: -0.25 + 0.3 * Math.sin(onScreen * 8),
        }),
    },
  ];
}

/**
 * In Season 8, Xevilior runs the « Ferme Tagueule » at the spawn: hens, sheep, pigs and cows (place
 * s8-ferme-tagueule). On 4 July 2024, it supplies the pies and the cakes of La Ronronnerie, the first cat café of
 * Litopia (event c321). The archive does not say where that name comes from: the hush is our own joke.
 */
export const STORY: CharacterStory = {
  aura: FEATHERS,
  animation: {
    caption: 'Sa Ferme Tagueule régale le bar à chats, 2024',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: FRAMES,
    props: [
      ...neighbour(
        COW,
        { x: -18, z: 4, turn: 0.15 },
        { every: 0.8, first: 0.12, towards: 1.1 },
        LEAVES,
      ),
      ...neighbour(
        PIG,
        { x: 15, y: 6, z: -11, turn: -0.1 },
        { every: 0.5, first: 0.14, towards: -1.1 },
        LEAVES + 0.03,
        {
          // Not me! And as soon as his back is turned, it peeps at him again
          looksAway: (onScreen) =>
            progress(onScreen, PIG_LOOKS_AWAY, PIG_LOOKS_AWAY + 0.15) -
            progress(onScreen, PIG_LOOKS_BACK, PIG_LOOKS_BACK + 0.2),
        },
      ),
      ...neighbour(
        SHEEP,
        { x: -14, y: 6, z: -15, turn: 0.1 },
        { every: 0.62, first: 0.16, towards: 0.5 },
        LEAVES + 0.06,
        {
          // Nose to nose: far too close
          backsOff: (onScreen) =>
            progress(onScreen, SHEEP_BACKS_OFF, SHEEP_BACKS_OFF + 0.14) -
            progress(onScreen, PIG_LOOKS_AWAY, PIG_LOOKS_AWAY + 0.3),
        },
      ),
      ...henTracks(false),
      ...henTracks(true),
      ...catTracks(),
      ...[-14, 15].map((x) =>
        standing(
          HAY,
          { from: -0.06, to: LEAVES + 0.09 },
          { x, y: 0, z: x < 0 ? -15.5 : -11.5, turn: x < 0 ? 0.1 : -0.1 },
        ),
      ),
      carried(FINGER, 'right-hand', { from: 1.06, to: SPINS }),
      {
        model: CAKE,
        placeAt: (seconds) => {
          const up = progress(seconds, SERVES, SERVES + 0.18);
          return {
            x: -1.2,
            // On his hands, even when he jumps
            y: 17 + up + (seconds > SERVES ? poseAt(FRAMES, seconds).y : 0),
            z: 11.5,
            turn: -0.12,
            roll: 0.22,
            size: 0.74 * sizeBetween(seconds, SERVES - 0.06, LEAVES + 0.06),
          };
        },
      },
    ],
    bursts: [
      { at: HUSH, kind: 'dust', count: 10, from: [0, 1, -3], width: 20 },
      { at: HEN_LEAPS, kind: FEATHERS, count: 4, from: [11, 5, 8], width: 6 },
      // Behind her: both faces are to be seen
      { at: HEN_LANDS, kind: FEATHERS, count: 9, from: [0, 38, -7], width: 24 },
      {
        at: CHOIR,
        until: 3.7,
        kind: HEARTS,
        count: 4,
        from: [21, 13, 11],
        width: 5,
      },
      {
        at: SERVES,
        // The last ones have gone before the silence
        until: 3.2,
        kind: 'gold',
        count: 18,
        // Behind him: nothing hides his face
        from: [0, 32, -8],
        width: 24,
      },
    ],
    shocks: [HUSH],
  },
};
