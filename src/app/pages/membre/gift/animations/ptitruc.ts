import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  carried,
  standing,
} from '../../../../characters/animation/toolbox/tracks';
import {
  BOARD,
  EMBERS,
  EXCLAMATION_MARK,
  FLAG_IN_HAND,
  FLAG_ON_MAP,
  FOREFINGER,
  FOOTPRINT,
  LITTLE_VISITOR,
  MAGNIFIED_EYE,
  MAGNIFIED_EYELID,
  MAGNIFIED_IRIS,
  MAGNIFIER,
  MAP,
  PARCHMENT_BITS,
  QUESTIONS,
  SMALL_QUESTIONS,
  VOLCANO,
} from './ptitruc-props';

const STEPS = [0.54, 0.73, 0.92];
const FROZEN = 1.07;
const FACE_TO_FACE = 1.19;
const FOUND = 1.81;
const ARMED = 2.13;
const PLANTED = 2.29;
const YOU = 2.6;
const THERE = 3.02;
const GLASS_BACK = 3.42;
const WINK = 3.6;
const SECONDS = 4;

/** On the left of the screen: the map has the other side. */
const ASIDE = -9;
/** Towards the map; his right arm is then on the side of the visitor. */
const TO_MAP = 0.95;

/** The glass is right in front of his right eye: the other one already has a monocle. */
const LOOKING: DrawnPose = {
  rightArm: [-1.72, 0.2],
  leftArm: [0.75, -0.2],
};
const DETECTIVE: DrawnPose = {
  ...LOOKING,
  x: ASIDE,
  bend: 0.3,
  rightLeg: [-0.4, -0.2],
  leftLeg: [0.35, 0.2],
  head: [-0.15, 0, 0.12],
};
const SNEAKING: DrawnPose = {
  turn: TO_MAP,
  bend: 0.62,
  rightArm: [-1.45, 0.1],
  leftArm: [0.95, 0.35],
  head: [0.05, 0, 0],
};
const NOSE_TO_NOSE: DrawnPose = {
  ...LOOKING,
  rightArm: [-1.6, -0.05],
  x: -2,
  z: 6,
  size: 1.22,
  bend: 0.28,
  rightLeg: [0.2, -0.25],
  leftLeg: [0.2, 0.25],
  head: [-0.2, 0, 0],
};
const EUREKA: DrawnPose = {
  x: ASIDE + 1,
  bend: -0.2,
  rightArm: [-0.5, -0.9],
  leftArm: [-2.9, 0.3],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
  head: [-0.3, 0, 0],
};
const DRAWN_BACK: DrawnPose = {
  x: ASIDE - 2,
  turn: TO_MAP + 0.1,
  bend: -0.38,
  rightArm: [-3.05, -0.25],
  leftArm: [-1.4, 0.2],
  rightLeg: [0.45, -0.1],
  leftLeg: [-0.5, 0.1],
  head: [0.15, 0, 0],
};
const STABBING: DrawnPose = {
  x: ASIDE + 13,
  turn: TO_MAP,
  bend: 0.45,
  rightArm: [-2.4, 0.1],
  leftArm: [0.9, 0.5],
  rightLeg: [0.65, -0.05],
  leftLeg: [-0.65, 0.05],
  head: [-0.25, 0, 0],
};
/** Three quarters on: an arm straight towards the visitor would be a mere square. */
const POINTING_AT_YOU: DrawnPose = {
  x: ASIDE + 3,
  turn: -0.62,
  size: 1.12,
  bend: 0.22,
  rightArm: [-1.7, -0.12],
  leftArm: [0.7, 0.35],
  rightLeg: [-0.5, -0.1],
  leftLeg: [0.4, 0.1],
  head: [-0.15, 0.5, 0.1],
};
const POINTING_THERE: DrawnPose = {
  x: ASIDE - 2,
  turn: 0.1,
  bend: -0.1,
  lean: -0.1,
  rightArm: [0.1, -0.3],
  leftArm: [-0.25, 1.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.2],
  head: [-0.1, 0.55, 0],
};
/** One hand still shows the map, the glass is back on his eye. */
const PROUD: DrawnPose = {
  ...POINTING_THERE,
  rightArm: LOOKING.rightArm,
  head: [-0.18, 0, 0.12],
};

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.13, pose: DETECTIVE, ease: 'snap' },
  { at: 0.21, pose: { ...DETECTIVE, head: [-0.1, -0.35, 0.12] } },
  { at: 0.3, pose: { ...DETECTIVE, head: [-0.1, 0.35, 0.12] } },
  { at: 0.37, pose: { ...DETECTIVE, head: [-0.1, 0.35, 0.12] } },
  ...STEPS.flatMap(sneak),
  { at: FROZEN, pose: { ...footUp(STEPS.length), head: [-0.1, -0.2, 0] } },
  { at: FACE_TO_FACE, pose: { ...NOSE_TO_NOSE, y: 1.5 }, ease: 'snap' },
  { at: 1.28, pose: NOSE_TO_NOSE },
  { at: 1.42, pose: { ...NOSE_TO_NOSE, head: [-0.2, -0.22, 0.1] } },
  { at: 1.6, pose: { ...NOSE_TO_NOSE, head: [-0.2, 0.22, -0.1] } },
  { at: 1.71, pose: { ...NOSE_TO_NOSE, bend: 0.4 } },
  { at: FOUND, pose: { ...EUREKA, y: 6 }, ease: 'snap' },
  { at: 1.93, pose: EUREKA, ease: 'drop' },
  { at: 2.05, pose: DRAWN_BACK },
  { at: ARMED, pose: { ...DRAWN_BACK, bend: -0.45, y: 1 } },
  { at: PLANTED, pose: STABBING, ease: 'drop' },
  { at: 2.38, pose: { ...STABBING, bend: 0.52 } },
  { at: 2.47, pose: { ...STABBING, x: ASIDE + 6, bend: 0.3, y: 1.5 } },
  { at: YOU, pose: POINTING_AT_YOU, ease: 'snap' },
  { at: 2.72, pose: { ...POINTING_AT_YOU, bend: 0.1 } },
  { at: 2.82, pose: POINTING_AT_YOU },
  { at: 2.91, pose: POINTING_AT_YOU },
  { at: THERE, pose: POINTING_THERE, ease: 'snap' },
  { at: 3.14, pose: { ...POINTING_THERE, leftArm: [-0.25, 1.6] } },
  { at: 3.29, pose: POINTING_THERE },
  { at: GLASS_BACK, pose: PROUD, ease: 'snap' },
  { at: WINK, pose: { ...PROUD, head: [0.08, 0, 0.2] } },
  { at: 3.76, pose: PROUD },
  { at: SECONDS, pose: PROUD },
];

/** One leg high, the other one on tiptoe: the steps of someone who follows a trail. */
function footUp(rank: number): DrawnPose {
  const side = rank % 2 === 0 ? 1 : -1;
  return {
    ...SNEAKING,
    x: mix(ASIDE - 5, ASIDE + 5, rank / STEPS.length),
    y: 1.6,
    rightLeg: [side === 1 ? -1.05 : 0.3, 0],
    leftLeg: [side === 1 ? 0.3 : -1.05, 0],
  };
}

function sneak(at: number, rank: number): Keyframe[] {
  const up = footUp(rank);
  return [
    { at: at - 0.05, pose: up },
    {
      at: at + 0.05,
      pose: { ...up, y: 0, bend: 0.72, rightLeg: [-0.4, 0], leftLeg: [0.4, 0] },
      ease: 'drop',
    },
  ];
}

/**
 * How to turn what he holds so that it aims there, whatever his arm does: 0 is straight ahead of him, negative
 * is up.
 */
function aimed(seconds: number, angle: number): number {
  const { rightArm, bend } = poseAt(FRAMES, seconds);
  return angle - rightArm[0] - bend;
}

/** Up in front of his eye, down over the trail, and up again. */
function magnifierAt(seconds: number): PropPlace {
  const trail =
    progress(seconds, 0.38, 0.5) - progress(seconds, FROZEN, FACE_TO_FACE);
  const closer =
    progress(seconds, FROZEN, FACE_TO_FACE, 'snap') -
    progress(seconds, 1.71, FOUND);
  return {
    x: 0,
    y: 0,
    z: 0,
    roll: aimed(seconds, mix(-Math.PI / 2, 0.35, trail)),
    size:
      (1 + 0.45 * closer) *
      (progress(seconds, 0, 0.13, 'snap') -
        progress(seconds, FOUND, 1.93) +
        progress(seconds, 3.27, GLASS_BACK, 'snap') -
        progress(seconds, SECONDS - 0.25, SECONDS - 0.05)),
  };
}

/** He looks to one side, then to the other. */
function glanceAt(seconds: number): number {
  return (
    -1.5 * progress(seconds, 1.3, 1.36) +
    3 * progress(seconds, 1.46, 1.52) -
    1.5 * progress(seconds, 1.62, 1.68)
  );
}

const BLINKS = [
  { from: 1.67, to: 1.75 },
  { from: WINK - 0.05, to: WINK + 0.13 },
];

/** Behind the glass, only when it is in front of his eye. */
function inGlass(model: PropModel, glance = 0): PropTrack {
  return {
    model,
    on: 'right-hand',
    placeAt: (seconds) => {
      if (seconds > 0.42 && seconds < FROZEN + 0.05) {
        return null;
      }
      const place = magnifierAt(seconds);
      return {
        ...place,
        x: glance * glanceAt(seconds) * (place.size ?? 1),
      };
    },
  };
}

const EASEL = { x: 19, z: -4, turn: -0.3 };

/** How far back the easel is thrown: it rears up, then shakes until it stands still. */
function recoilAt(seconds: number): number {
  const since = seconds - PLANTED;
  return since < 0 ? 0 : -0.62 * Math.exp(-since * 6) * Math.sin(since * 15);
}

/** On the map, wherever the easel is; from the middle of the board. */
function onMap(
  seconds: number,
  [right, up, front]: readonly [number, number, number],
): PropPlace {
  const roll = recoilAt(seconds);
  const height = BOARD.middle + up;
  const depth = BOARD.front + front;
  const y = height * Math.cos(roll) - depth * Math.sin(roll);
  const z = height * Math.sin(roll) + depth * Math.cos(roll);
  return {
    x: EASEL.x + right * Math.cos(EASEL.turn) + z * Math.sin(EASEL.turn),
    y,
    z: EASEL.z - right * Math.sin(EASEL.turn) + z * Math.cos(EASEL.turn),
    turn: EASEL.turn,
    roll,
  };
}

const LEAVING = SECONDS - 0.05;

/** Where the trail goes: to the right, then straight to the visitor. */
const TRAIL = [
  { from: 0.42, x: -6, z: 8, turn: 1.4 },
  { from: 0.58, x: -1, z: 4, turn: 1.4 },
  { from: 0.74, x: 4, z: 9, turn: 1 },
  { from: 0.9, x: 6, z: 14, turn: 0.3 },
];

/**
 * On 6 October 2018, he maps the island of the Pirate Season and asks everyone whose bases these are. « Si vous
 * savez qui est là ? » « c moi », says Ahzred. « tu es maintenant sur la carte »: fiche c037 and place
 * pirate-repaire-d-ahzred. Here, the visitor is the one he finds:
 * « tu », then « sur la carte ».
 */
export const STORY: CharacterStory = {
  aura: SMALL_QUESTIONS,
  animation: {
    caption: '« Tu es maintenant sur la carte », Saison Pirate, 2018',
    seconds: SECONDS,
    zoom: 1,
    frames: FRAMES,
    props: [
      {
        model: MAP,
        placeAt: (seconds) => ({
          ...EASEL,
          y: 0,
          roll: recoilAt(seconds),
          size: sizeBetween(seconds, 0, LEAVING),
        }),
      },
      { model: MAGNIFIER, on: 'right-hand', placeAt: magnifierAt },
      inGlass(MAGNIFIED_EYE),
      inGlass(MAGNIFIED_IRIS, 1),
      {
        ...inGlass(MAGNIFIED_EYELID),
        placeAt: (seconds) =>
          BLINKS.some(({ from, to }) => seconds >= from && seconds < to)
            ? magnifierAt(seconds)
            : null,
      },
      ...TRAIL.map(({ from, ...place }, rank) =>
        standing(
          FOOTPRINT,
          { from, to: FOUND + 0.1 + rank * 0.04 },
          { ...place, y: 0.1 },
        ),
      ),
      {
        model: EXCLAMATION_MARK,
        placeAt: (seconds) => ({
          x: ASIDE + 1,
          y: 38 + 4 * arc(seconds, FOUND - 0.12, FOUND + 0.12),
          z: 0,
          size: sizeBetween(seconds, FOUND - 0.12, PLANTED - 0.02),
        }),
      },
      {
        model: FLAG_IN_HAND,
        on: 'right-hand',
        placeAt: (seconds) =>
          seconds < PLANTED
            ? {
                x: 0,
                y: 0,
                z: 0,
                roll: aimed(seconds, 0),
                size: progress(seconds, 1.97, 2.07, 'snap'),
              }
            : null,
      },
      {
        model: FLAG_ON_MAP,
        placeAt: (seconds) => {
          if (seconds < PLANTED) {
            return null;
          }
          const since = seconds - PLANTED;
          const place = onMap(seconds, [-3, -0.5, 0.6]);
          return {
            ...place,
            roll: (place.roll ?? 0) + 0.12,
            spin: 1.15 * Math.exp(-since * 5) * Math.cos(since * 20),
            size: 1 - progress(seconds, LEAVING - 0.22, LEAVING),
          };
        },
      },
      carried(FOREFINGER, 'right-hand', { from: YOU - 0.12, to: THERE - 0.04 }),
      {
        model: LITTLE_VISITOR,
        placeAt: (seconds) => {
          const hop =
            6 * arc(seconds, THERE, THERE + 0.26) +
            4 * arc(seconds, WINK, WINK + 0.24);
          return {
            ...onMap(seconds, [-7.6, -6 + hop, 1.8]),
            size: 1.2 * sizeBetween(seconds, THERE - 0.04, LEAVING),
          };
        },
      },
    ],
    bursts: [
      ...STEPS.map((at, rank) => ({
        at: at - 0.05,
        kind: QUESTIONS,
        count: 1,
        // On either side of his head, so that they never cover one another
        from: [ASIDE + rank * 3 + (rank % 2 === 0 ? -8 : 8), 33, 4] as const,
      })),
      ...[-13, 13].map((side) => ({
        at: FOUND,
        kind: 'gold' as const,
        count: 4,
        from: [ASIDE + side, 28, -6] as const,
        width: 6,
      })),
      {
        at: PLANTED,
        kind: PARCHMENT_BITS,
        count: 8,
        from: [17, 19, 6],
        width: 10,
      },
      { at: PLANTED, kind: 'sweat', count: 8, from: [18, 20, 6], width: 14 },
      {
        at: PLANTED + 0.03,
        until: PLANTED + 0.2,
        kind: EMBERS,
        count: 7,
        from: [EASEL.x + VOLCANO.x, BOARD.middle + VOLCANO.y + 4, 5],
        width: 2,
      },
      { at: PLANTED, kind: 'dust', count: 6, from: [20, 1, 4], width: 20 },
    ],
    shocks: [PLANTED],
  },
};
