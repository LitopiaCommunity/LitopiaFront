import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  type DrawnPose,
  mix,
  type Pose,
} from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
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

const ARRIVED = 0.2;
const LEFT_SEEN = 0.42;
const RIGHT_SEEN = 0.94;
const LOOKED = 1.24;
/** A footprint, on the ground. */
const TRAIL_SEEN = LOOKED + 0.22;
/** Two steps on tiptoe, then he compares the trail with the map, then one more. */
const STRIDE = 0.46;
const PUZZLED = TRAIL_SEEN + 2 * STRIDE;
/** He taps his chin, searches the map from bottom to top, goes back to the footprint, then to the map again. */
const THINKING = PUZZLED + 0.24;
const CHECKED = THINKING + 1.28;
const COMPARED = CHECKED + 1.22;
const FROZEN = COMPARED + 1.5 * STRIDE;
/** The last footprints go to the visitor, and so do his eyes. */
const SUSPECTED = FROZEN + 0.5;
const FACE_TO_FACE = SUSPECTED + 0.16;
const NOSE_LANDED = FACE_TO_FACE + 0.09;
const CLOSER = NOSE_LANDED + 1.05;
const BLINKED = CLOSER + 0.24;
/** He gathers himself, then leaps. */
const GATHERED = BLINKED + 0.16;
const FOUND = GATHERED + 0.12;
const TOUCHED_DOWN = FOUND + 0.13;
const EXULTED = TOUCHED_DOWN + 0.17;
const ARMED = EXULTED + 0.32;
const PLANTED = ARMED + 0.12;
const LET_GO = PLANTED + 0.46;
const YOU = LET_GO + 0.24;
const JABBED = YOU + 0.26;
const THERE = JABBED + 0.22;
const ON_THE_MAP = THERE + 0.36;
const GLASS_BACK = ON_THE_MAP + 0.18;
const WINK = GLASS_BACK + 0.2;
const WINKED = WINK + 0.2;
const SECONDS = WINKED + 0.35;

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
  x: -15,
  z: -4,
  bend: 0.3,
  rightLeg: [-0.3, -0.15],
  leftLeg: [0.3, 0.15],
  head: [-0.15, 0, 0.12],
};
const SNEAKING: DrawnPose = {
  turn: TO_MAP,
  bend: 0.62,
  rightArm: [-1.45, 0.1],
  leftArm: [0.95, 0.35],
  head: [0.05, 0, 0],
};
/** A pose that says where his head is. */
type Posture = DrawnPose & Pick<Pose, 'head'>;

/** His hand on his chin, his eyes on the map: whose base is it? */
const COMPARING: Posture = {
  bend: 0.12,
  rightArm: [-0.75, -0.1],
  leftArm: [-1.8, -0.7],
  head: [-0.08, 0.2, 0.2],
};
/** The other end of the island, right at the bottom: he leans towards it. */
const SEARCHING_LOW: DrawnPose = {
  ...COMPARING,
  bend: 0.34,
  head: [0.16, 0.8, 0],
};
/** Then right at the top: nobody there either. */
const SEARCHING_HIGH: DrawnPose = {
  ...COMPARING,
  bend: 0,
  head: [-0.34, 0.5, -0.06],
};
/** The footprint, one more time: his hand stays on his chin. */
const CHECKING: DrawnPose = {
  ...COMPARING,
  bend: 0.28,
  leftArm: [-1.72, -0.7],
  head: [0.35, 0.05, 0.05],
};
/** That does not help: his head falls on the other side. */
const AT_A_LOSS: Posture = {
  ...COMPARING,
  bend: 0.14,
  head: [-0.05, 0.45, -0.26],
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
/** « See? »: from the map to the visitor. */
const THAT_IS_YOU: DrawnPose = {
  ...POINTING_THERE,
  bend: 0.06,
  head: [0.05, -0.12, -0.14],
};
/** One hand still shows the map, the glass is back on his eye. */
const PROUD: DrawnPose = {
  ...POINTING_THERE,
  rightArm: LOOKING.rightArm,
  head: [-0.18, 0, 0.12],
};

/** How far a step takes him: his legs open just as wide, so that the foot on the ground stays where it is. */
const STEP = 4;
const LEG = 12;
const OPEN = Math.asin(STEP / 2 / LEG);

/** His knees give way, before he leaps and when he lands: he sits back, and his feet stay where they are. */
const KNEES = 0.55;

function onBentKnees(pose: DrawnPose, bend: number): DrawnPose {
  const { rightLeg = [0, 0], leftLeg = [0, 0], z = 0, size = 1 } = pose;
  const [forward, sideways] = rightLeg;
  const back = LEG * Math.cos(sideways) * (Math.sin(KNEES) + Math.sin(forward));
  return {
    ...pose,
    bend,
    z: z - size * back,
    rightLeg: [-KNEES, sideways],
    leftLeg: [-KNEES, leftLeg[1]],
  };
}

/** On his way along the trail, in steps: a whole number has both feet on the ground, a half has one in the air. */
function onTrail(steps: number, pose: DrawnPose = SNEAKING): DrawnPose {
  const part = steps % 1;
  const swinging = part === 0 ? OPEN : -1.05;
  const standing = mix(-OPEN, OPEN, part);
  const isRight = Math.floor(steps) % 2 === 0;
  return {
    ...pose,
    turn: TO_MAP,
    x: -15 + steps * STEP * Math.sin(TO_MAP),
    y: part === 0 ? 0 : 0.5,
    z: -4 + steps * STEP * Math.cos(TO_MAP),
    rightLeg: [isRight ? swinging : standing, 0],
    leftLeg: [isRight ? standing : swinging, 0],
  };
}

/** Up slowly, one leg high, then down without a noise: the steps of someone who follows a trail. */
function tiptoe(from: number, rank: number): Keyframe[] {
  return [
    { at: from + 0.22, pose: onTrail(rank + 0.45) },
    { at: from + 0.3, pose: onTrail(rank + 0.55), ease: 'linear' },
    {
      at: from + STRIDE,
      pose: onTrail(rank + 1, { ...SNEAKING, bend: 0.7 }),
      ease: 'drop',
    },
  ];
}

/** How long he taps his chin. */
const TAPPING = 0.32;

/** Twice, with his fingers, while he looks: his head nods along, for his hand alone is hardly seen on a phone. */
function chinTaps(from: number, pose: Posture): Keyframe[] {
  const [down, left, tilt] = pose.head;
  const away: DrawnPose = {
    ...pose,
    leftArm: [-1.45, -0.7],
    head: [down + 0.1, left, tilt],
  };
  return [away, pose, away, pose].map((one, rank) => ({
    at: from + ((rank + 1) * TAPPING) / 4,
    pose: onTrail(2, one),
  }));
}

const FOOT_IN_THE_AIR = onTrail(3.5);

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.1, pose: { ...DETECTIVE, x: -8, y: 3.5, z: -2 }, ease: 'linear' },
  { at: ARRIVED, pose: DETECTIVE, ease: 'drop' },
  { at: 0.28, pose: { ...DETECTIVE, bend: 0.36 } },
  { at: LEFT_SEEN, pose: { ...DETECTIVE, head: [-0.1, -0.42, 0.12] } },
  { at: 0.76, pose: { ...DETECTIVE, head: [-0.05, -0.5, 0.15] } },
  { at: RIGHT_SEEN, pose: { ...DETECTIVE, head: [-0.1, 0.42, 0.05] } },
  { at: LOOKED, pose: { ...DETECTIVE, head: [0, 0.5, 0] } },
  { at: LOOKED + 0.1, pose: { ...onTrail(0), y: 1.5, bend: 0.25 } },
  {
    at: TRAIL_SEEN,
    pose: onTrail(0, { ...SNEAKING, bend: 0.7 }),
    ease: 'drop',
  },
  ...tiptoe(TRAIL_SEEN, 0),
  ...tiptoe(TRAIL_SEEN + STRIDE, 1),
  { at: THINKING, pose: onTrail(2, COMPARING) },
  ...chinTaps(THINKING, COMPARING),
  { at: THINKING + 0.52, pose: onTrail(2, SEARCHING_LOW) },
  { at: THINKING + 0.7, pose: onTrail(2, { ...SEARCHING_LOW, bend: 0.4 }) },
  { at: THINKING + 0.92, pose: onTrail(2, SEARCHING_HIGH) },
  { at: THINKING + 1.1, pose: onTrail(2, { ...SEARCHING_HIGH, bend: -0.06 }) },
  { at: CHECKED, pose: onTrail(2, CHECKING) },
  { at: CHECKED + 0.26, pose: onTrail(2, { ...CHECKING, bend: 0.33 }) },
  { at: CHECKED + 0.46, pose: onTrail(2, AT_A_LOSS) },
  ...chinTaps(CHECKED + 0.46, AT_A_LOSS),
  {
    at: CHECKED + 1.02,
    pose: onTrail(2, { ...AT_A_LOSS, bend: 0.2, head: [0.02, 0.4, -0.34] }),
  },
  { at: COMPARED, pose: onTrail(2) },
  ...tiptoe(COMPARED, 2),
  { at: FROZEN, pose: FOOT_IN_THE_AIR },
  { at: FROZEN + 0.24, pose: { ...FOOT_IN_THE_AIR, bend: 0.56 } },
  {
    at: SUSPECTED,
    pose: { ...FOOT_IN_THE_AIR, bend: 0.42, head: [-0.25, -0.95, 0] },
  },
  { at: FACE_TO_FACE, pose: { ...NOSE_TO_NOSE, y: 1.5 }, ease: 'snap' },
  { at: NOSE_LANDED, pose: NOSE_TO_NOSE },
  {
    at: NOSE_LANDED + 0.16,
    pose: { ...NOSE_TO_NOSE, lean: 0.05, head: [-0.2, -0.24, 0.14] },
  },
  {
    at: NOSE_LANDED + 0.4,
    pose: { ...NOSE_TO_NOSE, lean: 0.06, head: [-0.16, -0.28, 0.16] },
  },
  {
    at: NOSE_LANDED + 0.58,
    pose: { ...NOSE_TO_NOSE, lean: -0.05, head: [-0.2, 0.24, -0.14] },
  },
  {
    at: NOSE_LANDED + 0.82,
    pose: { ...NOSE_TO_NOSE, lean: -0.06, head: [-0.16, 0.28, -0.16] },
  },
  { at: CLOSER, pose: { ...NOSE_TO_NOSE, bend: 0.4 } },
  { at: BLINKED, pose: { ...NOSE_TO_NOSE, bend: 0.38 } },
  { at: GATHERED, pose: onBentKnees(NOSE_TO_NOSE, 0.62) },
  { at: FOUND, pose: { ...EUREKA, y: 7 }, ease: 'snap' },
  { at: TOUCHED_DOWN, pose: EUREKA, ease: 'drop' },
  { at: TOUCHED_DOWN + 0.06, pose: onBentKnees(EUREKA, 0.25) },
  { at: EXULTED, pose: EUREKA },
  { at: EXULTED + 0.2, pose: DRAWN_BACK },
  { at: ARMED, pose: { ...DRAWN_BACK, bend: -0.45, y: 1 } },
  { at: PLANTED, pose: STABBING, ease: 'drop' },
  { at: PLANTED + 0.09, pose: { ...STABBING, bend: 0.54 } },
  { at: LET_GO, pose: { ...STABBING, bend: 0.48 } },
  {
    at: LET_GO + 0.1,
    pose: { ...STABBING, x: ASIDE + 6, bend: 0.3, y: 1.5 },
  },
  { at: YOU, pose: POINTING_AT_YOU, ease: 'snap' },
  { at: YOU + 0.14, pose: { ...POINTING_AT_YOU, bend: 0.06, z: -1.5 } },
  { at: JABBED, pose: { ...POINTING_AT_YOU, bend: 0.28 }, ease: 'drop' },
  { at: JABBED + 0.08, pose: { ...POINTING_AT_YOU, bend: 0.18 } },
  { at: THERE, pose: POINTING_THERE, ease: 'snap' },
  { at: THERE + 0.16, pose: { ...POINTING_THERE, leftArm: [-0.25, 1.55] } },
  { at: ON_THE_MAP, pose: THAT_IS_YOU },
  { at: GLASS_BACK, pose: PROUD, ease: 'snap' },
  { at: WINK, pose: { ...PROUD, head: [0.1, 0, 0.24] } },
  { at: WINKED, pose: PROUD },
  { at: SECONDS, pose: {} },
];

const TIMING: StoryTiming = {
  beats: [
    { name: 'on-the-case', until: ARRIVED },
    { name: 'looks-around', until: LOOKED },
    { name: 'a-footprint', until: TRAIL_SEEN, hold: 0.3 },
    { name: 'tiptoes', until: PUZZLED },
    { name: 'whose-is-it', until: COMPARED },
    { name: 'one-more-step', until: FROZEN },
    { name: 'trail-ends-at-you', until: SUSPECTED, hold: 0.35 },
    { name: 'nose-to-nose', until: NOSE_LANDED, hold: 0.12 },
    { name: 'examines-you', until: CLOSER, hold: 0.3 },
    { name: 'blinks', until: BLINKED },
    { name: 'eureka', until: EXULTED, hold: 0.25 },
    { name: 'draws-the-flag', until: ARMED, hold: 0.16 },
    { name: 'plants-it', until: PLANTED },
    { name: 'quivers', until: LET_GO },
    { name: 'you', until: JABBED, hold: 0.3 },
    { name: 'on-the-map', until: ON_THE_MAP, hold: 0.35 },
    { name: 'glass-back', until: GLASS_BACK },
    { name: 'winks', until: WINKED, hold: 0.25 },
    { name: 'leaves', until: SECONDS },
  ],
};

/**
 * How to turn what he holds so that it aims there, whatever his arm does: 0 is straight ahead of him, negative
 * is up.
 */
function aimed(seconds: number, angle: number): number {
  const { rightArm, bend } = poseAt(FRAMES, seconds);
  return angle - rightArm[0] - bend;
}

/** He bends over the first footprint. */
const GLASS_DOWN = TRAIL_SEEN - 0.2;

/** Up in front of his eye, down over the trail, and up again. */
function magnifierAt(seconds: number): PropPlace {
  const trail =
    progress(seconds, GLASS_DOWN, TRAIL_SEEN) -
    progress(seconds, SUSPECTED, FACE_TO_FACE);
  const closer =
    progress(seconds, SUSPECTED, FACE_TO_FACE, 'snap') -
    progress(seconds, BLINKED, FOUND);
  return {
    x: 0,
    y: 0,
    z: 0,
    roll: aimed(seconds, mix(-Math.PI / 2, 0.35, trail)),
    size:
      (1 + 0.45 * closer) *
      (progress(seconds, 0, ARRIVED, 'snap') -
        progress(seconds, EXULTED, EXULTED + 0.12) +
        progress(seconds, ON_THE_MAP, GLASS_BACK, 'snap') -
        progress(seconds, SECONDS - 0.25, SECONDS - 0.05)),
  };
}

/** Where his pupil goes in the glass, and when: his eye is always ahead of his head. */
const GLANCES = [
  { at: 0.3, by: -1.5 },
  { at: 0.76, by: 3 },
  { at: LOOKED, by: -1.5 },
  { at: NOSE_LANDED + 0.02, by: -1.5 },
  { at: NOSE_LANDED + 0.42, by: 3 },
  { at: NOSE_LANDED + 0.84, by: -1.5 },
];

function glanceAt(seconds: number): number {
  return GLANCES.reduce(
    (sum, { at, by }) => sum + by * progress(seconds, at, at + 0.07),
    0,
  );
}

/** Twice: he cannot believe it. Then the wink. */
const BLINKS = [
  { from: CLOSER + 0.01, to: CLOSER + 0.09 },
  { from: CLOSER + 0.15, to: CLOSER + 0.22 },
  { from: WINK - 0.05, to: WINK + 0.15 },
];

/** Behind the glass, only when it is in front of his eye. */
function inGlass(model: PropModel, glance = 0): PropTrack {
  return {
    model,
    on: 'right-hand',
    placeAt: (seconds) => {
      if (seconds > GLASS_DOWN + 0.08 && seconds < SUSPECTED + 0.05) {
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

/** A question at the first footprint, then two in front of the map, on either side of his head. */
const WONDERS = [
  { at: TRAIL_SEEN - 0.04, x: -8 },
  { at: PUZZLED + 0.18, x: -15 },
  { at: CHECKED + 0.42, x: 2 },
];

/** Where the trail goes: along his way, then straight to the visitor. */
const TRAIL = [
  { from: TRAIL_SEEN - 0.18, x: -7, z: 0, turn: TO_MAP },
  { from: TRAIL_SEEN + 0.3, x: -4.5, z: 4.5, turn: TO_MAP },
  { from: PUZZLED - 0.1, x: 0.5, z: 5, turn: TO_MAP },
  { from: COMPARED + 0.4, x: 1.5, z: 9, turn: 0.5 },
  { from: FROZEN + 0.02, x: 4.5, z: 12.5, turn: 0.1 },
  { from: FROZEN + 0.16, x: 1.5, z: 16, turn: 0 },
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
    timing: TIMING,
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
          y: 38 + 4 * arc(seconds, FOUND - 0.1, TOUCHED_DOWN),
          z: 0,
          size: sizeBetween(seconds, FOUND - 0.1, ARMED - 0.02),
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
                size: progress(seconds, EXULTED + 0.08, EXULTED + 0.2, 'snap'),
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
            4 * arc(seconds, WINK, WINKED);
          return {
            ...onMap(seconds, [-7.6, -6 + hop, 1.8]),
            size: 1.2 * sizeBetween(seconds, THERE - 0.04, LEAVING),
          };
        },
      },
    ],
    bursts: [
      ...WONDERS.map(({ at, x }) => ({
        at,
        kind: QUESTIONS,
        count: 1,
        from: [x, 33, 4] as const,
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
