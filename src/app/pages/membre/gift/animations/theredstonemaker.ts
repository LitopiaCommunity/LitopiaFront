import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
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

const PULLED = 0.28;
const TA = 0.45;
const DA = 0.8;
const DAM = 1.15;
const LANDED = 1.46;
const CART_COMES = 1.5;
const SEATED = 1.86;
const PAKO_COMES = 2.46;
const SPEEDS_UP = 2.36;
const STOPPED = 3.24;
const ON_HIS_FEET = 3.5;
/** The lever goes up again by itself: everything goes back into the ground. */
const RELEASED = 3.86;
const SECONDS = 4.36;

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

/** Slowly in front of the visitor, who sees him lounge, then fast. */
const cartAt = (seconds: number) =>
  onTrack(
    PICKS_HIM_UP * progress(seconds, CART_COMES, SEATED, 'linear') +
      (SPED_UP - PICKS_HIM_UP) *
        progress(seconds, SEATED, SPEEDS_UP, 'linear') +
      (TRACK - SPED_UP) * progress(seconds, SPEEDS_UP, STOPPED, 'linear'),
  );
/** The joints of the rails. */
const jolt = (seconds: number) =>
  seconds < STOPPED ? Math.abs(Math.sin(seconds * 19)) * 0.8 : 0;

// --- What he does
const LOOKING_AT_LEVER = 0.75;
const READY: DrawnPose = {
  turn: LOOKING_AT_LEVER,
  x: 1,
  y: 2,
  bend: -0.3,
  rightArm: [-0.4, -2.65],
  leftArm: [0.5, 0.7],
  rightLeg: [0.35, -0.1],
  leftLeg: [-0.45, 0.1],
  head: [-0.1, -0.7, 0.1],
};
const PULLING: DrawnPose = {
  turn: LOOKING_AT_LEVER,
  x: 7,
  z: 3,
  bend: 0.6,
  rightArm: [-1.45, 0.1],
  leftArm: [0.9, 0.4],
  rightLeg: [-0.8, -0.1],
  leftLeg: [0.6, 0.1],
  head: [0.1, -0.3, 0],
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
const crouched = (x: number): DrawnPose => ({ ...CROUCHED, x });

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

/** Sitting in the minecart, wherever it is; `up` is what the shock throws him to. */
function sitting(at: number, pose: DrawnPose = LOUNGING, up = 0): Keyframe {
  const { x, z, turn } = cartAt(at);
  return {
    at,
    ease: 'linear',
    pose: {
      ...pose,
      turn,
      // At the visitor, wherever the minecart goes
      head: [0.1, -Math.sin(turn) * 1.15, 0],
      x: x - Math.sin(turn) * 3,
      z: z - Math.cos(turn) * 3,
      y: 10.5 + up + jolt(at),
    },
  };
}

const RIDE_STEPS = 28;
const RIDE_FROM = SEATED + 0.24;
const ride = Array.from({ length: RIDE_STEPS }, (_, step) =>
  sitting(mix(RIDE_FROM, STOPPED, step / (RIDE_STEPS - 1))),
);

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
  { at: 0.11, pose: READY, ease: 'snap' },
  { at: 0.17, pose: { ...READY, y: 2.5, bend: -0.36 } },
  { at: PULLED, pose: PULLING, ease: 'drop' },
  { at: PULLED + 0.07, pose: PULLING },
  { at: TA + 0.03, pose: { ...TOWARDS_TREE, y: 3 }, ease: 'snap' },
  { at: TA + 0.13, pose: TOWARDS_TREE, ease: 'drop' },
  { at: DA - 0.1, pose: { ...TOWARDS_TREE, bend: 0.12 } },
  { at: DA + 0.03, pose: { ...TOWARDS_TEMPLE, y: 3 }, ease: 'snap' },
  { at: DA + 0.13, pose: TOWARDS_TEMPLE, ease: 'drop' },
  { at: DAM - 0.08, pose: crouched(-11) },
  { at: DAM + 0.12, pose: { ...STAR, y: 11 } },
  { at: LANDED, pose: TADADAM, ease: 'drop' },
  { at: LANDED + 0.06, pose: { ...TADADAM, bend: 0.05, y: 0 } },
  { at: LANDED + 0.14, pose: TADADAM },
  // Something comes… he looks at it, then at the visitor
  { at: LANDED + 0.24, pose: { ...TADADAM, head: [0.1, -1, 0] } },
  { at: SEATED - 0.06, pose: { ...TADADAM, head: [-0.05, 0.1, 0.2] } },
  sitting(SEATED + 0.05, FEET_UP, 5),
  sitting(SEATED + 0.13, FEET_UP, 0),
  ...ride,
  { at: STOPPED + 0.12, pose: FLUNG },
  { at: ON_HIS_FEET, pose: { ...PRESENTING, bend: 0.3 }, ease: 'drop' },
  { at: ON_HIS_FEET + 0.14, pose: { ...PRESENTING, y: 1 }, ease: 'snap' },
  { at: ON_HIS_FEET + 0.24, pose: PRESENTING },
  { at: SECONDS, pose: PRESENTING },
];

// --- What the lever brings out of the ground
const LEVER: PropPlace = { x: 17, y: 0, z: 13, turn: LOOKING_AT_LEVER };

/** From the lever to the cherry tree on one side, to the rails on the other: the current runs along it. */
const DUST_PLACES = [11, 24, 6, 29, 1, -4, -9, -14, -19] as const;
function dust(x: number, rank: number): PropTrack {
  const lights = PULLED + (rank * (TA - PULLED)) / DUST_PLACES.length;
  const place = { x, y: 0, z: 9.5 };
  return {
    model: REDSTONE_DUST,
    placeAt: (seconds) => ({
      ...place,
      shade:
        progress(seconds, lights, lights + 0.05) -
        progress(seconds, RELEASED, RELEASED + 0.1),
      size: sizeBetween(seconds, 0, RELEASED + 0.34),
    }),
  };
}

/** The circle lays itself, one piece after the other. */
const PIECES = 12;
const circleRails = Array.from({ length: PIECES }, (_, rank): PropTrack => {
  const part = (rank + 0.5) / PIECES;
  return standing(
    BEND_RAIL,
    { from: DAM + 0.05 + part * 0.3, to: RELEASED + 0.3 },
    { ...onTrack(FRONT + part * CIRCLE), y: 0 },
  );
});

const TEMPLE = { x: 0, z: -17, turn: -0.14 };
/** One floor out of the other. */
const STOREYS_COME = [DA, DAM, DAM + 0.09] as const;
const SINKING = [RELEASED + 0.02, RELEASED + 0.3] as const;
const bottomOf = (rank: number) =>
  STOREY_HEIGHTS.slice(0, rank).reduce((sum, height) => sum + height, 0);
const BEDROOM = bottomOf(STOREYS_COME.length);

/** How much of the temple is above the ground. */
const above = (seconds: number) => 1 - progress(seconds, ...SINKING, 'drop');

function storey(rank: number): PropTrack {
  const comes = STOREYS_COME[rank];
  const from = bottomOf(Math.max(0, rank - 1));
  return {
    model: PAGODA_STOREYS[rank],
    placeAt: (seconds) => ({
      ...TEMPLE,
      y:
        mix(
          from,
          bottomOf(rank),
          progress(seconds, comes, comes + 0.18, 'snap'),
        ) * above(seconds),
      size: sizeBetween(seconds, comes, SINKING[1]),
    }),
  };
}

const TOP_COMES = DAM + 0.16;
/** He goes away last, his roof still on his head. */
const PAKO_LEAVES = SECONDS - 0.03;
/** From his bedroom down to nothing, then up again. */
const pakoUp = (seconds: number) =>
  progress(seconds, PAKO_COMES, PAKO_COMES + 0.24, 'snap');

function pakoAt(seconds: number): PropPlace {
  // Where the minecart went, then the visitor
  const following =
    progress(seconds, 2.84, 3.02) - progress(seconds, 3.56, 3.72);
  return {
    x: TEMPLE.x,
    y: BEDROOM * above(seconds) - PAKO_HEIGHT * (1 - pakoUp(seconds)),
    z: TEMPLE.z,
    turn: -0.15 - following * 0.75,
    spin: Math.sin(progress(seconds, 2.6, 2.84, 'linear') * 2 * Math.PI) * 0.12,
    size: seconds < PAKO_COMES ? 0 : sizeBetween(seconds, 0, PAKO_LEAVES),
  };
}

function topAt(seconds: number): PropPlace {
  const pako = pakoAt(seconds);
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
    caption: '« (tadadam) !!! » : son île quasi autonome, Saison\u00a04',
    seconds: SECONDS,
    zoom: 1,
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
          size: sizeBetween(seconds, TA, RELEASED + 0.36),
        }),
      },
      ...STOREYS_COME.map((_, rank) => storey(rank)),
      { model: PAKO, placeAt: pakoAt },
      { model: PAGODA_TOP, placeAt: topAt },
      standing(
        RAILS,
        { from: DAM, to: RELEASED + 0.3 },
        { x: -15, y: 0, z: 0 },
      ),
      ...circleRails,
      {
        model: MINECART,
        placeAt: (seconds) => ({
          ...cartAt(seconds),
          y: 0.6 + jolt(seconds),
          // It rears up when it stops
          roll: arc(seconds, STOPPED, STOPPED + 0.2) * 0.3,
          size: sizeBetween(seconds, CART_COMES - 0.06, RELEASED + 0.24),
        }),
      },
    ],
    bursts: [
      {
        at: PULLED,
        kind: REDSTONE_SPARKS,
        count: 14,
        from: [18, 13, 16],
        width: 4,
      },
      {
        at: PULLED + 0.04,
        until: TA,
        kind: REDSTONE_SPARKS,
        count: 8,
        from: [4, 1, 10],
        width: 28,
      },
      { at: TA, kind: 'dust', count: 8, from: [29, 1, 0], width: 10 },
      {
        at: TA + 0.1,
        until: 3.3,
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
      { at: STOPPED, kind: 'gold', count: 6, from: [-7, 1, -4], width: 6 },
      {
        at: RELEASED + 0.2,
        kind: 'dust',
        count: 10,
        from: [0, 1, -5],
        width: 26,
      },
    ],
    shocks: [TA, DA, LANDED],
  },
};
