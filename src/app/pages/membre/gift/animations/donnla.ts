import {
  type Ease,
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { ParticleKind } from '../../../../characters/animation/particles';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  type Point,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import { leftHandOf } from './donnla-hand';
import {
  CARD,
  HALO,
  HEAD,
  JAW,
  JAW_HINGE,
  neckPart,
  PAWS,
  REPTILE_HAND,
  SCALES,
  TAIL_PART_LENGTH,
  tailPart,
  TOWER,
  TOWER_HEIGHT,
} from './donnla-props';

/** Each call to the crowd brings the prophet higher, behind his back. */
export const CALLS = [0.42, 0.92, 1.32] as const;
/** The prophet is up, with his halo: the pope is the only one who does not know. */
const RISEN = CALLS[2] + 0.22;
const JAWS_OPEN = 1.66;
export const BITE = 1.8;
const FROZEN = BITE + 0.13;
/** He looks over his shoulder at last. */
const RECOGNIZED = 2.06;
const CHANGE = 2.18;
const REPTILE = 2.44;
/** They nod to each other, as raptors do. */
export const NODS = [2.6, 2.82, 3.04] as const;
const SNAP = 3.26;
const SEEN = 3.4;
const STARING = SEEN + 0.13;
export const CAUGHT = 3.88;
const STRAIGHT = CAUGHT + 0.1;
/** Towards the other one: does it work? */
const GLANCING = CAUGHT + 0.32;
export const LEAVING = 4.41;
const SECONDS = 4.76;

const PULPIT = 11.5;
const TOWER_X = -18.5;
const TOWER_Z = -3;

// --- The pope: his human side towards the visitor while he preaches, his green one afterwards

const PREACHING: DrawnPose = {
  x: PULPIT,
  turn: 0.75,
  head: [-0.12, 0.15, 0],
  leftArm: [-2.05, 0.1],
  rightArm: [-0.5, -1.2],
  rightLeg: [-0.12, -0.12],
  leftLeg: [0.2, 0.12],
  bend: -0.05,
};
const LOW: DrawnPose = {
  ...PREACHING,
  leftArm: [-1.9, 0.1],
  rightArm: [-0.7, -0.5],
  bend: 0.22,
  head: [-0.1, 0.1, 0.1],
};
const HIGH: DrawnPose = {
  ...PREACHING,
  leftArm: [-2.2, 0.1],
  rightArm: [-0.35, -2.4],
  bend: -0.14,
  head: [-0.14, 0.2, -0.1],
  y: 2.5,
};
/** His hand above his eyes, and the card lower, to see over it: is anybody coming? */
const LISTENING: DrawnPose = {
  ...PREACHING,
  leftArm: [-1.2, 0.3],
  rightArm: [-3.02, 0.02],
  bend: 0.14,
  head: [0.02, -0.4, 0.22],
};
/** He stretches his neck: there, perhaps? */
const SQUINTING: DrawnPose = {
  ...LISTENING,
  turn: 0.85,
  rightArm: [-2.98, 0],
  bend: 0.24,
  head: [-0.14, 0.2, 0.1],
};
const OTHER_SIDE: DrawnPose = {
  ...LISTENING,
  turn: 0.3,
  bend: 0.1,
  head: [-0.06, -0.75, -0.06],
};
/** Nobody: his head goes down, his hand is still above his eyes. */
const NOBODY: DrawnPose = {
  ...OTHER_SIDE,
  leftArm: [-1.1, 0.3],
  rightArm: [-2.9, 0.02],
  bend: 0.18,
  head: [0.3, -0.25, 0.16],
};
/** Then his arm falls: he gives up looking. */
const LET_DOWN: DrawnPose = {
  ...NOBODY,
  leftArm: [-0.95, 0.3],
  rightArm: [-0.15, -0.12],
  bend: 0.28,
  head: [0.38, 0.05, -0.08],
};
/** He turns back to his crowd in the air: his feet never slide. */
const LOW_AGAIN: DrawnPose = { ...LOW, turn: OTHER_SIDE.turn };
/** The second time, he leans out further: they must be over there. */
const PEERING: DrawnPose = {
  ...LISTENING,
  bend: 0.3,
  head: [-0.2, -0.25, 0.1],
};
const PEERING_FURTHER: DrawnPose = {
  ...PEERING,
  turn: 0.85,
  rightArm: [-2.98, 0],
  bend: 0.42,
  head: [-0.4, 0.2, -0.08],
};
/** He takes it for an answer from heaven. */
const BLISSFUL: DrawnPose = {
  ...HIGH,
  y: 0,
  rightArm: [-0.35, -2],
  head: [-0.4, 0.35, 0.15],
};
const STARTLED: DrawnPose = {
  ...PREACHING,
  leftArm: [-2.05, 0.1],
  rightArm: [-0.7, -1.1],
  rightLeg: [-0.25, -0.22],
  leftLeg: [-0.25, 0.22],
  bend: 0.16,
  head: [0.05, -0.1, 0],
};

const LOOKING_BACK: DrawnPose = {
  ...STARTLED,
  turn: 0,
  rightArm: [-0.4, -0.7],
  bend: 0.02,
  head: [-0.25, -1.2, 0],
};
/** His eyes go first, his feet follow. */
const TURNING_BACK: DrawnPose = {
  ...STARTLED,
  turn: 0.5,
  y: 1.2,
  rightArm: [-0.6, -0.95],
  bend: 0.08,
  head: [-0.05, -0.75, 0],
};

/** After a whole turn on himself. */
const TURNS = -1;
const PROWLING: DrawnPose = turned(
  {
    x: PULPIT + 2,
    turn: -1.15,
    bend: 0.5,
    head: [-0.4, 0.4, 0],
    rightArm: [-1.25, 0.12],
    leftArm: [-1.25, -0.12],
    rightLeg: [0.35, 0],
    leftLeg: [-0.35, 0],
  },
  TURNS,
);
const NODDING: DrawnPose = {
  ...PROWLING,
  x: PULPIT + 0.5,
  bend: 0.72,
  head: [-0.65, 0.4, 0],
  rightArm: [-1.5, 0.12],
  leftArm: [-1.5, -0.12],
};
const SPOTTED: DrawnPose = {
  ...PROWLING,
  x: PULPIT + 1,
  bend: 0.42,
  head: [-0.3, 0.98, 0.05],
  rightArm: [-1.35, 0.12],
  leftArm: [-1.1, -0.12],
  rightLeg: [0.1, 0],
  leftLeg: [-0.95, 0],
};
const INNOCENT: DrawnPose = turned(
  {
    x: PULPIT,
    turn: 0,
    head: [0, 0, 0.12],
    leftArm: [-2.05, 0.02],
    rightArm: [-0.25, -1.95],
    rightLeg: [0, -0.14],
    leftLeg: [0, 0.14],
  },
  TURNS,
);

const AFTER_ONE_TURN: DrawnPose = { turn: TURNS * 2 * Math.PI };
/** He gathers himself before the hop. */
const STEPPING_DOWN: DrawnPose = {
  ...INNOCENT,
  leftArm: [-1.3, 0.2],
  rightArm: [-0.2, -0.8],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.2],
  bend: 0.2,
  head: [0.1, 0, 0],
};
/** Towards the prophet, without moving the card: does it work? */
const PEEKING: DrawnPose = {
  ...INNOCENT,
  bend: 0.07,
  rightArm: [-0.4, -1.7],
  head: [0.05, -0.6, 0],
};

function call(at: number, low = LOW): Keyframe[] {
  return [
    { at: at - 0.08, pose: low },
    { at: at + 0.06, pose: HIGH, ease: 'snap' },
    { at: at + 0.18, pose: { ...HIGH, y: 0, bend: -0.12 }, ease: 'drop' },
  ];
}

/** The foot that is in front of him when they snap their jaws. */
const LAST_STEP: DrawnPose = { rightLeg: [-0.45, 0], leftLeg: [0.45, 0] };

function nod(at: number, rank: number): Keyframe[] {
  const side = rank % 2 === 0 ? 1 : -1;
  const legs: DrawnPose = {
    rightLeg: [-0.45 * side, 0],
    leftLeg: [0.45 * side, 0],
  };
  return [
    // He changes feet in the air
    { at: at - 0.13, pose: { ...PROWLING, y: 2 } },
    { at: at - 0.08, pose: { ...PROWLING, ...legs }, ease: 'drop' },
    { at, pose: { ...NODDING, ...legs }, ease: 'snap' },
  ];
}

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...HIGH, y: 4 }, ease: 'snap' },
  { at: 0.24, pose: { ...PREACHING, bend: 0.06 }, ease: 'drop' },
  ...call(CALLS[0]),
  { at: CALLS[0] + 0.24, pose: LISTENING },
  { at: CALLS[0] + 0.28, pose: SQUINTING },
  // One light hop, to turn the other way
  {
    at: CALLS[0] + 0.3,
    pose: {
      ...OTHER_SIDE,
      turn: 0.7,
      y: 1,
      rightLeg: [-0.3, -0.12],
      head: [-0.1, -0.3, 0],
    },
    ease: 'drop',
  },
  { at: CALLS[0] + 0.32, pose: OTHER_SIDE, ease: 'snap' },
  { at: CALLS[0] + 0.36, pose: NOBODY },
  { at: CALLS[0] + 0.39, pose: LET_DOWN, ease: 'drop' },
  ...call(CALLS[1], LOW_AGAIN),
  { at: CALLS[1] + 0.23, pose: PEERING },
  { at: CALLS[1] + 0.27, pose: PEERING_FURTHER },
  ...call(CALLS[2]),
  { at: RISEN, pose: { ...HIGH, y: 0, bend: -0.16 } },
  { at: JAWS_OPEN, pose: BLISSFUL },
  // He hears it, then he jumps
  { at: BITE, pose: BLISSFUL },
  { at: BITE + 0.07, pose: { ...STARTLED, y: 3.5 }, ease: 'snap' },
  { at: FROZEN, pose: STARTLED, ease: 'drop' },
  { at: FROZEN + 0.05, pose: TURNING_BACK, ease: 'drop' },
  { at: RECOGNIZED, pose: LOOKING_BACK, ease: 'snap' },
  {
    at: CHANGE,
    pose: { ...LOOKING_BACK, bend: 0.3, leftArm: [-1.9, 0.1] },
  },
  {
    at: (CHANGE + REPTILE) / 2,
    pose: {
      ...PROWLING,
      turn: -3.6,
      y: 5,
      bend: 0.1,
      rightArm: [-0.4, -0.9],
      leftArm: [-0.4, 0.9],
    },
    ease: 'linear',
  },
  { at: REPTILE, pose: PROWLING, ease: 'linear' },
  ...NODS.flatMap(nod),
  {
    at: SNAP - 0.09,
    pose: { ...PROWLING, ...LAST_STEP, bend: 0.3, head: [-0.65, 0.4, 0] },
  },
  {
    at: SNAP,
    pose: { ...NODDING, ...LAST_STEP, head: [-0.25, 0.4, 0] },
    ease: 'drop',
  },
  // One little hop towards the visitor
  { at: SEEN - 0.07, pose: { ...PROWLING, y: 1.5 } },
  { at: SEEN, pose: { ...SPOTTED, head: [-0.25, 0.4, 0] }, ease: 'drop' },
  { at: STARING, pose: SPOTTED },
  { at: CAUGHT - 0.12, pose: SPOTTED },
  { at: CAUGHT, pose: { ...INNOCENT, y: 2 }, ease: 'snap' },
  { at: STRAIGHT, pose: INNOCENT, ease: 'drop' },
  { at: CAUGHT + 0.2, pose: INNOCENT },
  { at: GLANCING, pose: PEEKING },
  { at: LEAVING, pose: { ...INNOCENT, head: [-0.12, 0, -0.1] } },
  // Off his pulpit in one hop
  { at: LEAVING + 0.07, pose: STEPPING_DOWN },
  {
    at: LEAVING + 0.16,
    pose: { ...STEPPING_DOWN, x: 5, y: 3.5, bend: 0.05 },
    ease: 'linear',
  },
  {
    at: LEAVING + 0.24,
    pose: { ...AFTER_ONE_TURN, bend: 0.16, head: [0.12, 0, 0] },
    ease: 'linear',
  },
  { at: SECONDS, pose: AFTER_ONE_TURN },
];

// --- The prophet

type Step = readonly [at: number, value: number, ease?: Ease];

/** The value at that second, from one step to the next. */
function follow(steps: readonly Step[], seconds: number): number {
  return steps.reduce((value, [at, target, ease], rank) => {
    const from = rank === 0 ? at - 1 : steps[rank - 1][0];
    return mix(value, target, progress(seconds, from, at, ease));
  }, steps[0][1]);
}

/** The height of the top of his neck: in the tower, muzzle up, then above everybody. */
const HEIGHT: readonly Step[] = [
  [CALLS[0], 2],
  [CALLS[0] + 0.12, 11, 'snap'],
  [CALLS[1], 10],
  [CALLS[1] + 0.12, 20, 'snap'],
  [CALLS[2], 19],
  [CALLS[2] + 0.14, 32, 'snap'],
  [RISEN, 32],
  [JAWS_OPEN, 34],
  [BITE, 30, 'drop'],
  [CHANGE, 32],
  [LEAVING - 0.02, 31],
  [LEAVING + 0.16, 2, 'drop'],
];
const PITCH: readonly Step[] = [
  [CALLS[0], -1.45],
  [CALLS[1], -1.3],
  [CALLS[1] + 0.12, -0.5, 'snap'],
  [CALLS[2], -0.35],
  [CALLS[2] + 0.14, 0, 'snap'],
  [RISEN, 0],
  [JAWS_OPEN, -0.4],
  [BITE, 0.2, 'drop'],
  [CHANGE, 0.08],
  [SNAP - 0.09, -0.25],
  [SNAP, 0.25, 'drop'],
  [SEEN, 0.05],
  [LEAVING - 0.02, 0.05],
  [LEAVING + 0.12, -1.45],
];
const JAW_OPENING: readonly Step[] = [
  [RISEN, 0.05],
  [JAWS_OPEN, 0.75],
  [BITE, 0, 'drop'],
  [SNAP - 0.2, 0],
  [SNAP - 0.09, 0.6],
  [SNAP, 0, 'drop'],
  [CAUGHT, 0],
  [CAUGHT + 0.12, 0.2],
];
/** Towards the pope, then towards the visitor. */
const LOOK: readonly Step[] = [
  [SEEN, 1.05],
  [STARING, 0.42],
];
const TILT: readonly Step[] = [
  [CAUGHT, 0],
  [CAUGHT + 0.14, 0.26, 'snap'],
];
const HALO_HOP: readonly Step[] = [
  [BITE, 0],
  [BITE + 0.06, 4],
  [FROZEN, 0, 'drop'],
];
const HALO_TILT: readonly Step[] = [
  [BITE, 0],
  [FROZEN, -0.28, 'snap'],
];

const NECK_PARTS = 5;
const NECK_TURN = 0.75;
const FLOOR = 1;

function nodding(seconds: number): number {
  return Math.max(...[...NODS, SNAP].map((at) => pulse(seconds, at, 0.09)));
}

/** Up and down with his breath, that he holds when he is seen. */
function breath(seconds: number, onScreen: number): number {
  const held =
    progress(seconds, SEEN, SEEN + 0.1) -
    progress(seconds, CAUGHT, CAUGHT + 0.2);
  return Math.sin(onScreen * 4) * 0.6 * (1 - held);
}

/** Where a point of his head is: from the top of his neck, before he turns and nods. */
function onHead(
  seconds: number,
  onScreen: number,
  up: number,
  front: number,
): PropPlace {
  const roll = follow(PITCH, seconds) + nodding(seconds) * 0.12;
  const turn = follow(LOOK, seconds);
  const forward = up * Math.sin(roll) + front * Math.cos(roll);
  const top = neckAt(seconds, onScreen, 1);
  return {
    x: top.x + forward * Math.sin(turn),
    y: top.y + up * Math.cos(roll) - front * Math.sin(roll),
    z: top.z + forward * Math.cos(turn),
    turn,
    roll,
    spin: follow(TILT, seconds),
  };
}

/** From the bottom of his neck (0) to its top (1): it bends forward when he nods. */
function neckAt(seconds: number, onScreen: number, part: number) {
  const nod = nodding(seconds);
  const height =
    follow(HEIGHT, seconds) - nod * 2.5 + breath(seconds, onScreen);
  const reach =
    (progress(seconds, CALLS[2], CALLS[2] + 0.2) * 1.5 +
      nod * 3.2 -
      Math.sin(follow(PITCH, seconds)) * 3) *
    part ** 2;
  return {
    x: TOWER_X + reach * Math.sin(NECK_TURN),
    y: mix(FLOOR, height, part),
    z: TOWER_Z + reach * Math.cos(NECK_TURN) * 0.5,
  };
}

const isOut = (seconds: number) =>
  seconds > CALLS[0] - 0.05 && seconds < LEAVING + 0.16;

function ofProphet(
  model: PropTrack['model'],
  placeAt: (seconds: number, onScreen: number) => PropPlace,
): PropTrack {
  return {
    model,
    placeAt: (seconds, onScreen = seconds) =>
      isOut(seconds) ? placeAt(seconds, onScreen) : null,
  };
}

const PROPHET: readonly PropTrack[] = [
  standing(
    TOWER,
    { from: 0.02, to: SECONDS - 0.04 },
    { x: TOWER_X, y: 0, z: TOWER_Z, turn: 0.18 },
  ),
  ofProphet(HEAD, (seconds, onScreen) => onHead(seconds, onScreen, 0, 0)),
  ofProphet(JAW, (seconds, onScreen) => {
    const place = onHead(seconds, onScreen, JAW_HINGE.up, JAW_HINGE.front);
    return {
      ...place,
      roll: (place.roll ?? 0) + follow(JAW_OPENING, seconds),
    };
  }),
  {
    model: HALO,
    placeAt: (seconds, onScreen = seconds) => {
      const place = onHead(
        seconds,
        onScreen,
        12 + follow(HALO_HOP, seconds),
        1,
      );
      // It is a little late when he leaves
      const y = Math.max(
        place.y,
        40 * (1 - progress(seconds, LEAVING + 0.15, LEAVING + 0.25)),
      );
      return {
        ...place,
        y: seconds > LEAVING ? y : place.y,
        spin: (place.spin ?? 0) + follow(HALO_TILT, seconds),
        size: sizeBetween(seconds, CALLS[2] + 0.08, SECONDS - 0.05),
      };
    },
  },
  ...Array.from({ length: NECK_PARTS }, (_, rank) =>
    ofProphet(neckPart(rank), (seconds, onScreen) => ({
      ...neckAt(seconds, onScreen, rank / NECK_PARTS),
      turn: NECK_TURN,
    })),
  ),
  {
    model: PAWS,
    placeAt: (seconds) => ({
      x: TOWER_X + 1.4,
      y: TOWER_HEIGHT,
      z: TOWER_Z + 6.5,
      turn: 0.18,
      size: sizeBetween(seconds, CALLS[2], LEAVING + 0.12),
    }),
  },
];

// --- The card, always turned towards the visitor

const leftHandAt = (seconds: number) => leftHandOf(poseAt(FRAMES, seconds));

const THROWN = CHANGE + 0.02;
/** Before he stops: nothing hangs in the air while he waits. */
const GONE = REPTILE - 0.02;
const BACK = CAUGHT - 0.3;
/** Over the green half of his face, and only that one. */
const MASK: Point = [PULPIT + 6.3, 31, 9.5];
const ABOVE = 52;
/** Lower: on a phone, the plaque is just above. */
const BACK_FROM = 39;
/** From his fist to the middle of the card. */
const CARD_UP = 4.5;
const CARD_FRONT = 5;

function cardAt(seconds: number): PropPlace | null {
  if (seconds < THROWN) {
    const [x, y, z] = leftHandAt(seconds);
    const near = 1.35 * pulse(seconds, 0.26, 0.2);
    return {
      x,
      y: y + CARD_UP,
      z: z + CARD_FRONT + near,
      size: sizeBetween(seconds, 0, SECONDS) + near * 0.15,
    };
  }
  if (seconds < GONE) {
    const [x, y, z] = leftHandAt(THROWN);
    const part = progress(seconds, THROWN, GONE, 'linear');
    return {
      x,
      y: mix(y + CARD_UP, ABOVE, 1 - (1 - part) ** 2),
      z: z + CARD_FRONT,
      turn: part * 6,
      size: 1 - part ** 3,
    };
  }
  const part = progress(seconds, BACK, CAUGHT, 'drop');
  // Once it is there, it goes where his hand goes
  const held = leftHandAt(STRAIGHT);
  const hand = leftHandAt(Math.max(seconds, STRAIGHT));
  return {
    x: MASK[0] + hand[0] - held[0],
    y: mix(BACK_FROM, MASK[1], part) + hand[1] - held[1],
    z: MASK[2] + hand[2] - held[2],
    turn: (1 - part) * 7,
    size: sizeBetween(seconds, BACK, SECONDS - 0.04) * 0.96,
  };
}

// --- The tail: a wave runs along it

const TAIL_PARTS = 4;
const TAIL_SHOWN = { from: (CHANGE + REPTILE) / 2, to: CAUGHT + 0.07 };

function tailAt(seconds: number, onScreen: number, rank: number): PropPlace {
  const isStill = progress(seconds, SEEN, SEEN + 0.1);
  let [x, y, z] = [0, 1, -1.8];
  let turn = 0;
  let roll = 0.35;
  for (let part = 0; part <= rank; part++) {
    if (part > 0) {
      const back = TAIL_PART_LENGTH * Math.cos(roll);
      x -= back * Math.sin(turn);
      y += TAIL_PART_LENGTH * Math.sin(roll);
      z -= back * Math.cos(turn);
    }
    turn += Math.sin(onScreen * 9 - part * 0.9) * 0.24 * (1 - isStill);
    roll += part === 0 ? 0 : -0.22 + isStill * 0.5;
  }
  return { x, y, z, turn, roll };
}

const TAIL: readonly PropTrack[] = Array.from(
  { length: TAIL_PARTS },
  (_, rank) => ({
    model: tailPart(rank),
    on: 'waist',
    placeAt: (seconds, onScreen = seconds) => ({
      ...tailAt(seconds, onScreen, rank),
      size: sizeBetween(seconds, TAIL_SHOWN.from, TAIL_SHOWN.to),
    }),
  }),
);

// --- What flies

const SCALE: ParticleKind = {
  shapes: ['pebble', 'shard'],
  colors: SCALES,
  size: [3.5, 6],
  life: [0.5, 1],
  speed: [34, 66],
  spread: 1.3,
  gravity: 110,
  wander: 2,
};
/** Two jaws at the same time. */
const CLACK: ParticleKind = {
  shapes: ['spark'],
  colors: [0xffd34d, 0xffef9f],
  size: [4, 6],
  life: [0.18, 0.32],
  speed: [30, 60],
  spread: Math.PI,
  gravity: 0,
};
/** The red and turquoise ground of Raptor-Topia. */
const GROUND: ParticleKind = {
  shapes: ['pebble', 'smoke'],
  colors: [0xb03a48, 0x2ea39a, 0x7a2430],
  size: [3.5, 6],
  life: [0.4, 0.75],
  speed: [24, 48],
  spread: 1.1,
  gravity: 90,
};

const TIMING: StoryTiming = {
  beats: [
    // He shows the card: the visitor looks at it
    { name: 'shows-the-card', until: 0.24, lasts: 0.28, hold: 0.35 },
    { name: 'breathes-in', until: CALLS[0] - 0.08, lasts: 0.22 },
    { name: 'first-call', until: CALLS[0] + 0.18, lasts: 0.3 },
    // He looks for them on one side, then on the other: never behind him
    { name: 'looks-for-them', until: CALLS[0] + 0.24, lasts: 0.3 },
    { name: 'squints', until: CALLS[0] + 0.28, lasts: 0.45, hold: 0.2 },
    { name: 'other-side', until: CALLS[0] + 0.32, lasts: 0.28, hold: 0.25 },
    { name: 'nobody', until: CALLS[0] + 0.36, lasts: 0.28, hold: 0.3 },
    {
      name: 'lets-his-arm-fall',
      until: CALLS[0] + 0.39,
      lasts: 0.2,
      hold: 0.15,
    },
    { name: 'breathes-in-again', until: CALLS[1] - 0.08, lasts: 0.18 },
    { name: 'second-call', until: CALLS[1] + 0.18, lasts: 0.3 },
    { name: 'leans-out', until: CALLS[1] + 0.23, lasts: 0.28 },
    { name: 'still-nobody', until: CALLS[1] + 0.27, lasts: 0.45, hold: 0.15 },
    { name: 'gathers', until: CALLS[2] - 0.08, lasts: 0.2, hold: 0.1 },
    { name: 'the-prophet-is-up', until: RISEN, lasts: 0.42, hold: 0.15 },
    { name: 'opens-his-jaws', until: JAWS_OPEN, lasts: 0.45, hold: 0.35 },
    { name: 'clack', until: BITE, lasts: 0.12 },
    { name: 'freezes', until: FROZEN, lasts: 0.2, hold: 0.35 },
    { name: 'looks-back', until: RECOGNIZED, lasts: 0.32, hold: 0.4 },
    { name: 'ducks', until: CHANGE, lasts: 0.18, hold: 0.1 },
    { name: 'changes', until: REPTILE, lasts: 0.4, hold: 0.25 },
    { name: 'greets', until: NODS[0], lasts: 0.24, hold: 0.2 },
    { name: 'nods', until: NODS[2], lasts: 0.5 },
    { name: 'jaws-wide', until: SNAP - 0.09, lasts: 0.22, hold: 0.12 },
    { name: 'snaps', until: SNAP, lasts: 0.1, hold: 0.1 },
    { name: 'savours', until: SEEN, lasts: 0.25 },
    { name: 'is-seen', until: STARING, lasts: 0.18, hold: 0.4 },
    { name: 'takes-cover', until: CAUGHT, lasts: 0.38 },
    { name: 'stands-straight', until: STRAIGHT, lasts: 0.12 },
    { name: 'innocent', until: CAUGHT + 0.2, lasts: 0.12, hold: 0.5 },
    { name: 'does-it-work', until: GLANCING, lasts: 0.2, hold: 0.35 },
    { name: 'so-innocent', until: LEAVING, lasts: 0.22 },
    { name: 'leaves', until: SECONDS, lasts: 0.55 },
  ],
};

/**
 * On 31 October 2020, the great pope of Raptor Jesus calls the whole server: « REJOIGNEZ RAPTOR JESUS »
 * (fiche c162). He holds the card of the prophet that he posted that evening. The tower is one of those that
 * guard Raptor-Topia, his « base de reptiliens » (fiche c149): half of his own face is a reptile's.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: '« REJOIGNEZ RAPTOR JESUS », Halloween 2020',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: FRAMES,
    props: [
      ...PROPHET,
      { model: CARD, placeAt: cardAt },
      ...TAIL,
      carried(REPTILE_HAND, 'right-hand', TAIL_SHOWN),
      carried(REPTILE_HAND, 'left-hand', TAIL_SHOWN),
    ],
    bursts: [
      ...CALLS.map((at) => ({
        at: at + 0.04,
        kind: GROUND,
        count: 9,
        from: [TOWER_X, TOWER_HEIGHT, TOWER_Z - 5] as const,
        width: 15,
      })),
      {
        at: BITE,
        kind: 'gold',
        count: 12,
        // From behind his head: nothing hides his jaws
        from: [TOWER_X, 34, TOWER_Z - 10],
        width: 12,
      },
      {
        at: (CHANGE + REPTILE) / 2,
        kind: SCALE,
        count: 26,
        from: [PULPIT + 4, 18, 6],
        width: 12,
      },
      ...NODS.map((at) => ({
        at,
        kind: 'dust' as const,
        count: 4,
        from: [PULPIT + 2, 1, 4] as const,
        width: 8,
      })),
      {
        at: SNAP,
        kind: CLACK,
        count: 8,
        from: [TOWER_X + 18, 27, 5],
        width: 4,
      },
      {
        at: CAUGHT + 0.1,
        until: CAUGHT + 0.35,
        kind: { ...SCALE, speed: [2, 10], gravity: 45 },
        count: 4,
        from: [PULPIT + 8, 21, 10],
        width: 5,
      },
    ],
    shocks: [BITE],
  },
};
