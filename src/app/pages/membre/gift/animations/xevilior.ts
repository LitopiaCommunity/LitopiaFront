import {
  type Keyframe,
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
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import { carried } from '../../../../characters/animation/toolbox/tracks';
import {
  type Animal,
  CAKE,
  COW,
  FINGER,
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

const HUSH = 1.45;
const HEN_LEAPS = 2.08;
const HEN_LANDS = 2.38;
const SPINS = 2.72;
const SERVES = 3.12;
const CHOIR = 3.4;
const LEAVES = 3.95;
const SECONDS = 4.15;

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
    rightArm: [-1.2, -0.2],
    leftArm: [-1.2, 0.2],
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
  rightArm: [-0.95, -0.2],
  leftArm: [-0.95, 0.2],
  rightLeg: [-0.2, -0.14],
  leftLeg: [0.15, 0.14],
  head: [-0.22, 0.12, 0.06],
};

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
  {
    at: 0.92,
    pose: {
      ...DEAFENED,
      turn: -0.4,
      lean: 0.06,
      bend: 0.38,
      head: [0.2, -0.4, 0.12],
    },
  },
  { at: 1.16, pose: HUDDLED },
  { at: 1.27, pose: { ...HUDDLED, bend: 0.68 } },
  { at: 1.37, pose: { ...HUSHING, y: 6, bend: -0.12 } },
  { at: HUSH, pose: HUSHING, ease: 'drop' },
  // Nothing moves any more: only his head checks one side, then the other
  { at: 1.6, pose: HUSHING },
  { at: 1.76, pose: { ...HUSHING, head: [0.05, -0.75, 0] } },
  { at: 1.86, pose: { ...HUSHING, head: [0.05, -0.75, 0] } },
  { at: 2.06, pose: { ...HUSHING, head: [0.05, 0.3, 0] } },
  { at: HEN_LANDS, pose: { ...HUSHING, head: [0.05, 0, 0] } },
  { at: 2.44, pose: HIT, ease: 'snap' },
  { at: 2.56, pose: HIT },
  { at: SPINS, pose: RESIGNED },
  {
    at: 2.92,
    pose: {
      ...SERVING,
      turn: Math.PI,
      rightArm: [-0.4, -0.8],
      leftArm: [-0.4, 0.8],
      y: 2.5,
    },
    ease: 'linear',
  },
  { at: SERVES, pose: SERVING, ease: 'linear' },
  { at: 3.3, pose: PRINCELY },
  { at: CHOIR + 0.1, pose: { ...PRINCELY, y: 1 } },
  { at: CHOIR + 0.2, pose: PRINCELY, ease: 'drop' },
  { at: LEAVES - 0.12, pose: { ...PRINCELY, head: [-0.28, -0.12, -0.06] } },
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
  /** Between two shouts, in seconds. */
  every: number;
  /** When the first one is the loudest. */
  first: number;
  /** Where its lines go: 0 upwards, positive to the left of the screen. */
  towards: number;
}

/** From 0 to 1: everybody together at first, in turn, then not a sound; and all over again. */
function shoutAt(seconds: number, { every, first }: Voice): number {
  const isNoisy = seconds < HUSH || (seconds > CHOIR && seconds < LEAVES);
  if (!isNoisy) {
    return 0;
  }
  const start = seconds < HUSH ? first : CHOIR + first;
  const beat = Math.cos(((seconds - start) / every) * Math.PI);
  return Math.min(1, beat * beat * 1.3);
}

const LINES = [-0.42, 0, 0.42];

/** Its body, its head, its mouth, and the lines of its shouts. `lookAt`: how far its head turns. */
function animalTracks(
  { body, head, mouth, neck, lips }: Animal,
  {
    placeAt,
    shout,
    lookAt,
    towards,
    holder,
  }: {
    placeAt: (seconds: number) => PropPlace | null;
    shout: (seconds: number) => number;
    lookAt: (seconds: number) => number;
    towards: number;
    holder?: PropHolder;
  },
): PropTrack[] {
  const headAt = (seconds: number) => {
    const base = placeAt(seconds);
    const strength = shout(seconds);
    return (
      base &&
      on(base, neck, {
        turn: lookAt(seconds),
        roll: -0.5 * strength,
        shade: strength > 0.25 ? 1 : 0,
      })
    );
  };
  const mouthAt = (seconds: number) => {
    const base = headAt(seconds);
    return base && on(base, lips, { size: shout(seconds) });
  };
  const lines = LINES.map((spread): PropTrack => {
    const spin = towards + spread;
    return {
      model: SHOUT,
      on: holder,
      placeAt: (seconds) => {
        const from = mouthAt(seconds);
        if (!from) {
          return null;
        }
        const strength = shout(seconds);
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
  { x, z, turn }: { x: number; z: number; turn: number },
  voice: Voice,
  gone: number,
): PropTrack[] {
  const shout = (seconds: number) => shoutAt(seconds, voice);
  return animalTracks(animal, {
    shout,
    towards: voice.towards,
    placeAt: (seconds) => ({
      x,
      y: 2.6 * shout(seconds),
      z,
      turn,
      size: sizeBetween(seconds, -0.06, gone),
    }),
    // In the silence, it stares at him; then at what he serves
    lookAt: (seconds) =>
      -Math.sign(x) *
      (0.6 * progress(seconds, HUSH - 0.05, HUSH + 0.05) +
        0.15 * progress(seconds, SERVES, SERVES + 0.15)),
  });
}

const HEN_VOICE: Voice = { every: 0.25, first: 0.2, towards: -1 };
const HEN_SPOT = { x: 11, z: 8, turn: -0.15 };
/** The top of his head when she lands on it. */
const HEAD_TOP = { x: 0.6, y: 31.6, z: 1.4 };

/** She cannot hold it in; `isUp`: on his head, that carries her. */
function henTracks(isUp: boolean): PropTrack[] {
  const shout = (seconds: number) =>
    Math.max(shoutAt(seconds, HEN_VOICE), pulse(seconds, 2.52, 0.14));
  const flutter = (seconds: number) =>
    Math.max(
      shout(seconds) * 0.5,
      arc(seconds, HEN_LEAPS - 0.05, HEN_LANDS + 0.1),
    ) *
    (0.75 + 0.25 * Math.sin(seconds * 60));
  const placeAt = (seconds: number): PropPlace | null => {
    if (seconds >= HEN_LANDS !== isUp) {
      return null;
    }
    const size = sizeBetween(seconds, -0.06, LEAVES + 0.12);
    if (isUp) {
      return { x: 0, y: 0.5 + shout(seconds), z: 0, turn: -0.1, size };
    }
    const part = progress(seconds, HEN_LEAPS, HEN_LANDS, 'linear');
    const itch = progress(seconds, 1.78, HEN_LEAPS, 'drop');
    return {
      x:
        HEN_SPOT.x +
        (HEAD_TOP.x - HEN_SPOT.x) * part +
        Math.sin(seconds * 75) * 0.55 * itch * (1 - part),
      y:
        HEAD_TOP.y * part +
        arc(seconds, HEN_LEAPS, HEN_LANDS) * 13 +
        2.4 * shout(seconds),
      z: HEN_SPOT.z + (HEAD_TOP.z - HEN_SPOT.z) * part,
      turn: HEN_SPOT.turn + 0.35 * part,
      size,
    };
  };
  const holder = isUp ? 'head' : undefined;
  const wings = [-1, 1].map((side): PropTrack => ({
    model: HEN_WING,
    on: holder,
    placeAt: (seconds) => {
      const base = placeAt(seconds);
      return (
        base &&
        on(base, [side * 3.5, 6, 0], {
          spin: side * 2.1 * flutter(seconds),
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
      lookAt: (seconds) =>
        isUp ? 0 : -0.6 * progress(seconds, HUSH - 0.05, HUSH + 0.05),
    }),
    ...wings,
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
    frames: FRAMES,
    props: [
      ...neighbour(
        COW,
        { x: -16, z: 3, turn: 0.1 },
        { every: 0.44, first: 0.12, towards: 1.1 },
        LEAVES,
      ),
      ...neighbour(
        PIG,
        { x: 17, z: -4, turn: -0.1 },
        { every: 0.31, first: 0.14, towards: -1.1 },
        LEAVES + 0.03,
      ),
      ...neighbour(
        SHEEP,
        { x: -13, z: -16, turn: 0.1 },
        { every: 0.37, first: 0.16, towards: 0.5 },
        LEAVES + 0.06,
      ),
      ...henTracks(false),
      ...henTracks(true),
      carried(FINGER, 'right-hand', { from: 1.3, to: SPINS }),
      {
        model: CAKE,
        placeAt: (seconds) => {
          const up = progress(seconds, SERVES, 3.3);
          return {
            x: -1.2,
            y: 10 + 1.2 * up,
            z: 13.2,
            turn: -0.12,
            roll: 0.22,
            size: 0.88 * sizeBetween(seconds, 3.02, LEAVES + 0.06),
          };
        },
      },
    ],
    bursts: [
      { at: HUSH, kind: 'dust', count: 10, from: [0, 1, -3], width: 20 },
      { at: HEN_LEAPS, kind: FEATHERS, count: 4, from: [11, 5, 8], width: 6 },
      { at: HEN_LANDS, kind: FEATHERS, count: 9, from: [0, 36, 3], width: 10 },
      {
        at: SERVES,
        until: 3.6,
        kind: 'gold',
        count: 18,
        // Behind him: nothing hides his face
        from: [0, 20, -8],
        width: 34,
      },
    ],
    shocks: [HUSH],
  },
};
