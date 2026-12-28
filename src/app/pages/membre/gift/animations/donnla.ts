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
import { pivot } from '../../../../characters/animation/toolbox/steps';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import { type BeatName, during, SECONDS, TIMING } from './donnla-beats';
import {
  CAUGHT_AT,
  chasedAt,
  SEARCHER_X,
  TOWER_X,
  TOWER_Z,
} from './donnla-chase';
import { leftHandOf } from './donnla-hand';
import {
  CARD,
  HAIR,
  HEAD,
  JAW,
  JAW_HINGE,
  REPTILE_HAND,
  SCALES,
  TAIL_PART_LENGTH,
  tailPart,
  TOWER,
  TOWER_HEIGHT,
} from './donnla-props';
import { raptorTracks } from './donnla-raptor';
import { FLASH, SHIP_AND_RAY } from './donnla-ship';

// --- Donnla: his eyes go first, then his chest, then his feet, one after the other

const SHOWING: DrawnPose = {
  turn: 0.1,
  leftArm: [-2.05, 0.15],
  rightArm: [-1.9, 0.75],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  bend: -0.1,
  head: [-0.05, 0.1, -0.08],
};
const READING: DrawnPose = {
  turn: 0.2,
  leftArm: [-1.05, -0.15],
  rightArm: [-0.2, -0.1],
  bend: 0.04,
  head: [0.16, 0.2, 0.05],
};
/** A finger on the drawing: this halo, these teeth. */
const POINTING_AT_IT: DrawnPose = {
  ...READING,
  rightArm: [-1.25, 0.65],
  bend: 0.08,
  head: [0.2, 0.22, -0.12],
};
const EYES_LEFT: DrawnPose = {
  ...READING,
  bend: 0.04,
  head: [0.05, -0.6, 0],
};
const AT_THE_TOWER: DrawnPose = {
  turn: -0.85,
  leftArm: [-0.75, 0.15],
  rightArm: [-0.4, -0.45],
  bend: 0.04,
  head: [-0.05, -0.45, 0],
};
/** On his toes, his neck out. */
const LEANING_OUT: DrawnPose = {
  ...AT_THE_TOWER,
  rightArm: [-0.2, -0.75],
  bend: 0.18,
  head: [-0.25, -0.45, 0.14],
};
/** The fingers in his hair: he was there, though. */
const PUZZLED: DrawnPose = {
  ...AT_THE_TOWER,
  rightArm: [-2.75, 0.1],
  bend: -0.06,
  head: [-0.08, -0.4, -0.28],
};
/** The card right under his nose. */
const CHECKING: DrawnPose = {
  ...READING,
  turn: -0.25,
  leftArm: [-1.3, -0.2],
  rightArm: [-0.5, -0.35],
  bend: 0.08,
  head: [0.14, 0.4, 0.15],
};
/** His hand above his eyes. */
const ON_THE_RIGHT: DrawnPose = {
  turn: 0.85,
  leftArm: [-0.8, 0.25],
  rightArm: [-3, 0.02],
  bend: 0.12,
  head: [0, 0.45, 0],
};
const FURTHER_RIGHT: DrawnPose = {
  ...ON_THE_RIGHT,
  bend: 0.18,
  head: [-0.25, 0.45, -0.14],
};
const SHRUGGING: DrawnPose = {
  ...ON_THE_RIGHT,
  rightArm: [-0.75, -0.75],
  bend: -0.02,
  head: [0.05, 0.4, 0.25],
};
const AT_THE_TOWER_AGAIN: DrawnPose = {
  ...AT_THE_TOWER,
  rightArm: [-0.95, -0.7],
  bend: 0.06,
  head: [-0.05, -0.45, 0.24],
};
const TURNED_RIGHT: DrawnPose = {
  turn: 1,
  leftArm: [-0.85, 0.3],
  rightArm: [-0.5, -0.6],
  bend: 0.08,
  head: [-0.05, 0.35, -0.1],
};
const WHIRLED_LEFT: DrawnPose = {
  turn: -1,
  leftArm: [-0.8, 0.5],
  rightArm: [-0.6, -0.9],
  bend: 0.08,
  head: [-0.05, -0.3, 0.1],
};
const WHIRLED_RIGHT: DrawnPose = {
  ...TURNED_RIGHT,
  leftArm: [-0.8, 0.55],
  rightArm: [-0.6, -0.95],
  bend: 0.12,
};
/** Both heads over the same card. */
const READING_CLOSELY: DrawnPose = {
  turn: 0,
  leftArm: [-1.15, -0.35],
  rightArm: [-1.1, 0.45],
  bend: 0.04,
  head: [0.16, 0.08, 0],
};
const HEAD_TILTED: DrawnPose = {
  ...READING_CLOSELY,
  bend: 0.06,
  head: [0.14, 0.05, 0.32],
};
/** Something breathes on his neck. */
const OVER_ONE_SHOULDER: DrawnPose = {
  ...READING_CLOSELY,
  turn: -0.2,
  rightArm: [-0.5, -0.5],
  bend: -0.04,
  head: [0.05, -1.15, 0.05],
};
const OVER_THE_OTHER: DrawnPose = {
  ...READING_CLOSELY,
  turn: 0.2,
  rightArm: [-0.5, -0.5],
  bend: -0.04,
  head: [0.05, 1.15, -0.05],
};
/** His arms fall, his nose too. */
const GIVING_UP: DrawnPose = {
  turn: 0.15,
  leftArm: [-0.75, -0.1],
  rightArm: [-0.2, -0.03],
  bend: 0.2,
  head: [0.24, 0.12, 0.1],
};
const SIGHING: DrawnPose = {
  ...GIVING_UP,
  bend: 0.08,
  head: [0.1, 0.15, -0.14],
};
const TAPPING: DrawnPose = {
  ...GIVING_UP,
  rightArm: [-1.15, 0.6],
  bend: 0.16,
};
/** Without a thought, he raises his eyes: all of him stops. */
const FACE_TO_FACE: DrawnPose = {
  turn: -0.35,
  leftArm: [-0.85, 0.1],
  rightArm: [-0.45, -0.4],
  bend: -0.06,
  head: [0.02, -0.5, 0],
};
/** It lifts him off the ground. */
const STARTLED: DrawnPose = {
  ...FACE_TO_FACE,
  y: 1.8,
  leftArm: [-1.05, 0.4],
  rightArm: [-0.7, -0.95],
  rightLeg: [-0.1, -0.14],
  leftLeg: [-0.1, 0.14],
  bend: -0.2,
  head: [-0.12, -0.5, 0.06],
};
const ON_THE_CARD: DrawnPose = {
  ...FACE_TO_FACE,
  leftArm: [-1.0, -0.05],
  bend: 0.1,
  lean: -0.05,
  head: [0.16, 0.65, 0.12],
};
const ON_THE_RAPTOR: DrawnPose = {
  ...FACE_TO_FACE,
  leftArm: [-0.9, 0.05],
  bend: 0.06,
  lean: 0.05,
  head: [-0.02, -0.5, -0.12],
};
/** The same halo, the same teeth, the same paw. */
const UNDERSTANDING: DrawnPose = {
  ...FACE_TO_FACE,
  leftArm: [-1.2, 0.35],
  rightArm: [-1.35, -0.55],
  rightLeg: [-0.12, -0.16],
  leftLeg: [-0.05, 0.16],
  bend: -0.2,
  head: [-0.1, -0.5, 0],
};
const LOOKING_UP: DrawnPose = {
  ...UNDERSTANDING,
  turn: -0.35,
  leftArm: [-0.8, 0.35],
  rightArm: [-2.35, -0.35],
  bend: -0.22,
  head: [-0.65, -0.05, 0.08],
};
/** In the ray: his feet leave the ground. */
const LIFTED: DrawnPose = {
  turn: -0.2,
  y: 2,
  leftArm: [-0.4, 1.25],
  rightArm: [-0.4, -1.25],
  rightLeg: [0.1, -0.14],
  leftLeg: [0.25, 0.14],
  bend: -0.24,
  head: [-0.5, 0, 0],
};
const LIFTED_HIGHER: DrawnPose = {
  ...LIFTED,
  y: 2.8,
  turn: 0.05,
  leftArm: [-0.4, 1.5],
  rightArm: [-0.4, -1.5],
  rightLeg: [0.3, -0.14],
  leftLeg: [0, 0.14],
};
const CURLED: DrawnPose = {
  turn: -0.6,
  leftArm: [-1.2, -0.2],
  rightArm: [-1.2, 0.2],
  bend: 0.12,
  head: [0.2, 0, 0],
};

// Then, as raptors stand: his chest forward, his paws in front of him, his tail behind
const RAPTOR: DrawnPose = {
  turn: -0.9,
  leftArm: [-1.25, -0.12],
  rightArm: [-1.25, 0.12],
  rightLeg: [-0.3, -0.06],
  leftLeg: [0.3, 0.06],
  bend: 0.42,
  head: [-0.35, 0.1, 0],
};
const ROARING: DrawnPose = {
  ...RAPTOR,
  leftArm: [-0.9, 0.7],
  rightArm: [-0.9, -0.7],
  bend: 0.08,
  head: [-0.55, 0.2, 0],
};
const ONE_CLAW: DrawnPose = {
  ...RAPTOR,
  turn: -0.1,
  leftArm: [-1.4, 1],
  rightArm: [-0.7, -0.3],
  bend: 0.05,
  head: [0.1, 0.55, 0.12],
};
const OTHER_CLAW: DrawnPose = {
  ...RAPTOR,
  turn: -0.1,
  leftArm: [-0.7, 0.3],
  rightArm: [-1.4, -1],
  bend: 0.05,
  head: [0.1, -0.55, -0.12],
};
/** Turned a little more to the visitor: there is room for the prophet beside his muzzle. */
const WATCHING_HIM: DrawnPose = {
  ...RAPTOR,
  turn: -0.62,
  bend: 0.18,
  head: [-0.2, 0, 0],
};
const NODDING: DrawnPose = {
  ...WATCHING_HIM,
  bend: 0.4,
  head: [0.05, 0, 0],
};
const SO_PROUD: DrawnPose = {
  ...RAPTOR,
  turn: -0.7,
  leftArm: [-0.85, 0.85],
  rightArm: [-0.9, -0.8],
  bend: 0,
  head: [-0.35, 0, 0],
};

interface Move {
  beat: BeatName;
  pose: DrawnPose;
  /** The part of the beat that it takes: all of it by default. */
  from?: number;
  to?: number;
  ease?: Ease;
}

const MOVES: readonly Move[] = [
  {
    beat: 'shows-the-card',
    pose: { ...SHOWING, x: SEARCHER_X, y: 3 },
    to: 0.55,
    ease: 'snap',
  },
  { beat: 'shows-the-card', pose: { ...SHOWING, y: 0 }, ease: 'drop' },
  { beat: 'reads', pose: READING, to: 0.24 },
  { beat: 'reads', pose: POINTING_AT_IT, from: 0.4, to: 0.6 },
  { beat: 'reads', pose: READING, from: 0.8 },

  { beat: 'looks-at-the-tower', pose: EYES_LEFT, from: 0.28, to: 0.55 },
  { beat: 'looks-at-the-tower', pose: AT_THE_TOWER, from: 0.55 },
  { beat: 'nobody-in-the-tower', pose: LEANING_OUT, to: 0.45 },
  { beat: 'nobody-in-the-tower', pose: PUZZLED, from: 0.6 },
  { beat: 'is-it-really-him', pose: CHECKING, to: 0.8 },
  { beat: 'looks-on-the-right', pose: ON_THE_RIGHT, from: 0.1 },
  { beat: 'nobody-on-the-right', pose: FURTHER_RIGHT, to: 0.4 },
  { beat: 'nobody-on-the-right', pose: SHRUGGING, from: 0.65 },

  { beat: 'reads-again', pose: READING, to: 0.26 },
  { beat: 'reads-again', pose: POINTING_AT_IT, from: 0.5, to: 0.7 },
  { beat: 'looks-at-the-tower-again', pose: AT_THE_TOWER_AGAIN, from: 0.1 },

  { beat: 'turns-to-the-right', pose: TURNED_RIGHT, from: 0.35 },
  { beat: 'whirls-to-the-left', pose: WHIRLED_LEFT, from: 0.2 },
  { beat: 'whirls-to-the-right', pose: WHIRLED_RIGHT, from: 0.2 },

  { beat: 'reads-with-him', pose: READING_CLOSELY, to: 0.25 },
  // From one line to the next: he notices nothing
  {
    beat: 'reads-with-him',
    pose: { ...READING_CLOSELY, bend: 0.08, head: [0.22, -0.12, 0] },
    from: 0.3,
    to: 0.55,
  },
  { beat: 'reads-with-him', pose: HEAD_TILTED, from: 0.62, to: 0.8 },
  { beat: 'over-one-shoulder', pose: OVER_ONE_SHOULDER, from: 0.4 },
  { beat: 'over-the-other', pose: OVER_THE_OTHER, from: 0.3 },
  { beat: 'gives-up', pose: GIVING_UP },
  { beat: 'tiptoes-away', pose: SIGHING, to: 0.3 },
  { beat: 'tiptoes-away', pose: TAPPING, from: 0.45, to: 0.62 },
  { beat: 'tiptoes-away', pose: GIVING_UP, from: 0.8 },

  { beat: 'sees-him', pose: FACE_TO_FACE, to: 0.55 },
  { beat: 'sees-him', pose: STARTLED, to: 0.78, ease: 'snap' },
  { beat: 'sees-him', pose: { ...FACE_TO_FACE, y: 0 }, ease: 'drop' },
  { beat: 'eye-to-eye', pose: { ...FACE_TO_FACE, bend: 0.02 } },
  { beat: 'card-1', pose: ON_THE_CARD },
  { beat: 'raptor-1', pose: ON_THE_RAPTOR },
  { beat: 'card-2', pose: ON_THE_CARD },
  { beat: 'raptor-2', pose: ON_THE_RAPTOR },
  { beat: 'card-3', pose: ON_THE_CARD },
  { beat: 'raptor-3', pose: ON_THE_RAPTOR },
  { beat: 'understands', pose: UNDERSTANDING, ease: 'snap' },

  { beat: 'the-ship-comes', pose: LOOKING_UP, from: 0.3, to: 0.62 },
  {
    beat: 'the-ray-comes-down',
    pose: { ...LIFTED, y: 0 },
    from: 0.55,
    ease: 'snap',
  },
  { beat: 'the-card-falls', pose: LIFTED, to: 0.35 },
  { beat: 'the-card-falls', pose: LIFTED_HIGHER },
  {
    beat: 'changes',
    pose: { ...CURLED, x: SEARCHER_X + 5, y: 0 },
    to: 0.4,
    ease: 'drop',
  },
  { beat: 'is-a-raptor', pose: ROARING, ease: 'snap' },
  { beat: 'looks-at-his-claws', pose: ONE_CLAW, to: 0.35 },
  { beat: 'looks-at-his-claws', pose: OTHER_CLAW, from: 0.6 },
  { beat: 'they-nod', pose: WATCHING_HIM, to: 0.3 },
  {
    beat: 'they-nod',
    pose: { ...WATCHING_HIM, bend: 0.02 },
    from: 0.36,
    to: 0.5,
  },
  { beat: 'they-nod', pose: NODDING, to: 0.64, ease: 'snap' },
  { beat: 'they-nod', pose: WATCHING_HIM, from: 0.72, to: 0.88 },
  { beat: 'roar-together', pose: SO_PROUD, ease: 'snap' },

  { beat: 'leaves', pose: { turn: -0.2, bend: 0.25, y: 0 }, to: 0.25 },
  {
    beat: 'leaves',
    pose: { x: SEARCHER_X / 2, y: 3.5 },
    to: 0.48,
    ease: 'linear',
  },
  { beat: 'leaves', pose: { x: 0, y: 0, bend: 0.15 }, to: 0.7, ease: 'linear' },
  { beat: 'leaves', pose: { x: 0 } },
];

/** He cannot turn that much without lifting his feet. */
const ON_THE_SPOT = 0.3;

/** One after the other; where he does not say where he goes, he stays where the last step has left him. */
function played(moves: readonly Move[]): Keyframe[] {
  const frames: Keyframe[] = [{ at: 0, pose: {} }];
  for (const { beat, pose, from = 0, to = 1, ease } of moves) {
    const last = frames[frames.length - 1];
    const [starts, ends] = [during(beat, from), during(beat, to)];
    if (starts > last.at + 0.001) {
      frames.push({ ...last, at: starts, ease: 'linear' });
    }
    const next: DrawnPose = { ...pose, x: pose.x ?? last.pose.x };
    const turns = Math.abs((next.turn ?? 0) - (last.pose.turn ?? 0));
    const isOnTheGround = !next.y && !last.pose.y;
    if (turns > ON_THE_SPOT && isOnTheGround && ease === undefined) {
      const steps = pivot(last.pose, next, { from: starts, to: ends });
      const { x, z } = steps[steps.length - 1].pose;
      // His feet are together at the end of his turn
      frames.push(...steps.slice(0, -1), {
        at: ends,
        pose: { ...next, x, z },
        ease: 'linear',
      });
    } else {
      frames.push({ at: ends, pose: next, ease });
    }
  }
  return frames;
}

const FRAMES = played(MOVES);

// --- The card: in his hand all along, until the ray

/** From his fist to the middle of the card. */
const CARD_UP = 4.5;
const CARD_FRONT = 4.5;
export const CARD_LEAVES = during('the-card-falls', 0.12);
export const CARD_LANDS = during('the-card-falls', 0.95);
/** On its back, on the ground, next to the ray. */
const ON_THE_GROUND = { x: 27, y: 0.8, z: 1 };

function inHisHand(seconds: number): PropPlace {
  const pose = poseAt(FRAMES, seconds);
  const [x, y, z] = leftHandOf(pose);
  return {
    x: x + Math.sin(pose.turn) * CARD_FRONT,
    y: y + CARD_UP,
    z: z + Math.cos(pose.turn) * CARD_FRONT,
    // Towards his eyes, but the visitor can always see what is on it
    turn: pose.turn * 0.4,
    roll: -0.12,
    size: 0.92,
  };
}

/** A sheet of paper: it goes from side to side, slower and slower, and lies down. */
function falling(seconds: number): PropPlace {
  const start = inHisHand(CARD_LEAVES);
  const part = progress(seconds, CARD_LEAVES, CARD_LANDS, 'linear');
  const swing = Math.sin(part * 4 * Math.PI) * (1 - part);
  return {
    x: mix(start.x, ON_THE_GROUND.x, progress(part, 0, 0.8)) + swing * 5,
    y:
      mix(start.y, ON_THE_GROUND.y, part) +
      arc(part, 0, 0.35) * 2 +
      Math.abs(swing) * 1.5,
    z: mix(start.z, ON_THE_GROUND.z, part),
    turn: mix(start.turn ?? 0, 0.3, part),
    roll: mix(-0.12, -Math.PI / 2, progress(part, 0.1, 1)),
    spin: -swing * 0.7,
    size: 0.92,
  };
}

function cardAt(seconds: number): PropPlace {
  const place = seconds < CARD_LEAVES ? inHisHand(seconds) : falling(seconds);
  return { ...place, size: 0.92 * sizeBetween(seconds, 0, SECONDS - 0.1) };
}

// --- The raptor that he becomes

const BECOMES = { from: FLASH.to, to: during('leaves', 0.35) };
/** When the light goes away, he has changed. */
const asRaptor = (seconds: number) =>
  seconds < BECOMES.from
    ? 0
    : 1 - progress(seconds, BECOMES.to - 0.12, BECOMES.to);

/** The head of the prophet, a little larger than his own. */
const MASK = { size: 1.17, up: -8.4, front: -0.6 };
const JAW_STEPS = [
  [FLASH.to, 0.05],
  [during('is-a-raptor'), 0.75],
  [during('looks-at-his-claws', 0.3), 0.15],
  [during('they-nod'), 0.05],
  [during('roar-together'), 0.75],
  [during('leaves', 0.2), 0.05],
] as const;

function jawOpening(seconds: number): number {
  return JAW_STEPS.reduce((opening, [at, target], rank) => {
    const from = rank === 0 ? at - 0.1 : JAW_STEPS[rank - 1][0];
    return mix(opening, target, progress(seconds, from, at, 'snap'));
  }, 0);
}

const RAPTOR_HEAD: readonly PropTrack[] = [
  {
    model: HEAD,
    on: 'head',
    placeAt: (seconds) => ({
      x: 0,
      y: MASK.up,
      z: MASK.front,
      size: MASK.size * asRaptor(seconds),
    }),
  },
  {
    model: JAW,
    on: 'head',
    placeAt: (seconds) => ({
      x: 0,
      y: MASK.up + JAW_HINGE.up * MASK.size,
      z: MASK.front + JAW_HINGE.front * MASK.size,
      roll: jawOpening(seconds),
      size: MASK.size * asRaptor(seconds),
    }),
  },
  {
    model: HAIR,
    on: 'head',
    placeAt: (seconds) => ({ x: 0, y: 1, z: 0, size: asRaptor(seconds) }),
  },
];

const TAIL_PARTS = 4;

/** A wave runs along his tail. */
function tailAt(onScreen: number, rank: number): PropPlace {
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
    turn += Math.sin(onScreen * 8 - part * 0.9) * 0.22;
    roll += part === 0 ? 0 : -0.16;
  }
  return { x, y, z, turn, roll };
}

const TAIL: readonly PropTrack[] = Array.from(
  { length: TAIL_PARTS },
  (_, rank) => ({
    model: tailPart(rank),
    on: 'waist',
    placeAt: (seconds, onScreen = seconds) => ({
      ...tailAt(onScreen, rank),
      size: asRaptor(seconds),
    }),
  }),
);
const HANDS = (['right-hand', 'left-hand'] as const).map((hand) => ({
  ...carried(REPTILE_HAND, hand, BECOMES),
  placeAt: (seconds: number) => ({ x: 0, y: 0, z: 0, size: asRaptor(seconds) }),
}));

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
const LIGHT: ParticleKind = {
  shapes: ['spark'],
  colors: [0x7dff8a, 0xe4ffe0, 0xffd34d],
  size: [4, 8],
  life: [0.35, 0.7],
  speed: [40, 80],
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
const TOP_OF_THE_TOWER = [TOWER_X, TOWER_HEIGHT, TOWER_Z] as const;

/**
 * On 31 October 2020, the great pope of Raptor Jesus calls the whole server: « REJOIGNEZ RAPTOR JESUS »
 * (fiche c162). The card is the one of the prophet that he posted that evening; the tower and the flying pyramid are
 * those of Raptor-Topia, his « base de reptiliens » (fiches c149, s4-pyramide-vaisseau-de-raptor-topia).
 *
 * Made up for the scene: the game of hide-and-seek with the prophet, his size, and the ray that makes a raptor of
 * Donnla, as Louis has asked for them.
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
      standing(
        TOWER,
        { from: 0.02, to: SECONDS - 0.02 },
        { x: TOWER_X, y: 0, z: TOWER_Z, turn: 0.18 },
      ),
      ...raptorTracks(chasedAt),
      { model: CARD, placeAt: cardAt },
      ...SHIP_AND_RAY,
      ...RAPTOR_HEAD,
      ...TAIL,
      ...HANDS,
    ],
    bursts: [
      {
        at: during('reads', 0.6),
        kind: 'glint',
        count: 5,
        from: [TOWER_X, 30, TOWER_Z],
        width: 10,
      },
      // He goes down in a hurry
      {
        at: during('looks-at-the-tower', 0.26),
        kind: GROUND,
        count: 6,
        from: TOP_OF_THE_TOWER,
        width: 8,
      },
      {
        at: during('reads-again', 0.45),
        kind: 'dust',
        count: 5,
        from: [-5, 1, -13],
        width: 6,
      },
      {
        at: during('turns-to-the-right', 0.1),
        kind: 'dust',
        count: 5,
        from: [28, 1, 0],
        width: 6,
      },
      {
        at: during('sees-him'),
        kind: 'sweat',
        count: 4,
        from: [CAUGHT_AT.x - 6, 22, CAUGHT_AT.z],
        width: 6,
      },
      {
        at: during('the-ray-comes-down', 0.7),
        kind: GROUND,
        count: 12,
        from: [SEARCHER_X, 1, 4],
        width: 18,
      },
      {
        at: FLASH.full,
        kind: LIGHT,
        count: 22,
        from: [SEARCHER_X, 18, 12],
        width: 14,
      },
      {
        at: FLASH.to,
        kind: SCALE,
        count: 22,
        from: [SEARCHER_X, 18, 8],
        width: 12,
      },
      {
        at: during('roar-together', 0.6),
        kind: 'gold',
        count: 12,
        from: [SEARCHER_X - 8, 34, -6],
        width: 24,
      },
      // A man again: his scales fall off all at once
      {
        at: BECOMES.to - 0.1,
        kind: LIGHT,
        count: 8,
        from: [SEARCHER_X, 26, 8],
        width: 10,
      },
      {
        at: BECOMES.to - 0.08,
        kind: SCALE,
        count: 10,
        from: [SEARCHER_X, 26, 8],
        width: 12,
      },
    ],
    shocks: [FLASH.full],
  },
};
