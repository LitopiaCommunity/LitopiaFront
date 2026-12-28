import {
  alternate,
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
} from '../../../../characters/animation/story';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import { CHEERING } from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import {
  BEAM,
  CROWN,
  LAMP,
  LAMP_HEIGHT,
  LIGHT_SPOT,
  LIGHTHOUSE,
  SCRATCHES,
  SPARKLES,
  SPRAY,
} from './lechatonsouscoke-props';

const SLAP = 0.4;
const LIT = 0.43;
const SPOTTED = 0.62;
const STALKING = 0.9;
const TEASES = 1.03;
const TEMPTS = 1.21;
const FIRST_LEAP = 1.38;
const FIRST_MISS = 1.62;
const SECOND_LEAP = 1.86;
const SECOND_MISS = 2.14;
const CHASE = 2.22;
const DIZZY = 2.9;
const ON_HEAD = 2.98;
const LOOKS_UP = 3.32;
const DIGNIFIED = 3.68;
const LIGHTHOUSE_GOES = 4.32;
const SECONDS = 4.4;

const TOWER: Point = [24, 0, -9];
const TURNS = 2;
const FULL_TURN = 2 * Math.PI;

/** From three quarters: his paws and his tail end can both be seen. */
const TO_THE_LEFT = -0.85;
const TO_THE_RIGHT = 0.85;

const SHOWING: DrawnPose = {
  ...CHEERING,
  turn: 0.3,
  rightArm: [0, -2.2],
  leftArm: [-0.2, 1.9],
  head: [-0.3, 0.45, 0],
};
const LEANING: DrawnPose = {
  turn: 0.1,
  x: 4,
  z: -2,
  rightArm: [0.3, -0.7],
  leftArm: [-0.15, 1.6],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.1],
  head: [-0.15, 0.3, 0.1],
  lean: -0.08,
};
/** Only his head has moved: the builder is gone, there is a cat left. */
const SPOTTING: DrawnPose = { ...LEANING, head: [0.32, -1.05, 0] };

/** Nearly on all fours, his eyes on the light. */
const ON_THE_WATCH: DrawnPose = {
  turn: TO_THE_LEFT,
  x: 3,
  z: -5,
  bend: 1.2,
  rightArm: [-1.75, -0.15],
  leftArm: [-1.45, 0.15],
  rightLeg: [-0.75, -0.2],
  leftLeg: [-0.35, 0.2],
  head: [-0.95, 0, 0],
};
const WIGGLES: DrawnPose[] = [1, -1].map((side) => ({
  ...ON_THE_WATCH,
  lean: side * 0.13,
  turn: TO_THE_LEFT + side * 0.16,
  // His head does not follow: it stays on its prey
  head: [-0.95, side * -0.16, side * -0.13],
}));
/** The light comes to tease him, then jumps away: he freezes, only his eyes follow. */
const TEASED: DrawnPose = {
  ...ON_THE_WATCH,
  bend: 1.27,
  head: [-0.6, 0.3, 0.12],
};
const TEMPTED: DrawnPose = {
  ...ON_THE_WATCH,
  bend: 1.1,
  head: [-1.1, -0.25, -0.1],
};

const LEAPING: DrawnPose = {
  bend: 0.75,
  rightArm: [-2.35, -0.12],
  leftArm: [-2.35, 0.12],
  rightLeg: [0.85, -0.15],
  leftLeg: [0.6, 0.15],
  head: [-0.5, 0, 0],
};
const LANDING: DrawnPose = {
  bend: 1.35,
  rightArm: [-1.75, 0.12],
  leftArm: [-1.75, -0.12],
  rightLeg: [-0.95, -0.25],
  leftLeg: [-0.8, 0.25],
  head: [-0.55, 0, 0],
};
const FIRST_LANDING: DrawnPose = {
  ...LANDING,
  turn: TO_THE_LEFT,
  x: -9,
  z: -4.5,
};
/** Nothing under his paws. */
const EMPTY_PAWS: DrawnPose = {
  ...FIRST_LANDING,
  bend: 0.4,
  rightArm: [-1.25, 0.1],
  leftArm: [-1.25, -0.1],
  rightLeg: [-0.4, -0.2],
  leftLeg: [-0.2, 0.2],
  head: [0.45, 0, 0.12],
};
/** From there, he runs in circles. */
const SECOND_PLACE = { x: 1.5, z: -4 };
const SECOND_LANDING: DrawnPose = {
  ...LANDING,
  turn: TO_THE_RIGHT,
  x: SECOND_PLACE.x,
  z: SECOND_PLACE.z,
};
const CHASING: DrawnPose = {
  bend: 0.55,
  rightArm: [-1.75, 0.05],
  leftArm: [-1.75, -0.05],
  head: [-0.1, 0.35, 0],
  lean: 0.12,
};
const GIDDY: DrawnPose = turned(
  {
    rightArm: [0.1, -0.75],
    leftArm: [0.1, 0.75],
    rightLeg: [0, -0.2],
    leftLeg: [0, 0.2],
    bend: 0.15,
  },
  TURNS,
);
const PATTING: DrawnPose = {
  ...GIDDY,
  rightArm: [-0.2, -2.75],
  leftArm: [0.2, 0.35],
  bend: -0.05,
  head: [-0.6, 0.1, 0.12],
};
/** Chin up, one paw on his hip, the other one towards his lighthouse, as if nothing had happened. */
const AS_IF_NOTHING: DrawnPose = turned(
  {
    turn: 0.12,
    rightArm: [0.35, -0.7],
    leftArm: [-0.2, 1.85],
    rightLeg: [0, -0.16],
    leftLeg: [0, 0.16],
    head: [-0.16, -0.2, 0],
    bend: -0.12,
  },
  TURNS,
);

const CHASE_STEPS = 10;

/** Where he looks during the chase. */
function chaseTurn(seconds: number): number {
  const part = progress(seconds, CHASE, DIZZY, 'linear');
  return mix(TO_THE_RIGHT, TURNS * FULL_TURN, part);
}

/** After the light, that is always a quarter of a turn ahead. */
function chase(_: unknown, step: number): Keyframe {
  const part = (step + 1) / CHASE_STEPS;
  const at = mix(CHASE, DIZZY, part);
  const side = step % 2 === 0 ? 1 : -1;
  return {
    at,
    ease: 'linear',
    pose: {
      ...CHASING,
      turn: chaseTurn(at),
      x: mix(SECOND_PLACE.x, 0, part),
      z: mix(SECOND_PLACE.z, 0, part),
      y: step % 2 === 0 ? 1.8 : 0,
      rightLeg: [0.75 * side, 0],
      leftLeg: [-0.75 * side, 0],
    },
  };
}

/** The light slides from one of these places to the next, all at once. */
const SPOT_PATH: readonly { from: number; to: number; place: Point }[] = [
  { from: 0, to: 0.01, place: [14, 0, 1] },
  { from: LIT, to: SPOTTED - 0.06, place: [-17.5, 0, 0] },
  // As a prey would: nearer, then away
  { from: TEASES, to: TEASES + 0.06, place: [-14.5, 0, -1.5] },
  { from: TEMPTS, to: TEMPTS + 0.06, place: [-18.5, 0, 0.5] },
  { from: FIRST_MISS - 0.02, to: FIRST_MISS + 0.14, place: [11, 0, 0.5] },
];
/** Flat: in front of him, the plaque would hide the light. */
const RADIUS = { x: 11, z: 5.5 };

function spotAt(seconds: number): Point {
  let place = SPOT_PATH[0].place;
  for (const { from, to, place: next } of SPOT_PATH) {
    const part = progress(seconds, from, to);
    place = between(place, next, part);
  }
  const ahead = progress(seconds, SECOND_MISS - 0.02, CHASE + 0.1);
  const angle = chaseTurn(seconds) + ahead * 1.5;
  const middle = progress(seconds, CHASE, DIZZY, 'linear');
  const around: Point = [
    mix(SECOND_PLACE.x, 0, middle) + Math.sin(angle) * RADIUS.x,
    0,
    mix(SECOND_PLACE.z, -1, middle) + Math.cos(angle) * RADIUS.z,
  ];
  const onHead: Point = [0, 31, 4];
  const jumping = progress(seconds, ON_HEAD - 0.12, ON_HEAD);
  return between(between(place, around, ahead), onHead, jumping);
}

function between(from: Point, to: Point, part: number): Point {
  return [
    mix(from[0], to[0], part),
    mix(from[1], to[1], part),
    mix(from[2], to[2], part),
  ];
}

/** The slap shakes it, a little less each time. */
function towerTilt(seconds: number): number {
  const since = Math.max(0, seconds - SLAP);
  return -Math.sin(since * 30) * 0.07 * Math.exp(-since * 7);
}

function towerAt(seconds: number): PropPlace {
  return {
    x: TOWER[0],
    y: arc(seconds, 0.12, 0.3) * 2,
    z: TOWER[2],
    turn: -0.35,
    spin: towerTilt(seconds),
    size: sizeBetween(seconds, -0.02, LIGHTHOUSE_GOES),
  };
}

/** In the lighthouse, whatever it does. */
function lampAt(seconds: number): PropPlace {
  const { y, size = 1 } = towerAt(seconds);
  const tilt = towerTilt(seconds);
  return {
    x: TOWER[0] - Math.sin(tilt) * LAMP_HEIGHT * size,
    y: y + Math.cos(tilt) * LAMP_HEIGHT * size,
    z: TOWER[2],
    size,
    shade: progress(seconds, LIT - 0.03, LIT) * 0.999,
  };
}

/** How much of the way the beam covers: he is in the rest of it. */
const ON_THE_GROUND = 0.46;
const TO_HIS_HEAD = 0.78;

/** Straight at the patch of light. Too steep, it would run down the wall: the tower then hides it. */
function beamAt(
  seconds: number,
  { to }: (typeof BEAM)[number],
): PropPlace | null {
  const lamp = lampAt(seconds);
  const [x, y, z] = spotAt(seconds);
  const right = x - lamp.x;
  const near = z - lamp.z;
  const down = lamp.y - y;
  const reach = seconds < ON_HEAD ? ON_THE_GROUND : TO_HIS_HEAD;
  const isOnTheWall =
    lamp.x + (right * (lamp.y - CROWN)) / down > TOWER[0] - 6 &&
    seconds < ON_HEAD;
  if (isOnTheWall || to > Math.hypot(right, near, down) * reach) {
    return null;
  }
  return {
    ...lamp,
    turn: Math.atan2(right, near),
    roll: Math.atan2(down, Math.hypot(right, near)),
    size: sizeBetween(seconds, LIT, LIGHTHOUSE_GOES - 0.05),
  };
}

/**
 * On 27 June 2023, he shows the red and white lighthouse that he has built: « Quand vous êtes perdus en mer,
 * n’hésitez pas suivez le phare ! », fiche c293, place s7-phare-de-chaton. NoeXWolf answers
 * that its top could shine more: here, he lights it with a tap. His skin is a cat: chasing the light is our own
 * joke, so the caption only tells about the lighthouse.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: '« Suivez le phare ! », juin\u00a02023',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: 0.13, pose: { ...SHOWING, y: 5 }, ease: 'snap' },
      { at: 0.28, pose: SHOWING, ease: 'drop' },
      { at: 0.34, pose: { ...LEANING, leftArm: [-0.3, 2.5] } },
      { at: SLAP, pose: LEANING, ease: 'drop' },
      { at: SPOTTED - 0.07, pose: LEANING },
      { at: SPOTTED, pose: SPOTTING, ease: 'snap' },
      { at: SPOTTED + 0.18, pose: SPOTTING },
      { at: STALKING, pose: ON_THE_WATCH },
      ...alternate(WIGGLES, { from: STALKING + 0.06, step: 0.06, count: 2 }),
      { at: TEASES + 0.07, pose: TEASED, ease: 'snap' },
      ...alternate(WIGGLES, { from: TEASES + 0.13, step: 0.05, count: 2 }),
      { at: TEMPTS + 0.07, pose: TEMPTED, ease: 'snap' },
      // The first leap
      {
        at: FIRST_LEAP,
        pose: { ...ON_THE_WATCH, x: 4, bend: 1, rightLeg: [-0.9, -0.2] },
      },
      {
        at: FIRST_LEAP + 0.13,
        pose: { ...LEAPING, turn: TO_THE_LEFT, x: -2, y: 9, z: -5 },
      },
      { at: FIRST_MISS, pose: FIRST_LANDING, ease: 'drop' },
      { at: FIRST_MISS + 0.13, pose: EMPTY_PAWS },
      { at: FIRST_MISS + 0.2, pose: EMPTY_PAWS },
      // The second one, higher
      {
        at: SECOND_LEAP,
        pose: { ...LANDING, turn: 0.4, x: -8, z: -4.5, head: [-0.9, 0.4, 0] },
      },
      {
        at: SECOND_LEAP + 0.15,
        pose: { ...LEAPING, turn: TO_THE_RIGHT, x: -3, y: 13, z: -4 },
      },
      { at: SECOND_MISS, pose: SECOND_LANDING, ease: 'drop' },
      { at: CHASE, pose: { ...CHASING, ...SECOND_PLACE, turn: TO_THE_RIGHT } },
      ...Array.from({ length: CHASE_STEPS }, chase),
      // Where has it gone?
      { at: DIZZY + 0.1, pose: { ...GIDDY, lean: 0.14, head: [0.4, -0.7, 0] } },
      { at: DIZZY + 0.24, pose: { ...GIDDY, lean: -0.1, head: [0.4, 0.7, 0] } },
      // His paw finds what his eyes were looking for
      { at: LOOKS_UP - 0.1, pose: { ...GIDDY, head: [0.1, 0, 0] } },
      { at: LOOKS_UP, pose: PATTING, ease: 'snap' },
      { at: LOOKS_UP + 0.08, pose: { ...PATTING, rightArm: [-0.2, -2.35] } },
      { at: LOOKS_UP + 0.15, pose: PATTING },
      { at: LOOKS_UP + 0.24, pose: PATTING },
      { at: DIGNIFIED - 0.08, pose: { ...AS_IF_NOTHING, y: 2 } },
      { at: DIGNIFIED, pose: AS_IF_NOTHING, ease: 'drop' },
      { at: SECONDS, pose: AS_IF_NOTHING },
    ],
    props: [
      { model: LIGHTHOUSE, placeAt: towerAt },
      { model: LAMP, placeAt: lampAt },
      ...BEAM.map((part) => ({
        model: part.model,
        placeAt: (seconds: number) => beamAt(seconds, part),
      })),
      {
        model: LIGHT_SPOT,
        placeAt: (seconds) => {
          if (seconds < LIT || seconds >= ON_HEAD) {
            return null;
          }
          const [x, y, z] = spotAt(seconds);
          return { x, y: y + 0.2, z, size: progress(seconds, LIT, LIT + 0.1) };
        },
      },
      {
        model: LIGHT_SPOT,
        on: 'head',
        placeAt: (seconds) =>
          seconds < ON_HEAD
            ? null
            : {
                x: 0,
                y: 0.7,
                z: 0,
                size:
                  1 - progress(seconds, LIGHTHOUSE_GOES - 0.2, LIGHTHOUSE_GOES),
              },
      },
    ],
    bursts: [
      { at: 0.03, kind: SPRAY, count: 22, from: [24, 2, 0], width: 18 },
      {
        at: LIT,
        kind: SPARKLES,
        count: 14,
        from: [24, LAMP_HEIGHT, -4],
        width: 8,
      },
      { at: FIRST_MISS, kind: 'gold', count: 10, from: [-17, 2, 0], width: 8 },
      { at: SECOND_MISS, kind: 'gold', count: 12, from: [11, 2, 1], width: 8 },
      {
        at: CHASE,
        until: DIZZY,
        kind: SCRATCHES,
        count: 12,
        from: [2, 1, -4],
        width: 16,
      },
      { at: LOOKS_UP, kind: 'glint', count: 5, from: [0, 36, 0], width: 14 },
    ],
    shocks: [FIRST_MISS, SECOND_MISS],
  },
};
