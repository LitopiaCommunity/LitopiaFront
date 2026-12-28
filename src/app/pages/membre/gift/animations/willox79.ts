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
import { turned } from '../../../../characters/animation/toolbox/gestures';
import { CROUCHED } from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  type Point,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import {
  CHEST,
  GEAR,
  INGOT,
  LAMP,
  LEVER,
  LEVER_FOOT,
  PILE,
  SIGNBOARD,
  SLIP_LETTERS,
  SLIP_PLACE,
  WORKS,
  WORKS_HEIGHT,
} from './willox79-props';

const IRON: ParticleKind = {
  shapes: ['shard', 'spark'],
  colors: [0xffffff, 0xb4bec9, 0x7f8c9b],
  size: [4, 6],
  life: [0.35, 0.6],
  speed: [34, 66],
  spread: 1.2,
  gravity: 95,
};
const IRON_GLINT: ParticleKind = {
  shapes: ['spark'],
  colors: [0xe6ecf2, 0x9fb0c2],
  size: [3, 5],
  life: [0.8, 1.4],
  speed: [6, 12],
  spread: 0.3,
  gravity: -3,
  wander: 1,
};

const CLACK = 0.56;
const OVERFLOW = 1.42;
const SIGN_LANDS = 1.78;
const DOUBLE_TAKE = 2.12;
const TOSS = 2.86;
const CAUGHT = 3.2;
const SECONDS = 4.1;
const TIDY = SECONDS - 0.12;

/** He leaves the right of the stage to his works. */
const HOME = -12;
const WORKS_AT = { x: 12, y: 0, z: -3 };
const CHEST_AT = { x: 31.5, y: 0, z: 0 };
const SPOUT: Point = [25.5, 13, -1];
const CHIMNEY: Point = [WORKS_AT.x - 6, 30, -4];
/** Where his right hand is when he jumps for the ingot. */
const CATCHING_HAND: Point = [HOME - 10, 36, 2];

const LEAVES = [0.62, 0.84, 1.0, 1.12, 1.22, 1.31, 1.39, 1.47];
const FLIGHT = 0.36;

const CALLING: DrawnPose = {
  x: HOME,
  turn: -0.15,
  rightArm: [-0.1, -2.85],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [-0.28, 0, 0.08],
  bend: -0.12,
};
const REACHING: DrawnPose = {
  x: HOME - 1,
  y: 2,
  turn: 1,
  rightArm: [-2.7, 0],
  leftArm: [-2.7, 0],
  rightLeg: [-0.4, 0],
  leftLeg: [0.35, 0],
  bend: -0.35,
  head: [-0.1, 0, 0],
};
const PULLING: DrawnPose = {
  x: HOME + 2,
  turn: 1,
  rightArm: [-0.75, 0],
  leftArm: [-0.75, 0],
  rightLeg: [-0.75, 0],
  leftLeg: [0.45, 0],
  bend: 0.7,
  head: [-0.3, 0, 0],
};
const PUMPING: DrawnPose = {
  x: HOME,
  turn: 0.15,
  rightArm: [-0.2, -2.75],
  leftArm: [-0.9, 0.7],
  rightLeg: [-0.7, -0.3],
  leftLeg: [0, 0.2],
  head: [-0.2, 0.35, 0.2],
  y: 5,
  lean: -0.12,
};
const PUMPING_LEFT: DrawnPose = {
  ...PUMPING,
  rightArm: [-0.9, -0.7],
  leftArm: [-0.2, 2.75],
  rightLeg: [0, -0.2],
  leftLeg: [-0.7, 0.3],
  head: [-0.2, 0.35, -0.2],
  lean: 0.12,
};
const LANDING: DrawnPose = {
  ...PUMPING,
  rightArm: [-0.5, -1.6],
  leftArm: [-0.5, 1.6],
  rightLeg: [-0.3, -0.2],
  leftLeg: [-0.3, 0.2],
  bend: 0.25,
  y: 0,
  lean: 0,
};
/** « Usine à faire terminée ! » */
const PRESENTING: DrawnPose = {
  x: HOME,
  turn: 0.1,
  rightArm: [0.3, -0.75],
  leftArm: [-0.25, 2.05],
  rightLeg: [0, -0.18],
  leftLeg: [0, 0.18],
  head: [-0.25, -0.15, 0.08],
  bend: -0.12,
};
const GLANCING: DrawnPose = { ...PRESENTING, head: [-0.35, 0.95, 0] };
const READING: DrawnPose = {
  ...PRESENTING,
  head: [-0.4, 1.15, 0.12],
  lean: -0.12,
  bend: 0.12,
};
/** From behind, with all his cape. */
const DISMAYED: DrawnPose = {
  x: HOME,
  turn: 2.55,
  rightArm: [-2.75, 0.32],
  leftArm: [-2.75, -0.32],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.4, 0, 0],
  bend: -0.12,
};
/** « Bah ! »: from here on, he has made a whole turn. */
const SHRUGGING: DrawnPose = turned(
  {
    x: HOME,
    turn: -0.05,
    rightArm: [-0.75, -1],
    leftArm: [-0.75, 1],
    rightLeg: [0, -0.12],
    leftLeg: [0, 0.12],
    head: [-0.05, 0, 0.3],
    bend: -0.05,
  },
  1,
);
const CATCHING: DrawnPose = turned(
  {
    x: HOME,
    y: 7,
    turn: -0.2,
    rightArm: [-0.3, -2.75],
    leftArm: [0.2, 1.1],
    rightLeg: [-0.7, -0.1],
    leftLeg: [0.4, 0.1],
    head: [-0.45, -0.2, 0],
    bend: -0.15,
  },
  1,
);
const OFFERING: DrawnPose = turned(
  {
    x: HOME,
    turn: -0.45,
    rightArm: [-1.5, -0.35],
    leftArm: [-0.1, 2.05],
    rightLeg: [-0.4, -0.15],
    leftLeg: [0.35, 0.15],
    head: [-0.15, 0.4, 0.1],
    bend: 0.08,
    size: 1.08,
  },
  1,
);

/** One beat for each fist, higher and higher. */
function dance(from: number, beats: number, step: number): Keyframe[] {
  return Array.from({ length: beats }, (_, beat): Keyframe[] => [
    {
      at: from + (beat + 0.5) * step,
      pose: beat % 2 === 0 ? PUMPING : PUMPING_LEFT,
    },
    { at: from + (beat + 1) * step, pose: LANDING, ease: 'drop' },
  ]).flat();
}

/** How much the works shake: at each ingot. */
function effort(seconds: number): number {
  return Math.max(...LEAVES.map((at) => pulse(seconds, at, 0.09)));
}

function worksSize(seconds: number): number {
  return (
    sizeBetween(seconds, 0, TIDY) *
    (1 + effort(seconds) * 0.07 - pulse(seconds, SIGN_LANDS, 0.12) * 0.07)
  );
}

/** What is fixed on the works moves with them. */
function onWorks(
  model: PropModel,
  [right, up, front]: Point,
  more: (seconds: number) => Partial<PropPlace> = () => ({}),
): PropTrack {
  return {
    model,
    placeAt: (seconds) => {
      const size = worksSize(seconds);
      return {
        x: WORKS_AT.x + right * size,
        y: WORKS_AT.y + up * size,
        z: WORKS_AT.z + front * size,
        size,
        ...more(seconds),
      };
    },
  };
}

/** Turns faster and faster, then slows down under the signboard. */
function gearTurns(seconds: number): number {
  return (
    progress(seconds, CLACK, OVERFLOW, 'drop') * 2.5 +
    progress(seconds, OVERFLOW, SIGN_LANDS + 0.3, 'linear') * 0.8
  );
}

/** There only between two moments, on its way from one point to another. */
function flying(
  from: Point,
  to: Point,
  {
    leaves,
    lands,
    height,
    turns,
    size = 1,
    stays = lands,
  }: {
    leaves: number;
    lands: number;
    height: number;
    turns: number;
    size?: number;
    stays?: number;
  },
): PropTrack {
  return {
    model: INGOT,
    placeAt: (seconds) => {
      if (seconds < leaves || seconds >= stays) {
        return null;
      }
      const part = progress(seconds, leaves, lands, 'linear');
      const leaving = stays > lands ? progress(seconds, stays - 0.2, stays) : 0;
      return {
        x: mix(from[0], to[0], part),
        y: mix(from[1], to[1], part) + arc(seconds, leaves, lands) * height,
        z: mix(from[2], to[2], part),
        spin: -part * turns * 2 * Math.PI,
        size: size * (1 - leaving),
      };
    },
  };
}

/** It comes down from above the stage, and its feet hit the roof. */
function signAt(seconds: number): PropPlace | null {
  if (seconds < SIGN_LANDS - 0.26) {
    return null;
  }
  const falling = 1 - progress(seconds, SIGN_LANDS - 0.26, SIGN_LANDS, 'drop');
  const since = Math.max(0, seconds - SIGN_LANDS);
  const wobble = Math.exp(-since * 9) * Math.sin(since * 32);
  return {
    x: 21.5,
    y: WORKS_HEIGHT + falling * 36 + arc(since, 0, 0.16) * 2,
    z: 1,
    spin: falling * 0.14 + wobble * 0.09,
    size: 1 - progress(seconds, TIDY - 0.2, TIDY),
  };
}

/** The two letters too many jump, just when he sees them. */
function slipAt(seconds: number): PropPlace | null {
  const sign = signAt(seconds);
  if (!sign) {
    return null;
  }
  const { spin = 0, size = 1 } = sign;
  const jumping = Math.max(
    pulse(seconds, DOUBLE_TAKE + 0.06, 0.13),
    pulse(seconds, DOUBLE_TAKE + 0.34, 0.13),
  );
  const seen = progress(seconds, DOUBLE_TAKE - 0.06, DOUBLE_TAKE + 0.06);
  const [cos, sin] = [Math.cos(spin), Math.sin(spin)];
  return {
    x: sign.x + (SLIP_PLACE.x * cos - SLIP_PLACE.y * sin) * size,
    y: sign.y + (SLIP_PLACE.x * sin + SLIP_PLACE.y * cos) * size,
    z: sign.z + SLIP_PLACE.z + jumping * 3,
    spin: spin + jumping * 0.12,
    size: size * (1 + jumping * 0.28),
    shade: seen * 0.999,
  };
}

/**
 * On 1 July 2019, he opens a public iron farm near the spawn: « Quelqu’un avait demandé du fer ? Usine à faire
 * terminée ! ». mumix_ does not miss the slip (« fer » is iron, « faire » is to do), and the name stays: fiches c076
 * and oubliee-usine-a-fer.
 */
export const STORY: CharacterStory = {
  aura: IRON_GLINT,
  animation: {
    caption:
      'Il ouvre l’«\u00a0usine\u00a0à\u00a0faire\u00a0»\u00a0: du fer pour tous, 2019',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: 0.13, pose: { ...CALLING, y: 3.5 }, ease: 'snap' },
      { at: 0.24, pose: CALLING, ease: 'drop' },
      { at: 0.3, pose: CALLING },
      { at: 0.44, pose: REACHING },
      { at: CLACK, pose: PULLING, ease: 'drop' },
      { at: CLACK + 0.1, pose: PULLING },
      ...dance(CLACK + 0.12, 4, 0.23),
      { at: SIGN_LANDS - 0.08, pose: PRESENTING, ease: 'snap' },
      { at: SIGN_LANDS, pose: PRESENTING },
      { at: SIGN_LANDS + 0.09, pose: { ...PRESENTING, y: 2.5 } },
      { at: SIGN_LANDS + 0.18, pose: PRESENTING, ease: 'drop' },
      // A glance, back to the visitor… and then he reads it
      { at: 1.98, pose: GLANCING },
      { at: 2.09, pose: PRESENTING },
      { at: DOUBLE_TAKE + 0.02, pose: PRESENTING },
      { at: DOUBLE_TAKE + 0.1, pose: READING, ease: 'snap' },
      { at: 2.34, pose: READING },
      { at: 2.48, pose: { ...DISMAYED, y: 5 } },
      { at: 2.58, pose: DISMAYED, ease: 'drop' },
      { at: 2.7, pose: { ...DISMAYED, head: [-0.4, 0, 0.12] } },
      { at: 2.84, pose: SHRUGGING, ease: 'snap' },
      { at: 2.98, pose: { ...SHRUGGING, y: 0.8, head: [-0.05, 0, 0.36] } },
      {
        at: 3.06,
        pose: { ...SHRUGGING, ...CROUCHED, head: [-0.4, 0, 0] },
      },
      { at: CAUGHT, pose: CATCHING },
      { at: 3.34, pose: { ...OFFERING, bend: 0.3 }, ease: 'drop' },
      { at: 3.46, pose: { ...OFFERING, y: 1 } },
      { at: 3.56, pose: OFFERING },
      { at: SECONDS, pose: OFFERING },
    ],
    props: [
      onWorks(WORKS, [0, 0, 0], (seconds) => ({
        spin: effort(seconds) * Math.sin(seconds * 70) * 0.03,
      })),
      onWorks(GEAR, [0, 8, 7], (seconds) => ({
        spin: -gearTurns(seconds) * 2 * Math.PI,
      })),
      onWorks(LAMP, [6, 17.6, 6.2], (seconds) => ({
        shade: seconds < CLACK ? 0 : 0.999,
      })),
      onWorks(LEVER_FOOT, [-10, 13, 1]),
      onWorks(LEVER, [-11, 13, 1], (seconds) => ({
        spin: mix(0.35, 2.6, progress(seconds, CLACK - 0.1, CLACK, 'drop')),
      })),
      standing(CHEST, { from: 0.04, to: TIDY }, CHEST_AT),
      {
        model: PILE,
        placeAt: (seconds) => ({
          ...CHEST_AT,
          y: 1 + progress(seconds, 0.95, OVERFLOW + 0.1) * 5,
          size:
            progress(seconds, 0.9, 0.95) - progress(seconds, TIDY - 0.2, TIDY),
        }),
      },
      ...LEAVES.map((leaves, rank) =>
        flying(SPOUT, [CHEST_AT.x + (rank % 3) - 1, 7, 0], {
          leaves,
          lands: leaves + FLIGHT,
          height: 14 + (rank % 3) * 3,
          turns: 1,
        }),
      ),
      // Too much iron for one chest: a small heap in front of it, above the plaque of the page
      ...(
        [
          [20, 0, 8],
          [27.5, 0, 8],
          [23.6, 2.6, 8],
        ] as const
      ).map((to, rank) =>
        flying([CHEST_AT.x, 12, 1], to, {
          leaves: OVERFLOW + rank * 0.09,
          lands: OVERFLOW + 0.4 + rank * 0.09,
          height: 14,
          turns: rank === 0 ? -1 : 1,
          stays: TIDY,
        }),
      ),
      { model: SIGNBOARD, placeAt: signAt },
      { model: SLIP_LETTERS, placeAt: slipAt },
      flying(CHIMNEY, CATCHING_HAND, {
        leaves: TOSS,
        lands: CAUGHT,
        height: 18,
        turns: -1,
        size: 1.5,
      }),
      {
        ...carried(INGOT, 'right-hand', { from: 0, to: TIDY }),
        placeAt: (seconds) =>
          seconds < CAUGHT
            ? null
            : {
                x: 0,
                y: 0,
                z: 1,
                roll: Math.PI / 2,
                size: 1.5 * (1 - progress(seconds, TIDY - 0.2, TIDY)),
              },
      },
    ],
    bursts: [
      { at: CLACK, kind: 'dust', count: 10, from: [HOME + 4, 1, 6], width: 14 },
      {
        at: CLACK + 0.04,
        until: 1.6,
        kind: 'smoke',
        count: 14,
        from: [CHIMNEY[0], CHIMNEY[1] + 2, CHIMNEY[2]],
        width: 3,
      },
      {
        at: OVERFLOW,
        until: OVERFLOW + 0.1,
        kind: IRON,
        count: 16,
        from: [CHEST_AT.x, 12, 3],
        width: 10,
      },
      // On both sides of what is written, and behind it
      { at: SIGN_LANDS, kind: 'dust', count: 7, from: [3, 21, -8], width: 5 },
      { at: SIGN_LANDS, kind: 'dust', count: 7, from: [36, 21, -8], width: 5 },
      { at: TOSS, kind: 'smoke', count: 5, from: CHIMNEY, width: 3 },
      { at: CAUGHT, kind: IRON, count: 12, from: CATCHING_HAND, width: 4 },
      {
        at: 3.34,
        kind: 'confetti',
        count: 22,
        from: [HOME, 24, -8],
        width: 22,
      },
    ],
    shocks: [CLACK, SIGN_LANDS],
  },
};
