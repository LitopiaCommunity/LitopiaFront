import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  clamp,
  type DrawnPose,
  mix,
} from '../../../../characters/animation/pose';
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
/** Its front is in his legs. */
const KNOCKED = 1.68;
const SEATED = 1.86;
const PAKO_COMES = 2.46;
const SPEEDS_UP = 2.36;
const STOPPED = 3.24;
const ON_HIS_FEET = 3.5;
/** The lever goes up again by itself: everything goes back into the ground. */
const RELEASED = 3.76;
const SECONDS = 4.44;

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

/** Where the temple starts to hide him, and where he comes out on the other side. */
const HIDDEN = FRONT + 0.36 * CIRCLE;
const OUT_AGAIN = FRONT + 0.62 * CIRCLE;
const HIDES = 2.66;
const COMES_OUT = 2.8;

/** Slowly in front of the visitor, who sees him lounge, then fast, above all behind the temple. */
const cartAt = (seconds: number) =>
  onTrack(
    PICKS_HIM_UP * progress(seconds, CART_COMES, SEATED, 'linear') +
      (SPED_UP - PICKS_HIM_UP) *
        progress(seconds, SEATED, SPEEDS_UP, 'linear') +
      (HIDDEN - SPED_UP) * progress(seconds, SPEEDS_UP, HIDES, 'linear') +
      (OUT_AGAIN - HIDDEN) * progress(seconds, HIDES, COMES_OUT, 'linear') +
      (TRACK - OUT_AGAIN) * progress(seconds, COMES_OUT, STOPPED, 'linear'),
  );
/** The joints of the rails. */
const jolt = (seconds: number) =>
  seconds < STOPPED ? Math.abs(Math.sin(seconds * 19)) * 0.8 : 0;

// --- What he does
const LOOKING_AT_LEVER = 1.1;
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
  x: 5,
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
  return {
    at,
    ease: 'linear',
    pose: {
      ...pose,
      turn,
      head: [0.1, towardsVisitor(turn), 0],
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
const WATCHING_PAKO: DrawnPose = {
  ...PRESENTING,
  rightArm: [0.25, -0.75],
  leftArm: [0.1, 0.25],
  lean: 0,
  bend: -0.05,
  head: [0.05, 0.75, -0.1],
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
  // Something comes… he looks at it, then at the visitor
  { at: LANDED + 0.14, pose: { ...TADADAM, head: [0.1, -1, 0] } },
  { at: KNOCKED, pose: { ...TADADAM, head: [-0.05, 0.1, 0.2] } },
  { at: KNOCKED + 0.1, pose: SCOOPED },
  sitting(SEATED + 0.05, FEET_UP, 5),
  sitting(SEATED + 0.13, FEET_UP, 0),
  ...ride,
  { at: STOPPED + 0.12, pose: FLUNG },
  { at: ON_HIS_FEET, pose: { ...PRESENTING, bend: 0.3 }, ease: 'drop' },
  { at: ON_HIS_FEET + 0.14, pose: { ...PRESENTING, y: 1 }, ease: 'snap' },
  { at: ON_HIS_FEET + 0.24, pose: PRESENTING },
  { at: RELEASED, pose: PRESENTING },
  // The arm goes down: Pako must be seen
  { at: RELEASED + 0.16, pose: WATCHING_PAKO },
  { at: SECONDS, pose: WATCHING_PAKO },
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
      lights: PULLED + (rank * (TA - PULLED)) / DUST_PLACES.length,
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
    { from, to: RELEASED + 0.3, lights: from + 0.1 },
    { ...onTrack(FRONT + part * CIRCLE), y: 0 },
  );
});

const TEMPLE = { x: 0, z: -17, turn: -0.14 };
/** One floor out of the other. */
const STOREYS_COME = [DA, DAM, DAM + 0.09] as const;
const SHRINKS = [RELEASED + 0.02, RELEASED + 0.28] as const;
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
const PAKO_LEAVES = SECONDS - 0.02;
/** From his bedroom down to nothing, then up again. */
const pakoUp = (seconds: number) =>
  progress(seconds, PAKO_COMES, PAKO_COMES + 0.24, 'snap');

function pakoAt(seconds: number): PropPlace {
  // Where the minecart went, then the visitor
  const following =
    progress(seconds, 2.84, 3.02) - progress(seconds, 3.56, 3.72);
  return {
    ...templeAt(seconds),
    y: BEDROOM * templeSize(seconds) - PAKO_HEIGHT * (1 - pakoUp(seconds)),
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
    caption:
      '«\u00a0(tadadam)\u00a0!!!\u00a0»\u00a0: son île quasi autonome, Saison\u00a04',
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
      powered(
        RAILS,
        { from: DAM, to: RELEASED + 0.3, lights: DAM + 0.1 },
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
        from: [18, 13, 7],
        width: 4,
      },
      {
        at: PULLED + 0.04,
        until: TA,
        kind: REDSTONE_SPARKS,
        count: 8,
        from: [6, 1, 4],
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
      { at: KNOCKED, kind: 'dust', count: 6, from: [-14, 5, 5], width: 6 },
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
