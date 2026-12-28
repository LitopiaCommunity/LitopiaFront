import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  clamp,
  complete,
  type DrawnPose,
  mix,
  mixPoses,
} from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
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
import { standing } from '../../../../characters/animation/toolbox/tracks';
import {
  BEND_RAIL,
  CHERRY_TREE,
  LEVER_HANDLE,
  LEVER_STONE,
  MINECART,
  PAGODA_STOREYS,
  PAGODA_TOP,
  PAKO,
  PAKO_HEIGHT,
  PETALS,
  RAILS,
  REDSTONE_DUST,
  REDSTONE_SPARKS,
  STOREY_HEIGHTS,
} from './theredstonemaker-props';

// --- The seconds of the drawing: his gestures at their own speed. What must be read is held by the timing below.
const EYED = 0.34;
const PULLED = 0.58;
const TA = 1.12;
const DA = 1.54;
const WAITED = 2.14;
const DAM = 2.2;
const LANDED = 2.44;
const PROUD_OF_IT = 2.72;
/** At the end of the track, behind his back. */
const CART_COMES = 2.74;
const CART_SEEN = 3.12;
const WORRIED = 3.32;
/** It draws back, gathers itself, then charges. */
const DRAWN_BACK = 3.42;
const CHARGES = 3.46;
/** Its front is in his legs. */
const KNOCKED = 3.58;
const SEATED = 3.7;
const RECLINES = 4.16;
const SPEEDS_UP = 5;
const HIDES = 5.5;
/** Behind the temple, nobody moves: then the roof does. */
const PAKO_PEEKS = 5.68;
const PAKO_LOOKED = 6.2;
const PAKO_RISES = 6.24;
/** All of him is out, and he still looks at the visitor. */
const PAKO_SEEN = 6.38;
const COMES_OUT = 6.42;
const STOPPED = 6.86;
const ON_HIS_FEET = 7.12;
const PRESENTED = 7.36;
/** The lever goes up again by itself: the current is cut… */
const RELEASED = 7.48;
const DARK = 7.56;
const UNDERSTOOD = 7.74;
/** … and everything goes back into the ground. */
const COLLAPSES = 7.8;
const PAKO_DOWN = 8.16;
const FACE_TO_FACE = 8.4;
const BOTH_LOOK = 8.6;
const SECONDS = 8.9;

// --- The track: straight along the front, then a circle around the temple
const RADIUS = 15.5;
const CIRCLE = 2 * Math.PI * RADIUS;
const START = -32;
const FRONT = -START;
/** Where he stands, on the rails. */
const PICKS_HIM_UP = 19;
/** Already in the bend. */
const SPED_UP = FRONT + 5;
/** Not quite back to the front: the temple stays in sight. */
const TRACK = FRONT + 0.87 * CIRCLE;
const FACING_RIGHT = Math.PI / 2;

interface OnTrack {
  x: number;
  z: number;
  turn: number;
}

function onTrack(distance: number): OnTrack {
  const angle = Math.max(0, distance - FRONT) / RADIUS;
  return {
    x: Math.min(0, START + distance) + Math.sin(angle) * RADIUS,
    z: (Math.cos(angle) - 1) * RADIUS,
    turn: FACING_RIGHT + angle,
  };
}

/** Where the temple hides all of him. */
const HIDDEN = FRONT + 0.495 * CIRCLE;
const OUT_AGAIN = FRONT + 0.525 * CIRCLE;
const PARKED = 3;

/**
 * When it is where. Slowly in front of the visitor, who sees him lounge, fast around the temple, and it takes its time
 * behind, where only Pako is to be looked at.
 */
const CART_PATH: readonly (readonly [seconds: number, distance: number])[] = [
  [WORRIED, PARKED],
  [DRAWN_BACK, PARKED - 2.5],
  [CHARGES, PARKED - 2.5],
  [KNOCKED, 9.5],
  [SEATED, PICKS_HIM_UP],
  [SEATED + 0.14, PICKS_HIM_UP + 3.5],
  [SPEEDS_UP, SPED_UP],
  [SPEEDS_UP + 0.16, SPED_UP + 7],
  [HIDES, HIDDEN],
  [COMES_OUT, OUT_AGAIN],
  [STOPPED, TRACK],
];
const cartAt = (seconds: number) =>
  onTrack(
    CART_PATH.slice(1).reduce((distance, [at, reached], rank) => {
      const [left, start] = CART_PATH[rank];
      return (
        distance + (reached - start) * progress(seconds, left, at, 'linear')
      );
    }, PARKED),
  );
/** The temple is narrower than a minecart with its rider: behind it, both are smaller, and nobody sees it. */
const sizeOnTrack = (seconds: number) =>
  1 -
  0.6 *
    (progress(seconds, HIDES - 0.08, HIDES + 0.02) -
      progress(seconds, COMES_OUT + 0.02, COMES_OUT + 0.14));
/** The joints of the rails. */
const jolt = (seconds: number) =>
  seconds > CHARGES && seconds < STOPPED
    ? Math.abs(Math.sin(seconds * 19)) * 0.8
    : 0;

// --- What he does
const LOOKING_AT_LEVER = 1.1;
const READY: DrawnPose = {
  turn: LOOKING_AT_LEVER,
  x: 1,
  bend: -0.2,
  rightArm: [-0.4, -2.3],
  leftArm: [0.5, 0.7],
  rightLeg: [0.35, -0.1],
  leftLeg: [-0.45, 0.1],
  head: [0.1, -0.1, 0],
};
/** « Watch this »: over his shoulder, to the visitor. */
const WATCH_THIS: DrawnPose = {
  ...READY,
  bend: -0.28,
  rightArm: [-0.4, -2.65],
  head: [-0.12, -1.05, 0.22],
};
const WINDING_UP: DrawnPose = {
  ...READY,
  x: 0,
  bend: -0.42,
  rightArm: [-0.2, -2.85],
  head: [0.15, -0.1, 0],
};
const PULLING: DrawnPose = {
  turn: LOOKING_AT_LEVER,
  x: 5,
  bend: 0.6,
  rightArm: [-1.45, 0.1],
  leftArm: [0.9, 0.4],
  rightLeg: [-0.8, -0.1],
  leftLeg: [0.6, 0.1],
  head: [0.1, -0.3, 0],
};
/** His eyes run after the current, along the ground, on the side of the visitor. */
const FOLLOWING: DrawnPose = {
  ...PULLING,
  turn: 0.85,
  bend: 0.25,
  rightArm: [-0.9, 0],
  leftArm: [0.5, 0.4],
  rightLeg: [-0.55, -0.1],
  leftLeg: [0.4, 0.1],
  head: [0.4, -0.75, 0],
};
/** One arm towards the cherry tree, without a look at it. */
const TOWARDS_TREE: DrawnPose = {
  turn: 0.15,
  x: -4,
  rightArm: [0.35, -0.8],
  leftArm: [-0.15, 1.75],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.35],
  lean: -0.12,
  bend: -0.1,
  head: [-0.12, -0.15, 0.12],
};
/** The arm is folded, ready to be flung out. */
const BEFORE_TREE: DrawnPose = {
  turn: 0.6,
  x: 5,
  rightArm: [0.3, -0.4],
  leftArm: [-1.5, -0.7],
  rightLeg: [-0.55, -0.15],
  leftLeg: [-0.35, 0.2],
  bend: 0.35,
  head: [-0.25, -0.5, 0],
};
/** Then both arms, and he makes room for the temple. */
const TOWARDS_TEMPLE: DrawnPose = {
  ...TOWARDS_TREE,
  turn: -0.15,
  x: -10,
  rightArm: [-0.15, -1.9],
  rightLeg: [0, -0.35],
  leftLeg: [0, 0.2],
  lean: 0.12,
  head: [-0.12, 0.15, -0.12],
};
const BEFORE_TEMPLE: DrawnPose = {
  ...TOWARDS_TREE,
  turn: 0,
  rightArm: [-1.5, 0.7],
  rightLeg: [-0.45, -0.2],
  leftLeg: [-0.45, 0.3],
  lean: -0.04,
  bend: 0.28,
  head: [-0.25, 0, 0],
};
const STAR: DrawnPose = {
  x: -13,
  rightArm: [0, -2.3],
  leftArm: [0, 2.3],
  rightLeg: [0, -0.65],
  leftLeg: [0, 0.65],
  bend: -0.12,
  head: [-0.3, 0, 0],
};
/** The one to remember, chin up. */
const TADADAM: DrawnPose = {
  ...STAR,
  rightLeg: [0, -0.32],
  leftLeg: [0, 0.32],
};
/** Down where the last hop left him, and his eyes do not leave the visitor. */
const WAITING_FOR_IT: DrawnPose = {
  ...CROUCHED,
  x: -10,
  head: [-0.5, 0.2, -0.12],
};
const ALMOST_THERE: DrawnPose = {
  ...WAITING_FOR_IT,
  bend: 0.66,
  rightArm: [1.15, -0.35],
  leftArm: [1.15, 0.35],
  rightLeg: [-0.85, -0.32],
  leftLeg: [-0.85, 0.32],
  head: [-0.62, -0.2, 0.14],
};
/** What is that behind him? */
const SEES_CART: DrawnPose = {
  ...TADADAM,
  rightArm: [0, -1.9],
  leftArm: [0, 2.15],
  lean: -0.08,
  bend: 0.08,
  turn: -0.35,
  head: [0.22, -0.95, 0],
};
/** The visitor has seen it too. */
const OH_OH: DrawnPose = {
  ...TADADAM,
  rightArm: [0, -1.15],
  leftArm: [0, 1.15],
  lean: -0.05,
  bend: 0.02,
  head: [0, 0.1, 0.24],
};
/** It draws back: he knows what comes next, and has no time left to move his feet. */
const BRACED: DrawnPose = {
  ...OH_OH,
  rightArm: [-0.3, -1.75],
  leftArm: [-0.3, 1.75],
  lean: -0.16,
  bend: -0.1,
  head: [-0.1, -0.5, 0.2],
};

/** The island works for him: hands behind his head, feet on the edge. */
const LOUNGING: DrawnPose = {
  rightArm: [-3.95, 0.3],
  leftArm: [-3.95, -0.3],
  rightLeg: [-2.0, -0.1],
  leftLeg: [-2.1, 0.12],
  bend: -0.32,
};
const FEET_UP: DrawnPose = {
  ...LOUNGING,
  rightArm: [-1.3, -0.9],
  leftArm: [-1.3, 0.9],
  rightLeg: [-2.35, -0.3],
  leftLeg: [-2.2, 0.35],
  bend: -0.1,
};

/** The minecart takes his feet away from under him. */
const SCOOPED: DrawnPose = {
  turn: 0.7,
  x: -12,
  y: 11,
  rightArm: [-2.2, -0.9],
  leftArm: [-2.2, 0.9],
  rightLeg: [-1.5, -0.3],
  leftLeg: [-1.1, 0.3],
  bend: -0.35,
  head: [-0.3, -0.5, 0.15],
};

/** As far as his neck goes. */
const NECK = 1.35;
/** Over one shoulder on the way out, over the other on the way back: he changes behind the temple. */
const towardsVisitor = (turn: number) =>
  mix(
    -Math.min(turn, NECK),
    clamp(2 * Math.PI - turn, -NECK, NECK),
    progress(turn, 1.05 * Math.PI, 1.35 * Math.PI),
  );

/** Sitting in the minecart, wherever it is; `up` is what the shock throws him to. */
function sitting(at: number, pose: DrawnPose = LOUNGING, up = 0): Keyframe {
  const { x, z, turn } = cartAt(at);
  const size = sizeOnTrack(at);
  return {
    at,
    ease: 'linear',
    pose: {
      ...pose,
      turn,
      head: [0.1, towardsVisitor(turn), 0],
      x: x - Math.sin(turn) * 3 * size,
      z: z - Math.cos(turn) * 3 * size,
      y: 10.5 * size + up + jolt(at),
      size,
    },
  };
}

/** He gets over it, then settles down: hands behind his head, one foot beating time. */
function rider(seconds: number): DrawnPose {
  const { rightArm, leftArm, rightLeg, leftLeg, bend } = mixPoses(
    complete(FEET_UP),
    complete(LOUNGING),
    progress(seconds, RECLINES, RECLINES + 0.26),
  );
  const beating =
    Math.max(0, Math.sin((seconds - RECLINES) * 30)) *
    (progress(seconds, RECLINES + 0.18, RECLINES + 0.24) -
      progress(seconds, SPEEDS_UP - 0.04, SPEEDS_UP));
  return {
    rightArm,
    leftArm,
    rightLeg,
    leftLeg: [leftLeg[0] - 0.35 * beating, leftLeg[1]],
    bend,
  };
}

const RIDE_FROM = SEATED + 0.28;
const RIDE_STEPS = 144;
const ride = Array.from({ length: RIDE_STEPS }, (_, step) => {
  const at = mix(RIDE_FROM, STOPPED, step / (RIDE_STEPS - 1));
  return sitting(at, rider(at));
});

/** « Et voilà » : towards the island. */
const PRESENTING: DrawnPose = turned(
  {
    turn: -0.1,
    x: -13,
    z: 5,
    rightArm: [0.25, -0.75],
    leftArm: [-0.2, 2.1],
    rightLeg: [0, -0.2],
    leftLeg: [0, 0.3],
    bend: -0.1,
    lean: 0.08,
    head: [-0.2, 0, -0.1],
  },
  1,
);
const WATCHING_PAKO: DrawnPose = {
  ...PRESENTING,
  rightArm: [0.25, -0.75],
  leftArm: [0.1, 0.25],
  lean: 0,
  bend: -0.05,
  head: [0.05, 0.75, -0.1],
};
/** Who touched the lever? */
const LEVER_UP: DrawnPose = {
  ...PRESENTING,
  leftArm: [-0.15, 1.45],
  lean: 0.02,
  bend: 0.05,
  head: [0.12, 0.8, 0],
};
/** That is all that is left. */
const TO_THE_VISITOR: DrawnPose = {
  ...WATCHING_PAKO,
  rightArm: [0.1, -0.45],
  leftArm: [0.1, 0.45],
  head: [0.02, 0.1, -0.2],
};
const FLUNG: DrawnPose = {
  ...PRESENTING,
  x: -13,
  y: 13,
  z: 2,
  rightArm: [-0.4, -1.9],
  leftArm: [-0.4, 1.9],
  rightLeg: [-0.9, -0.3],
  leftLeg: [0.5, 0.3],
  bend: 0.3,
  lean: -0.2,
};

const frames: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.14, pose: READY, ease: 'snap' },
  { at: EYED, pose: WATCH_THIS },
  { at: PULLED - 0.1, pose: WINDING_UP },
  { at: PULLED, pose: { ...PULLING, bend: 0.72 }, ease: 'drop' },
  { at: PULLED + 0.1, pose: PULLING },
  { at: PULLED + 0.3, pose: FOLLOWING },
  { at: TA - 0.08, pose: BEFORE_TREE },
  { at: TA + 0.02, pose: { ...TOWARDS_TREE, x: 0, y: 4 }, ease: 'snap' },
  { at: TA + 0.12, pose: { ...TOWARDS_TREE, bend: 0.06 }, ease: 'drop' },
  { at: TA + 0.22, pose: TOWARDS_TREE },
  { at: DA - 0.08, pose: BEFORE_TEMPLE },
  { at: DA + 0.02, pose: { ...TOWARDS_TEMPLE, x: -7.5, y: 4 }, ease: 'snap' },
  { at: DA + 0.12, pose: { ...TOWARDS_TEMPLE, bend: 0.06 }, ease: 'drop' },
  { at: DA + 0.22, pose: TOWARDS_TEMPLE },
  { at: DA + 0.38, pose: WAITING_FOR_IT },
  { at: WAITED, pose: ALMOST_THERE },
  { at: DAM + 0.1, pose: { ...STAR, x: -12, y: 12 }, ease: 'snap' },
  { at: LANDED, pose: TADADAM, ease: 'drop' },
  { at: LANDED + 0.08, pose: { ...TADADAM, bend: 0.16, head: [0, 0, 0] } },
  { at: LANDED + 0.2, pose: { ...TADADAM, bend: -0.17 } },
  { at: PROUD_OF_IT, pose: TADADAM },
  { at: CART_SEEN - 0.16, pose: { ...TADADAM, bend: -0.16 } },
  { at: CART_SEEN, pose: SEES_CART },
  { at: WORRIED, pose: OH_OH },
  { at: CHARGES, pose: BRACED },
  { at: KNOCKED, pose: { ...BRACED, lean: -0.2 } },
  { at: KNOCKED + 0.1, pose: SCOOPED },
  sitting(SEATED + 0.08, FEET_UP, 5),
  sitting(SEATED + 0.18, FEET_UP, 0),
  sitting(SEATED + 0.23, FEET_UP, 1.4),
  ...ride,
  { at: STOPPED + 0.12, pose: FLUNG },
  { at: ON_HIS_FEET, pose: { ...PRESENTING, bend: 0.3 }, ease: 'drop' },
  { at: ON_HIS_FEET + 0.14, pose: { ...PRESENTING, y: 1 }, ease: 'snap' },
  { at: PRESENTED, pose: PRESENTING },
  { at: DARK, pose: { ...PRESENTING, bend: -0.06 } },
  { at: UNDERSTOOD, pose: LEVER_UP },
  // The arm goes down: Pako must be seen
  { at: COLLAPSES + 0.16, pose: { ...WATCHING_PAKO, head: [-0.2, 0.7, 0] } },
  { at: PAKO_DOWN, pose: { ...WATCHING_PAKO, head: [0.15, 0.7, 0] } },
  { at: FACE_TO_FACE, pose: { ...WATCHING_PAKO, bend: 0.08 } },
  { at: BOTH_LOOK, pose: TO_THE_VISITOR },
  { at: SECONDS, pose: TO_THE_VISITOR },
];

// --- What the lever brings out of the ground
const LEVER: PropPlace = { x: 19, y: 0, z: 4, turn: LOOKING_AT_LEVER };

/** What the current goes through: it lights up, and goes out with the lever. */
function powered(
  model: PropModel,
  { from, to, lights }: { from: number; to: number; lights: number },
  place: PropPlace,
): PropTrack {
  return {
    model,
    placeAt: (seconds) => ({
      ...place,
      shade:
        progress(seconds, lights, lights + 0.05) -
        progress(seconds, RELEASED, RELEASED + 0.08),
      size: sizeBetween(seconds, from, to),
    }),
  };
}

/** From the lever to the cherry tree on one side, to him on the other: the track then takes its place. */
const DUST_PLACES = [13, 25, 8, 30, 3, -2, -7, -12, -17] as const;
const dust = (x: number, rank: number) =>
  powered(
    REDSTONE_DUST,
    {
      from: 0,
      to: DAM + 0.16,
      lights: PULLED + (rank * (TA - 0.04 - PULLED)) / DUST_PLACES.length,
    },
    { x, y: 0, z: 3 },
  );

/** The circle lays itself, one piece after the other. */
const PIECES = 12;
const circleRails = Array.from({ length: PIECES }, (_, rank) => {
  const part = (rank + 0.5) / PIECES;
  const from = DAM + 0.05 + part * 0.3;
  return powered(
    BEND_RAIL,
    { from, to: COLLAPSES + 0.3, lights: from + 0.1 },
    { ...onTrack(FRONT + part * CIRCLE), y: 0 },
  );
});

const TEMPLE = { x: 0, z: -17, turn: -0.14 };
/** One floor out of the other. */
const STOREYS_COME = [DA, DAM, DAM + 0.09] as const;
const SHRINKS = [COLLAPSES, PAKO_DOWN - 0.06] as const;
const bottomOf = (rank: number) =>
  STOREY_HEIGHTS.slice(0, rank).reduce((sum, height) => sum + height, 0);
const BEDROOM = bottomOf(STOREYS_COME.length);

/** The whole temple in one: its floors stay on top of each other while it goes away. */
const templeSize = (seconds: number) =>
  1 - progress(seconds, ...SHRINKS, 'drop');
/** It comes closer as it shrinks, on the side where he does not stand: Pako must be seen until the end. */
const templeAt = (seconds: number) => {
  const gone = 1 - templeSize(seconds);
  return { ...TEMPLE, x: TEMPLE.x + 9 * gone, z: TEMPLE.z + 13 * gone };
};

function storey(rank: number): PropTrack {
  const comes = STOREYS_COME[rank];
  const from = bottomOf(Math.max(0, rank - 1));
  return {
    model: PAGODA_STOREYS[rank],
    placeAt: (seconds) => ({
      ...templeAt(seconds),
      y:
        mix(
          from,
          bottomOf(rank),
          progress(seconds, comes, comes + 0.18, 'snap'),
        ) * templeSize(seconds),
      size: sizeBetween(seconds, comes, SECONDS) * templeSize(seconds),
    }),
  };
}

const TOP_COMES = DAM + 0.16;
/** Down to the ground on what is left of the temple, he goes away last, his roof still on his head. */
const PAKO_LEAVES = SECONDS - 0.06;
/** His eyes under the roof, then all of his head. */
const pakoUp = (seconds: number) =>
  0.4 * progress(seconds, PAKO_PEEKS, PAKO_PEEKS + 0.14, 'snap') +
  0.6 * progress(seconds, PAKO_RISES, PAKO_RISES + 0.18, 'snap');

/** Where he looks, one after the other: 0 at the visitor. */
const PAKO_LOOKS: readonly (readonly [
  seconds: number,
  turn: number,
  takes?: number,
])[] = [
  // Is it over? He looks for the noise, on both sides, long enough to see that there is nobody
  [PAKO_PEEKS + 0.16, -0.55, 0.06],
  [PAKO_PEEKS + 0.3, 0.5, 0.07],
  [PAKO_LOOKED - 0.06, 0, 0.06],
  // There is the minecart
  [PAKO_SEEN, -0.75],
  [ON_HIS_FEET + 0.08, 0],
  // The one who stands next to him
  [PAKO_DOWN + 0.08, -0.95],
  [FACE_TO_FACE + 0.04, 0],
];
const pakoTurn = (seconds: number) =>
  PAKO_LOOKS.reduce(
    (turn, [from, looks, takes = 0.12]) =>
      mix(turn, looks, progress(seconds, from, from + takes)),
    0,
  );

function pakoAt(seconds: number, onScreen = seconds): PropPlace {
  const chewing = 0.035 * Math.sin(onScreen * 9);
  const landing = pulse(seconds, PAKO_DOWN, 0.16) * Math.sin(seconds * 40);
  return {
    ...templeAt(seconds),
    y: BEDROOM * templeSize(seconds) - PAKO_HEIGHT * (1 - pakoUp(seconds)),
    turn: -0.15 + pakoTurn(seconds),
    spin: chewing * pakoUp(seconds) + 0.1 * landing,
    size: seconds < PAKO_PEEKS ? 0 : sizeBetween(seconds, 0, PAKO_LEAVES),
  };
}

function topAt(seconds: number, onScreen = seconds): PropPlace {
  const pako = pakoAt(seconds, onScreen);
  const up = pakoUp(seconds);
  const lands = mix(
    bottomOf(1),
    BEDROOM,
    progress(seconds, TOP_COMES, TOP_COMES + 0.18, 'snap'),
  );
  const size = sizeBetween(seconds, TOP_COMES, PAKO_LEAVES);
  return {
    ...pako,
    turn: mix(TEMPLE.turn, pako.turn ?? 0, up),
    // Pushed back like a hat: his eyes must be seen
    roll: -0.22 * up,
    y: up > 0 ? pako.y + PAKO_HEIGHT * size : lands,
    size,
  };
}

/** « Ta », « da », a silence, « DAM »: then each gag waits for the visitor to see it coming. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'watch-this', until: EYED, hold: 0.3 },
    { name: 'pulls', until: PULLED, hold: 0.1 },
    { name: 'current-runs', until: TA - 0.08 },
    { name: 'ta', until: TA + 0.22, hold: 0.2 },
    { name: 'da', until: DA + 0.22, hold: 0.2 },
    { name: 'wait-for-it', until: WAITED, hold: 0.25 },
    { name: 'dam', until: LANDED },
    { name: 'tadadam', until: PROUD_OF_IT, hold: 0.55 },
    { name: 'what-is-that', until: CART_SEEN, hold: 0.25 },
    { name: 'oh-oh', until: WORRIED, hold: 0.3 },
    { name: 'draws-back', until: CHARGES, lasts: 0.2 },
    { name: 'charges', until: KNOCKED },
    { name: 'picked-up', until: RECLINES },
    { name: 'lounges', until: SPEEDS_UP, lasts: 1.6 },
    { name: 'around', until: HIDES },
    { name: 'nobody', until: PAKO_PEEKS, lasts: 0.32 },
    { name: 'who-is-there', until: PAKO_PEEKS + 0.16, hold: 0.1 },
    { name: 'looks-around', until: PAKO_LOOKED, lasts: 1.1, hold: 0.25 },
    { name: 'pako-rises', until: PAKO_SEEN, hold: 0.25 },
    { name: 'comes-out', until: STOPPED },
    { name: 'flung', until: ON_HIS_FEET },
    { name: 'et-voila', until: PRESENTED, hold: 0.45 },
    { name: 'click', until: DARK, hold: 0.2 },
    { name: 'who-did-that', until: UNDERSTOOD, hold: 0.25 },
    { name: 'collapses', until: PAKO_DOWN },
    { name: 'face-to-face', until: FACE_TO_FACE, hold: 0.3 },
    { name: 'both-look', until: BOTH_LOOK, hold: 0.45 },
  ],
};

/**
 * In Season 4, he wants his island Chômagetopia to be almost self-sufficient, « car je suis...
 * TheRedstoneMaker (tadadam) !!! »: factories, cherry trees made by hand out of wool, a temple « pour frimer »
 * with an automatic minecart station under it, and his bedroom at the top, where Pako lives, the llama that he was
 * given: fiches x-trous-40, x-archive-06, c145, places s4-temple-de-la-montagne-de-chomagetopia and
 * s4-gare-a-minecart-de-chomagetopia. The one lever that starts it all is ours.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption:
      '«\u00a0(tadadam)\u00a0!!!\u00a0»\u00a0: son île quasi autonome, Saison\u00a04',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames,
    props: [
      standing(LEVER_STONE, { from: -0.08, to: SECONDS - 0.08 }, LEVER),
      {
        model: LEVER_HANDLE,
        placeAt: (seconds) => ({
          ...LEVER,
          y: 6 * sizeBetween(seconds, -0.08, SECONDS - 0.08),
          roll:
            -0.6 +
            1.3 *
              (progress(seconds, PULLED - 0.06, PULLED, 'drop') -
                progress(seconds, RELEASED - 0.1, RELEASED, 'snap')),
          size: sizeBetween(seconds, -0.08, SECONDS - 0.08),
        }),
      },
      ...DUST_PLACES.map(dust),
      {
        model: CHERRY_TREE,
        placeAt: (seconds) => ({
          x: 29,
          y: 0,
          z: -6,
          turn: 0.3,
          // The shocks of the temple shake it
          spin: Math.sin(seconds * 45) * 0.06 * pulse(seconds, DAM + 0.1, 0.25),
          size: sizeBetween(seconds, TA, COLLAPSES + 0.34),
        }),
      },
      ...STOREYS_COME.map((_, rank) => storey(rank)),
      { model: PAKO, placeAt: pakoAt },
      { model: PAGODA_TOP, placeAt: topAt },
      powered(
        RAILS,
        { from: DAM, to: COLLAPSES + 0.3, lights: DAM + 0.1 },
        { x: -15, y: 0, z: 0 },
      ),
      ...circleRails,
      {
        model: MINECART,
        placeAt: (seconds, onScreen = seconds) => ({
          ...cartAt(seconds),
          // It cannot wait
          y:
            0.6 +
            jolt(seconds) +
            (seconds < CHARGES ? Math.abs(Math.sin(onScreen * 34)) : 0),
          // It rears up when it stops
          roll: arc(seconds, STOPPED, STOPPED + 0.2) * 0.3,
          size:
            sizeOnTrack(seconds) *
            sizeBetween(seconds, CART_COMES, COLLAPSES + 0.24),
        }),
      },
    ],
    bursts: [
      {
        at: PULLED,
        kind: REDSTONE_SPARKS,
        count: 14,
        from: [18, 13, 7],
        width: 4,
      },
      {
        at: PULLED + 0.04,
        until: TA - 0.08,
        kind: REDSTONE_SPARKS,
        count: 8,
        from: [6, 1, 4],
        width: 28,
      },
      { at: TA, kind: 'dust', count: 8, from: [29, 1, 0], width: 10 },
      {
        at: TA + 0.1,
        until: STOPPED,
        kind: PETALS,
        count: 22,
        from: [29, 19, 2],
        width: 14,
      },
      { at: DA, kind: 'dust', count: 10, from: [2, 1, -5], width: 24 },
      {
        at: DAM + 0.12,
        kind: 'gold',
        count: 20,
        from: [0, 34, -8],
        width: 14,
      },
      { at: LANDED, kind: 'dust', count: 8, from: [-13, 1, 5], width: 14 },
      {
        at: CART_COMES + 0.06,
        kind: 'dust',
        count: 4,
        from: [-28, 1, 4],
        width: 8,
      },
      { at: KNOCKED, kind: 'dust', count: 6, from: [-14, 5, 5], width: 6 },
      { at: STOPPED, kind: 'gold', count: 6, from: [-7, 1, -4], width: 6 },
      {
        at: COLLAPSES + 0.18,
        kind: 'dust',
        count: 10,
        from: [0, 1, -5],
        width: 26,
      },
    ],
    shocks: [TA, DA, LANDED],
  },
};
