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
const CALLS = [0.42, 0.72, 1.02] as const;
const BITE = 1.42;
const CHANGE = 1.62;
const REPTILE = 1.88;
/** They nod to each other, as raptors do. */
const NODS = [2.02, 2.24, 2.46] as const;
const SNAP = 2.7;
const SEEN = 2.84;
const CAUGHT = 3.32;
const LEAVING = 3.85;
const SECONDS = 4.2;

const PULPIT = 13.5;
const TOWER_X = -18;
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
const STARTLED: DrawnPose = {
  ...PREACHING,
  leftArm: [-2.05, 0.1],
  rightArm: [-0.7, -1.1],
  rightLeg: [-0.25, -0.22],
  leftLeg: [-0.25, 0.22],
  bend: 0.16,
  head: [0.05, -0.1, 0],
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
  y: 1,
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

function call(at: number): Keyframe[] {
  return [
    { at: at - 0.08, pose: LOW },
    { at: at + 0.06, pose: HIGH, ease: 'snap' },
    { at: at + 0.18, pose: { ...HIGH, y: 0, bend: -0.12 }, ease: 'drop' },
  ];
}

function nod(at: number, rank: number): Keyframe[] {
  const side = rank % 2 === 0 ? 1 : -1;
  const legs: DrawnPose = {
    rightLeg: [-0.45 * side, 0],
    leftLeg: [0.45 * side, 0],
  };
  return [
    { at: at - 0.08, pose: { ...PROWLING, ...legs } },
    { at, pose: { ...NODDING, ...legs }, ease: 'snap' },
  ];
}

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...HIGH, y: 4 }, ease: 'snap' },
  { at: 0.24, pose: { ...PREACHING, bend: 0.06 }, ease: 'drop' },
  ...CALLS.flatMap(call),
  { at: BITE - 0.04, pose: HIGH },
  { at: BITE + 0.06, pose: { ...STARTLED, y: 3.5 }, ease: 'snap' },
  { at: BITE + 0.13, pose: STARTLED, ease: 'drop' },
  { at: CHANGE, pose: { ...STARTLED, bend: 0.24, leftArm: [-1.9, 0.1] } },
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
  { at: SNAP - 0.09, pose: { ...PROWLING, bend: 0.3, head: [-0.65, 0.4, 0] } },
  { at: SNAP, pose: { ...NODDING, head: [-0.25, 0.4, 0] }, ease: 'drop' },
  { at: SEEN, pose: { ...SPOTTED, head: [-0.25, 0.4, 0] } },
  { at: SEEN + 0.13, pose: SPOTTED },
  { at: CAUGHT - 0.12, pose: SPOTTED },
  { at: CAUGHT, pose: { ...INNOCENT, y: 2 }, ease: 'snap' },
  { at: CAUGHT + 0.1, pose: INNOCENT, ease: 'drop' },
  { at: LEAVING, pose: { ...INNOCENT, head: [-0.12, 0, -0.1] } },
  { at: SECONDS, pose: { turn: TURNS * 2 * Math.PI } },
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
  [BITE - 0.14, 34],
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
  [BITE - 0.14, -0.4],
  [BITE, 0.2, 'drop'],
  [CHANGE, 0.08],
  [SNAP - 0.09, -0.25],
  [SNAP, 0.25, 'drop'],
  [SEEN, 0.05],
  [LEAVING - 0.02, 0.05],
  [LEAVING + 0.12, -1.45],
];
const JAW_OPENING: readonly Step[] = [
  [CALLS[2], 0.05],
  [BITE - 0.14, 0.75],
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
  [SEEN + 0.13, 0.42],
];
const TILT: readonly Step[] = [
  [CAUGHT, 0],
  [CAUGHT + 0.14, 0.26, 'snap'],
];
const HALO_HOP: readonly Step[] = [
  [BITE, 0],
  [BITE + 0.1, 4],
  [BITE + 0.24, 0, 'drop'],
];
const HALO_TILT: readonly Step[] = [
  [BITE, 0],
  [BITE + 0.24, -0.28, 'snap'],
];

const NECK_PARTS = 5;
const NECK_TURN = 0.75;
const FLOOR = 1;

function nodding(seconds: number): number {
  return Math.max(...[...NODS, SNAP].map((at) => pulse(seconds, at, 0.09)));
}

/** Where a point of his head is: from the top of his neck, before he turns and nods. */
function onHead(seconds: number, up: number, front: number): PropPlace {
  const roll = follow(PITCH, seconds) + nodding(seconds) * 0.12;
  const turn = follow(LOOK, seconds);
  const forward = up * Math.sin(roll) + front * Math.cos(roll);
  const top = neckAt(seconds, 1);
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
function neckAt(seconds: number, part: number) {
  const nod = nodding(seconds);
  const height = follow(HEIGHT, seconds) - nod * 2.5;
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
  placeAt: (seconds: number) => PropPlace,
): PropTrack {
  return {
    model,
    placeAt: (seconds) => (isOut(seconds) ? placeAt(seconds) : null),
  };
}

const PROPHET: readonly PropTrack[] = [
  standing(
    TOWER,
    { from: 0.02, to: SECONDS - 0.04 },
    { x: TOWER_X, y: 0, z: TOWER_Z, turn: 0.18 },
  ),
  ofProphet(HEAD, (seconds) => onHead(seconds, 0, 0)),
  ofProphet(JAW, (seconds) => {
    const place = onHead(seconds, JAW_HINGE.up, JAW_HINGE.front);
    return {
      ...place,
      roll: (place.roll ?? 0) + follow(JAW_OPENING, seconds),
    };
  }),
  {
    model: HALO,
    placeAt: (seconds) => {
      const place = onHead(seconds, 12 + follow(HALO_HOP, seconds), 1);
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
    ofProphet(neckPart(rank), (seconds) => ({
      ...neckAt(seconds, rank / NECK_PARTS),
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

/** Where his left hand is. */
function leftHandAt(seconds: number): Point {
  const { leftArm, bend, turn, x, y, z } = poseAt(FRAMES, seconds);
  const [forward, sideways] = leftArm;
  const aside = 5 + Math.cos(sideways) + 9 * Math.sin(sideways);
  const down = Math.sin(sideways) - 9 * Math.cos(sideways);
  const up = 10 + down * Math.cos(forward);
  const front = down * Math.sin(forward);
  const ahead = up * Math.sin(bend) + front * Math.cos(bend);
  return [
    x + aside * Math.cos(turn) + ahead * Math.sin(turn),
    y + 12 + up * Math.cos(bend) - front * Math.sin(bend),
    z - aside * Math.sin(turn) + ahead * Math.cos(turn),
  ];
}

const THROWN = CHANGE + 0.02;
const GONE = THROWN + 0.42;
const BACK = CAUGHT - 0.3;
/** Over the green half of his face, and only that one. */
const MASK: Point = [PULPIT + 6.3, 31, 9.5];
const ABOVE = 52;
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
      turn: part * 9,
      size: 1 - part ** 3,
    };
  }
  const part = progress(seconds, BACK, CAUGHT, 'drop');
  return {
    x: MASK[0],
    y: mix(ABOVE, MASK[1], part),
    z: MASK[2],
    turn: (1 - part) * 7,
    size: sizeBetween(seconds, BACK, LEAVING + 0.2) * 0.96,
  };
}

// --- The tail: a wave runs along it

const TAIL_PARTS = 4;
const TAIL_SHOWN = { from: (CHANGE + REPTILE) / 2, to: CAUGHT + 0.07 };

function tailAt(seconds: number, rank: number): PropPlace {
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
    turn += Math.sin(seconds * 14 - part * 0.9) * 0.24 * (1 - isStill);
    roll += part === 0 ? 0 : -0.22 + isStill * 0.5;
  }
  return { x, y, z, turn, roll };
}

const TAIL: readonly PropTrack[] = Array.from(
  { length: TAIL_PARTS },
  (_, rank) => ({
    model: tailPart(rank),
    on: 'waist',
    placeAt: (seconds) => ({
      ...tailAt(seconds, rank),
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
        from: [TOWER_X + 10, 31, TOWER_Z + 10],
        width: 5,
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
        from: [0, 27, 5],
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
