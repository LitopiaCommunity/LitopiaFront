import {
  alternate,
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
import {
  bedrock,
  BLAST,
  BOTH_FLAMES,
  CYAN_FLAME,
  HANGING_SAND,
  LITTLE_CACTUS,
  MACHINE_BACK,
  MACHINE_FRONT,
  ORANGE_FLAME,
  SAND_SPRAY,
  sandChunk,
  signalBar,
  TNT,
} from './shaevelgo-props';

const SECONDS = 4.5;

// The desert: four layers of sand on the bedrock
const ROCK = 1.5;
const LAYER = 2.7;
const LAYERS = 4;
const COLUMNS = 4;
const COLUMN = 9;
const DEPTH = 16;
const floorAfter = (passes: number) => ROCK + LAYER * (LAYERS - passes);

/** Seen from a corner: three of its sides show. */
const SITE_TURN = 0.38;

/** From the desert to where he stands: both have the same middle. */
function onSite({ x, z, turn = 0, ...place }: PropPlace): PropPlace {
  return {
    ...place,
    x: x * Math.cos(SITE_TURN) + z * Math.sin(SITE_TURN),
    z: z * Math.cos(SITE_TURN) - x * Math.sin(SITE_TURN),
    turn: turn + SITE_TURN,
  };
}

// The server gets stuck, and everything that it moves with it: he does not
const STUCK = 1.64;
const RESTART = 2.84;

/** The clock of the server: it stops while the server is stuck. */
function serverTime(seconds: number): number {
  return seconds < RESTART
    ? Math.min(seconds, STUCK)
    : STUCK + seconds - RESTART;
}

// The machine goes from one side of the desert to the other, one layer lower every time
const EDGE = 22;
const PASSES = [
  { from: 0.34, to: 0.68 },
  { from: 0.75, to: 1.07 },
  { from: 1.13, to: 1.43 },
  { from: 1.49, to: 1.79 },
];
const MIDDLES = PASSES.map(({ from, to }) => (from + to) / 2);
const MACHINE_HEIGHT = 5.6;
const MOUTH = 9;
const sideOf = (pass: number) => (pass % 2 === 0 ? 1 : -1);

// Then it comes back to him
const BACK = 3.18;
const NEXT_TO_HIM = 3.52;
const HOME = -19.5;
const GONE = SECONDS - 0.12;

function comingBack(seconds: number): PropPlace {
  // Three pushes of the piston
  const length = (NEXT_TO_HIM - BACK) / 3;
  const pushes = [0, 1, 2].reduce(
    (sum, push) =>
      sum +
      progress(
        seconds,
        BACK + push * length,
        BACK + (push + 0.7) * length,
        'snap',
      ),
    0,
  );
  const joy = pulse(seconds, 3.72, 0.12) + pulse(seconds, 3.96, 0.12);
  return {
    x: mix(-EDGE - 6, HOME, pushes / 3),
    y: 9 + Math.sin((seconds - BACK) * 6) * 0.5,
    z: 0,
    turn: Math.PI / 2 + SITE_TURN / 2,
    size: (1 + joy * 0.26) * sizeBetween(seconds, BACK - 0.06, GONE),
  };
}

function machineAt(seconds: number): PropPlace {
  if (seconds >= BACK - 0.06) {
    return comingBack(seconds);
  }
  const now = serverTime(seconds);
  const started = PASSES.filter(({ from }) => now >= from).length;
  const pass = Math.max(0, started - 1);
  const { from, to } = PASSES[pass];
  const side = sideOf(pass);
  // Between two passes, it goes down and turns around
  const next = PASSES[pass + 1];
  const around = next ? progress(now, to, next.from) : 0;
  return onSite({
    x: mix(-EDGE, EDGE, progress(now, from, to, 'linear')) * side,
    y: floorAfter(pass + 1) - LAYER * around,
    z: 0,
    turn: (side * Math.PI) / 2 + around * Math.PI,
    size:
      progress(seconds, 0, 0.1, 'snap') -
      (next ? 0 : progress(now, to, to + 0.08)),
  });
}

/** The piston pushes the front half away, then pulls the back half. */
function gapAt(seconds: number): number {
  const push = Math.sin(serverTime(seconds) * 2 * Math.PI * 9);
  return 1.1 + push * 1.1;
}

function machineFrontAt(seconds: number): PropPlace {
  const { x, y, z, turn = 0, size = 1 } = machineAt(seconds);
  const gap = gapAt(seconds) * size;
  return {
    x: x + Math.sin(turn) * gap,
    y,
    z: z + Math.cos(turn) * gap,
    turn,
    size,
  };
}

/** When the mouth of the machine reaches a place, on the clock of the server. */
function eatenAt(x: number, pass: number): number {
  const { from, to } = PASSES[pass];
  const mouth = x * sideOf(pass) - MOUTH;
  return mix(from, to, (mouth + EDGE) / (2 * EDGE));
}

function edible(
  model: PropTrack['model'],
  { x, y, z = 0, pass }: { x: number; y: number; z?: number; pass: number },
): PropTrack {
  const eaten = Math.max(PASSES[pass].from, eatenAt(x, pass));
  return {
    model,
    placeAt: (seconds) => {
      const risen = progress(seconds, 0, 0.12, 'snap');
      return onSite({
        x,
        y: y * risen,
        z,
        size: risen - progress(serverTime(seconds), eaten, eaten + 0.06),
      });
    },
  };
}

const DESERT: PropTrack[] = Array.from({ length: LAYERS }, (_, layer) =>
  Array.from({ length: COLUMNS }, (_unused, column) =>
    edible(sandChunk([COLUMN, LAYER, DEPTH], layer), {
      x: (column - (COLUMNS - 1) / 2) * COLUMN,
      y: ROCK + layer * LAYER,
      pass: LAYERS - 1 - layer,
    }),
  ),
).flat();

/** Thrown by the machine, and it hangs there until the server wakes up. */
function hangingTnt(to: readonly [number, number, number]): PropTrack {
  const leaves = PASSES[3].from - 0.02;
  const lands = leaves + 0.34;
  return {
    model: TNT,
    placeAt: (seconds) => {
      const now = serverTime(seconds);
      const part = progress(now, leaves, lands, 'linear');
      return {
        x: mix(EDGE, to[0], part * 2),
        y: 4 + arc(now, leaves, lands) * to[1],
        z: to[2],
        spin: part * 2.4,
        size:
          progress(now, leaves, leaves + 0.08) -
          progress(seconds, RESTART, RESTART + 0.04),
      };
    },
  };
}

const SIGNAL_GONE = RESTART + 0.4;
const SIGNAL: PropTrack[] = [4, 7, 10, 13].map((height, rank) => {
  // The tallest bar goes out first
  const out = STUCK + 0.1 + (3 - rank) * 0.07;
  return {
    model: signalBar(height, rank === 0 ? 0xff3b2f : 0x4a4e57),
    placeAt: (seconds) => ({
      x: 19 + rank * 3.6,
      y: 25,
      z: -4,
      size: sizeBetween(seconds, STUCK - 0.04, SIGNAL_GONE),
      shade:
        progress(seconds, out, out + 0.03) -
        progress(seconds, RESTART, RESTART + 0.05),
    }),
  };
});

const WATCHING: DrawnPose = {
  y: floorAfter(0),
  bend: 0.2,
  rightArm: [0.1, -1.2],
  leftArm: [0.1, 1.2],
  rightLeg: [-0.3, -0.25],
  leftLeg: [-0.3, 0.25],
  head: [0.15, -0.7, 0.1],
};
/** To the right of the screen: go! */
const GO: DrawnPose = {
  y: floorAfter(0),
  turn: 0.25,
  lean: -0.12,
  rightArm: [0.3, -0.6],
  leftArm: [-0.2, 1.6],
  rightLeg: [0.1, -0.25],
  leftLeg: [-0.1, 0.25],
  head: [-0.1, 0.5, 0],
};
const KNEES_UP: DrawnPose = {
  rightArm: [0, -2.5],
  leftArm: [0, 2.5],
  rightLeg: [-1.35, -0.15],
  leftLeg: [-1.35, 0.15],
  bend: 0.25,
  head: [0.25, 0, 0],
};
const LEGS_APART: DrawnPose = {
  rightArm: [-0.2, -1.7],
  leftArm: [-0.2, 1.7],
  rightLeg: [-0.4, -1],
  leftLeg: [-0.4, 1],
  head: [0.2, 0, 0.15],
};
const SPINNING: DrawnPose = {
  rightArm: [0, -2.7],
  leftArm: [0, 2.7],
  rightLeg: [-0.9, -0.1],
  leftLeg: [0.3, 0.1],
  head: [-0.15, 0, 0],
};
const LANDED: DrawnPose = {
  ...CROUCHED,
  bend: 0.3,
  rightArm: [0.2, -0.9],
  leftArm: [0.2, 0.9],
};

const FALL = 3.2;

/** Over the machine: he is in the air as long as it is under him. */
function hop(pass: number, pose: DrawnPose, turns = 0): Keyframe[] {
  const middle = MIDDLES[pass];
  const up = floorAfter(pass) + 5.6;
  const before = pass === 3 ? 1 : 0;
  const at = (part: number) => turned(pose, before + turns * part);
  return [
    {
      at: middle - 0.165,
      pose: { ...turned(CROUCHED, before), y: floorAfter(pass) },
    },
    { at: middle - 0.08, pose: { ...at(0.25), y: up } },
    { at: middle, pose: { ...at(0.55), y: up + 0.8 }, ease: 'linear' },
    { at: middle + 0.08, pose: { ...at(0.85), y: up }, ease: 'linear' },
  ];
}

const landing = (pass: number, turns = 0): Keyframe => ({
  at: MIDDLES[pass] + 0.165,
  pose: { ...turned(LANDED, turns), y: floorAfter(pass + 1) },
  ease: 'drop',
});

// He has turned once: he does not undo it
const ON_MACHINE = floorAfter(4) + MACHINE_HEIGHT;
const SQUASHED: DrawnPose = { ...turned(LANDED, 1), y: ON_MACHINE - 0.4 };
const BOUNCING: DrawnPose = {
  ...turned({}, 1),
  rightArm: [0, -1.5],
  leftArm: [0, 1.5],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [0.3, 0, 0],
  y: ON_MACHINE + 4,
};
const PUZZLED: DrawnPose = {
  ...turned({}, 1),
  y: ON_MACHINE,
  bend: 0.45,
  rightArm: [0.2, -0.45],
  leftArm: [0.2, 0.45],
  head: [0.6, 0.35, 0],
};
/** At the bars of the connection. */
const READING: DrawnPose = {
  ...turned({ turn: 0.35 }, 1),
  y: ON_MACHINE,
  bend: -0.1,
  rightArm: [0.1, -0.3],
  leftArm: [0.1, 0.3],
  head: [-0.4, 0.55, 0],
};
const SO_WHAT: DrawnPose = {
  ...turned({}, 1),
  y: ON_MACHINE,
  rightArm: [-0.9, -1.15],
  leftArm: [-0.9, 1.15],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [-0.1, 0, 0.4],
};
const HEEL_UP: DrawnPose = {
  ...turned({ turn: 0.55 }, 1),
  y: ON_MACHINE,
  bend: -0.2,
  rightArm: [-0.4, -1.5],
  leftArm: [0.5, 1.4],
  rightLeg: [-1.75, 0],
  head: [0.35, 0, 0],
};
const HEEL_DOWN: DrawnPose = {
  ...HEEL_UP,
  y: ON_MACHINE - 0.6,
  bend: 0.5,
  rightArm: [0.7, -0.9],
  leftArm: [0.7, 0.9],
  rightLeg: [-0.25, 0],
  leftLeg: [-0.1, 0],
};
const BLOWN: DrawnPose = {
  ...turned({}, 1),
  y: 17.5,
  rightArm: [-0.6, -2.2],
  leftArm: [0.6, 1.4],
  rightLeg: [-1, -0.5],
  leftLeg: [0.5, 0.5],
  head: [-0.3, 0, -0.25],
  lean: 0.15,
};
const FLAILING: DrawnPose = {
  ...BLOWN,
  y: 15,
  rightArm: [0.6, -1.4],
  leftArm: [-0.6, 2.2],
  rightLeg: [0.5, -0.5],
  leftLeg: [-1, 0.5],
  lean: -0.1,
};
const ON_ONE_KNEE: DrawnPose = {
  ...turned({}, 1),
  y: ROCK - 1.5,
  bend: 0.55,
  rightArm: [-0.5, -0.4],
  leftArm: [0.9, 0.9],
  rightLeg: [-1.2, -0.2],
  leftLeg: [0.75, 0.2],
  head: [0.2, 0, 0],
};
/** One hand on the machine, the other one on his heart: it is mine. */
const MINE: DrawnPose = {
  ...turned({ turn: 0.12 }, 1),
  y: ROCK,
  rightArm: [-0.1, -0.95],
  leftArm: [-1.3, -0.8],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  bend: -0.12,
  head: [-0.3, 0, 0.1],
};
const HAND_AWAY: DrawnPose = {
  ...MINE,
  leftArm: [-1.45, 0.1],
  bend: -0.05,
  head: [-0.18, 0, 0.1],
};

/**
 * In April 2019, his World Eater, a flying machine of slime, pistons and TNT, eats a whole desert down to the
 * bedrock; it had to be cut in four, the server could not keep up. In 2026, he claims it: « C'est le mien »,
 * then « Le serveur tenait pas xD ». Cards c047, x-trous-43 and pirate-world-eater. The jumps, the kick and
 * the teeth are ours.
 */
export const STORY: CharacterStory = {
  aura: BOTH_FLAMES,
  animation: {
    caption: 'Son World Eater avale un désert entier, 2019',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: 0.12, pose: WATCHING, ease: 'snap' },
      { at: 0.24, pose: GO, ease: 'snap' },
      ...hop(0, KNEES_UP),
      landing(0),
      ...hop(1, LEGS_APART),
      landing(1),
      ...hop(2, SPINNING, 1),
      landing(2, 1),
      ...hop(3, KNEES_UP),
      { at: 1.84, pose: SQUASHED, ease: 'drop' },
      { at: 1.95, pose: BOUNCING },
      { at: 2.05, pose: SQUASHED, ease: 'drop' },
      { at: 2.14, pose: PUZZLED },
      { at: 2.22, pose: PUZZLED },
      { at: 2.32, pose: READING, ease: 'snap' },
      { at: 2.42, pose: READING },
      { at: 2.52, pose: SO_WHAT, ease: 'snap' },
      { at: 2.64, pose: SO_WHAT },
      { at: 2.73, pose: HEEL_UP },
      { at: 2.77, pose: HEEL_UP },
      { at: RESTART, pose: HEEL_DOWN, ease: 'drop' },
      { at: 2.96, pose: BLOWN },
      { at: 3.06, pose: FLAILING },
      { at: FALL, pose: ON_ONE_KNEE, ease: 'drop' },
      { at: 3.32, pose: ON_ONE_KNEE },
      { at: NEXT_TO_HIM, pose: HAND_AWAY },
      ...alternate([MINE, HAND_AWAY], { from: 3.64, step: 0.12, count: 4 }),
      { at: 4.12, pose: MINE },
      { at: 4.22, pose: MINE },
      { at: SECONDS, pose: turned({}, 1) },
    ],
    props: [
      {
        model: bedrock(COLUMNS * COLUMN, ROCK, DEPTH),
        placeAt: (seconds) =>
          onSite({ x: 0, y: 0, z: 0, size: sizeBetween(seconds, 0, GONE) }),
      },
      ...DESERT,
      edible(LITTLE_CACTUS, { x: 13.5, y: floorAfter(0), z: 2, pass: 0 }),
      { model: MACHINE_BACK, placeAt: machineAt },
      { model: MACHINE_FRONT, placeAt: machineFrontAt },
      hangingTnt([17, 15, 2]),
      hangingTnt([-20, 21, 3]),
      {
        model: HANGING_SAND,
        placeAt: (seconds) => ({
          x: 0,
          y: 0,
          z: 0,
          size:
            progress(seconds, STUCK - 0.08, STUCK, 'snap') -
            progress(seconds, RESTART, RESTART + 0.08),
        }),
      },
      ...SIGNAL,
    ],
    bursts: [
      ...PASSES.slice(0, 3).map(({ from, to }, pass) => ({
        at: from,
        until: to,
        kind: SAND_SPRAY,
        count: 14,
        from: [0, floorAfter(pass + 1) + 3, -5] as const,
        width: 34,
      })),
      { at: RESTART, kind: BLAST, count: 9, from: [17, 18, -2], width: 5 },
      { at: RESTART, kind: BLAST, count: 9, from: [-20, 23, -2], width: 5 },
      { at: RESTART, kind: SAND_SPRAY, count: 16, from: [0, 3, 9], width: 34 },
      { at: FALL, kind: 'dust', count: 14, from: [0, 2, 9], width: 22 },
      {
        at: 3.6,
        until: 4.05,
        kind: CYAN_FLAME,
        count: 7,
        from: [-17, 17, 4],
        width: 12,
      },
      {
        at: 3.6,
        until: 4.05,
        kind: ORANGE_FLAME,
        count: 7,
        from: [10, 16, 4],
        width: 8,
      },
    ],
    shocks: [FALL],
  },
};
