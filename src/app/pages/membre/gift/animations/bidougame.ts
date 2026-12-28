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
  CROUCHED,
  LIFTING,
} from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import {
  CART_EDGE,
  DOT,
  HEAP,
  HEARTS,
  MINECART,
  PANEL,
  PANEL_PIECES,
  POWERED_RAIL,
  RAIL,
  SMALL_MINECART,
  SPLINTERS,
  STEEL_SPLINTER,
  WOOD_SPLINTER,
} from './bidougame-props';

// --- The game stops answering: everything reads the same clock, that stands still for a moment

export const CRASH = 2.05;
export const ANSWERS_AGAIN = 2.58;
const STILL = ANSWERS_AGAIN - CRASH;

/** The time in the game. Below, every moment is told in it, but for the panel and the end. */
const gameTime = (seconds: number) =>
  seconds < CRASH ? seconds : Math.max(CRASH, seconds - STILL);

// --- The moments of the story

const PUT = 0.42;
const FIRST_POP = 0.85;
const SECOND_POP = 1.05;
const FOUNTAIN = 1.25;
const CAUGHT = 1.41;
const TOSSED = 1.61;
const SEATED = CRASH + 0.2;
const LAST_RAIL = CRASH + 0.46;
/** In real time: the heap goes away. */
const LEAVING = 3.74;
const SECONDS = 4;

/** The heap, once it is as high as it gets. */
export const HEAP_TOP = 8;

// --- What she does

const HOLDING: DrawnPose = { ...LIFTING, turn: -0.25, head: [-0.25, 0, 0] };
const PUTTING: DrawnPose = {
  turn: -0.75,
  x: 3,
  bend: 0.75,
  rightArm: [-1, 0.1],
  leftArm: [-1, -0.1],
  rightLeg: [-0.75, -0.15],
  leftLeg: [0.35, 0.15],
  head: [0.1, 0, 0],
};
const STANDING: DrawnPose = {
  x: 8,
  turn: -0.2,
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
};
const DUSTING: DrawnPose = {
  ...STANDING,
  rightArm: [-1.25, 0.45],
  leftArm: [-0.95, -0.45],
};
const DUSTING_BACK: DrawnPose = {
  ...DUSTING,
  rightArm: [-0.95, 0.45],
  leftArm: [-1.25, -0.45],
};
/** Hands on the hips: that is what they call a job well done. */
const SATISFIED: DrawnPose = {
  ...STANDING,
  rightArm: [0.45, -0.5],
  leftArm: [0.45, 0.5],
  head: [-0.3, 0.1, 0],
  bend: -0.12,
};
const LOOKING_RIGHT: DrawnPose = {
  ...SATISFIED,
  rightArm: [0.2, -0.5],
  head: [-0.35, 0.95, 0],
  bend: 0,
  turn: 0,
};
const LOOKING_LEFT: DrawnPose = {
  ...LOOKING_RIGHT,
  rightArm: [-0.3, -0.7],
  leftArm: [-0.3, 0.7],
  head: [-0.3, -0.95, 0],
};
const STARTLED: DrawnPose = {
  x: 9,
  y: 6,
  turn: -0.35,
  rightArm: [-0.3, -1.9],
  leftArm: [-0.3, 1.9],
  rightLeg: [-0.5, -0.35],
  leftLeg: [0.3, 0.35],
  head: [0.1, -0.35, 0.12],
};
/** Both arms full of rails. */
const LOADED: DrawnPose = {
  x: 8,
  y: 3,
  turn: -0.45,
  bend: 0.18,
  rightArm: [-1.35, 0.12],
  leftArm: [-1.35, -0.12],
  rightLeg: [-0.4, -0.2],
  leftLeg: [0.2, 0.2],
  head: [0.15, 0, 0],
};
/** Over her shoulder. */
const TOSSING: DrawnPose = {
  ...LOADED,
  y: 6,
  bend: -0.3,
  rightArm: [-2.9, 0.1],
  leftArm: [-2.9, -0.1],
  head: [-0.4, 0, 0],
};
const HOPPING: DrawnPose = {
  x: 7,
  y: 8,
  turn: -0.25,
  rightArm: [-0.4, -2.3],
  leftArm: [-0.4, 1.3],
  rightLeg: [-1.1, -0.1],
  leftLeg: [0, 0.15],
  lean: 0.12,
  head: [0, 0.6, 0],
};
/** In the middle of a jump, her cape behind her: a leg that goes back pushes it away. */
const STUCK: DrawnPose = {
  x: 9,
  y: 13,
  turn: -0.6,
  rightArm: [-0.5, -2.15],
  leftArm: [0.2, 1.75],
  rightLeg: [-0.95, -0.4],
  leftLeg: [1.15, 0.45],
  lean: -0.14,
  head: [-0.15, 0.35, -0.15],
};
/** Her legs are in the minecart, and in the heap under it. */
const SITTING: DrawnPose = {
  x: 0,
  y: 1.5,
  turn: -0.2,
  rightArm: [-0.2, -2.45],
  leftArm: [-0.2, 2.45],
  head: [-0.3, 0, 0],
  bend: -0.15,
};
const SQUASHED: DrawnPose = {
  ...SITTING,
  y: 0.2,
  bend: 0.35,
  rightArm: [-0.9, -1.1],
  leftArm: [-0.9, 1.1],
  head: [0.3, 0, 0],
};
const HIT: DrawnPose = {
  ...SITTING,
  y: 0.6,
  bend: 0.2,
  rightArm: [-0.4, -1.5],
  leftArm: [-0.4, 1.5],
  head: [0.25, 0.1, 0.1],
};
const LAUGHING_BACK: DrawnPose = {
  ...SITTING,
  y: 2.5,
  bend: -0.25,
  lean: 0.05,
  head: [-0.35, 0, 0.12],
};
const LAUGHING_FORWARD: DrawnPose = {
  ...SITTING,
  bend: 0.25,
  lean: -0.05,
  rightArm: [-0.4, -2],
  leftArm: [-0.4, 2],
  head: [0.05, 0, -0.12],
};
/** « j'ai réussi »: a fist up, the other hand on the edge of the minecart. */
const TRIUMPH: DrawnPose = {
  ...SITTING,
  rightArm: [-0.1, -2.6],
  leftArm: [-0.35, 0.85],
  bend: -0.08,
  head: [-0.18, 0.1, 0.08],
};

const IN_THE_GAME: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...HOLDING, y: 3, bend: -0.1 }, ease: 'snap' },
  { at: 0.27, pose: { ...HOLDING, y: 4, bend: -0.2 } },
  { at: PUT, pose: PUTTING, ease: 'drop' },
  { at: 0.5, pose: { ...PUTTING, bend: 0.65 } },
  { at: 0.57, pose: DUSTING },
  { at: 0.64, pose: DUSTING_BACK },
  { at: 0.74, pose: SATISFIED, ease: 'snap' },
  { at: FIRST_POP, pose: { ...SATISFIED, head: [0.05, 0.1, 0] } },
  { at: 0.95, pose: LOOKING_RIGHT, ease: 'snap' },
  { at: SECOND_POP, pose: LOOKING_RIGHT },
  { at: 1.17, pose: LOOKING_LEFT, ease: 'snap' },
  { at: FOUNTAIN, pose: { ...CROUCHED, x: 9, turn: -0.35 } },
  { at: 1.35, pose: STARTLED },
  { at: 1.45, pose: LOADED, ease: 'drop' },
  { at: 1.53, pose: { ...LOADED, bend: 0.35, y: 3 } },
  { at: TOSSED, pose: TOSSING },
  { at: 1.71, pose: { ...HOPPING, y: 5 } },
  { at: 1.79, pose: { ...HOPPING, x: 8 } },
  { at: 1.87, pose: { ...CROUCHED, x: 8, y: 7, turn: -0.4 }, ease: 'drop' },
  { at: CRASH, pose: STUCK },
];
const AFTER_THE_CRASH: readonly Keyframe[] = [
  { at: CRASH, pose: STUCK },
  { at: CRASH + 0.07, pose: { ...SITTING, x: 3, y: 12 } },
  { at: SEATED, pose: SQUASHED, ease: 'drop' },
  { at: SEATED + 0.14, pose: { ...SITTING, y: 3 }, ease: 'snap' },
  { at: LAST_RAIL, pose: SITTING },
  { at: LAST_RAIL + 0.07, pose: HIT, ease: 'snap' },
  { at: LAST_RAIL + 0.15, pose: HIT },
  { at: LAST_RAIL + 0.24, pose: LAUGHING_BACK },
  { at: LAST_RAIL + 0.33, pose: LAUGHING_FORWARD },
  { at: LAST_RAIL + 0.42, pose: LAUGHING_BACK },
  { at: LAST_RAIL + 0.5, pose: LAUGHING_FORWARD },
  { at: LAST_RAIL + 0.59, pose: TRIUMPH, ease: 'snap' },
];
const FRAMES: readonly Keyframe[] = [
  ...IN_THE_GAME,
  ...AFTER_THE_CRASH.map((frame) => ({ ...frame, at: frame.at + STILL })),
  { at: LEAVING, pose: TRIUMPH },
  { at: LEAVING + 0.2, pose: { ...CROUCHED, bend: 0.3 }, ease: 'drop' },
  { at: SECONDS, pose: {} },
];

// --- The minecart, and everything that comes out of it

const between = (from: Point, to: Point, part: number): Point => [
  mix(from[0], to[0], part),
  mix(from[1], to[1], part),
  mix(from[2], to[2], part),
];

const IN_HANDS: Point = [0, 40, 0];
const ON_ITS_RAIL: Point = [-13, 1.2, 5];
const ON_THE_HEAP: Point = [-9, HEAP_TOP, 2];
const UNDER_HER: Point = [0, HEAP_TOP, 0];

function cartAt(time: number): Point {
  if (time < PUT) {
    return between(IN_HANDS, ON_ITS_RAIL, progress(time, 0.27, PUT, 'drop'));
  }
  if (time < CRASH) {
    const risen = progress(time, FOUNTAIN, CRASH - 0.1);
    return between(ON_ITS_RAIL, ON_THE_HEAP, risen);
  }
  return between(ON_THE_HEAP, UNDER_HER, progress(time, CRASH, SEATED - 0.05));
}

/** Everything goes back into the ground together. */
const staying = (seconds: number) =>
  1 - progress(seconds, LEAVING, SECONDS - 0.06);

/** A prop that lives in the time of the game. */
function inGame(
  model: PropModel,
  placeAt: (time: number) => PropPlace | null,
): PropTrack {
  return {
    model,
    placeAt: (seconds) => {
      const place = placeAt(gameTime(seconds));
      const left = staying(seconds);
      return (
        place && {
          ...place,
          x: place.x * left,
          y: place.y * left,
          size: (place.size ?? 1) * left,
        }
      );
    },
  };
}

const minecart = inGame(MINECART, (time) => {
  const [x, y, z] = cartAt(time);
  const isShaking = time > FIRST_POP - 0.1 && time < CRASH;
  const shaking = isShaking ? Math.sin(time * 75) : 0;
  const landing = pulse(time, SEATED + 0.03, 0.08);
  return {
    x,
    y: y + Math.abs(shaking) * 0.7 - landing * 1.5,
    z,
    turn: mix(-0.25, -0.2, progress(time, CRASH, SEATED)),
    spin: shaking * 0.05,
    size:
      progress(time, 0, 0.11, 'snap') *
      (1 - 0.14 * pulse(time, PUT + 0.03, 0.07)) *
      (1 + 0.12 * pulse(time, FIRST_POP, 0.08)) *
      (1 + 0.12 * pulse(time, SECOND_POP, 0.08)),
  };
});

const itsRail = inGame(RAIL, (time) => ({
  x: ON_ITS_RAIL[0],
  y: 0,
  z: ON_ITS_RAIL[2] + 1,
  turn: -0.25,
  size: 1.65 * progress(time, 0, 0.12, 'snap'),
}));

const heap = inGame(HEAP, (time) => {
  const grown = progress(time, FOUNTAIN + 0.5, CRASH - 0.05);
  return grown === 0
    ? null
    : { x: 0, y: -pulse(time, SEATED + 0.03, 0.08), z: -3, size: grown };
});

/** Where a rail ends, and how it lies there. */
interface Rest {
  at: Point;
  turn: number;
  roll: number;
  spin: number;
}
interface Flight {
  leaves: number;
  lasts: number;
  height: number;
  /** So that it does not hide her face on its way. */
  isBehind?: boolean;
  to: Rest;
}

function mouthAt(time: number): Point {
  const [x, y, z] = cartAt(time);
  return [x, y + CART_EDGE - 1, z];
}

/** Out of the minecart, head over heels, then down onto the heap. */
function flying({ leaves, lasts, height, isBehind, to }: Flight, time: number) {
  const lands = leaves + lasts;
  if (time < leaves) {
    return null;
  }
  const part = progress(time, leaves, lands, 'linear');
  const [x, y, z] = between(mouthAt(leaves), to.at, part);
  const flown = arc(time, leaves, lands);
  const bounce = arc(time, lands, lands + 0.12) * 1.6;
  const turning = (1 - part) * 2 * Math.PI;
  return {
    x,
    y: y + flown * height + bounce,
    z: isBehind ? z - flown * 22 : z,
    turn: to.turn,
    roll: to.roll + turning,
    spin: to.spin + turning,
    size: progress(time, leaves, leaves + 0.1, 'snap'),
  };
}

const lying = (at: Point, turn: number, roll: number, spin: number): Rest => ({
  at,
  turn,
  roll,
  spin,
});

/** The heap, from the first rail to the last one. */
const FALLEN: readonly Flight[] = [
  {
    leaves: FIRST_POP,
    lasts: 0.36,
    height: 44,
    to: lying([24, 0.4, 7], 0.3, 0.35, 0.05),
  },
  {
    leaves: SECOND_POP,
    lasts: 0.34,
    height: 44,
    to: lying([-24, 0.4, 6], -0.5, 0.4, -0.1),
  },
  ...[
    lying([13, 1.5, 7], 0.2, 1.05, 0.15),
    lying([-3, 1, 8], -0.3, 0.95, -0.1),
    lying([-13, 2, 6], 0.4, 0.9, 0.5),
    lying([4, 2.2, 7.5], 0.5, 1.2, -0.45),
    lying([15, 3, 2], -0.5, 0.5, -0.65),
    lying([-15, 4, 1], 0.3, 0.6, 0.75),
    lying([-7, 4.5, 6.5], -0.2, 1.15, 0.3),
    lying([10, 5.5, 5], 0.5, 1, -0.5),
    lying([1, 5.5, 6.5], 0.1, 1.05, 0.12),
    lying([-12, 7, 2], -0.4, 0.7, 0.4),
    lying([13, 7.5, 0], 0.3, 0.6, -0.4),
    lying([5, 8, 3], -0.2, 0.8, 0.2),
  ].map((to, rank) => ({
    leaves: FOUNTAIN + rank * 0.045,
    lasts: 0.3,
    height: 20 + (rank % 3) * 5,
    isBehind: to.at[0] > 0,
    to,
  })),
];
const isPowered = (rank: number) => rank % 4 === 2;
const railOf = (rank: number) => (isPowered(rank) ? POWERED_RAIL : RAIL);

const fallen = FALLEN.map((flight, rank) =>
  inGame(railOf(rank), (time) => flying(flight, time)),
);

/** From her feet, in front of her: where her arms hold something. */
function inHerArms(time: number, height: number): Point {
  const { x, y, turn } = poseAt(IN_THE_GAME, time);
  return [x + Math.sin(turn) * 9, y + height, Math.cos(turn) * 9];
}

/** Two rails land in her arms; she throws them over her shoulder. */
const caught = [0, 1].map((rank) =>
  inGame(railOf(rank + 2), (time) => {
    const leaves = FOUNTAIN + rank * 0.05;
    const arrives = CAUGHT + rank * 0.07;
    const gone = TOSSED + 0.34;
    if (time < leaves || time > gone) {
      return null;
    }
    const height = 16 + rank * 2.2;
    if (time < TOSSED - 0.04) {
      const part = progress(time, leaves, arrives, 'linear');
      const [x, y, z] = between(mouthAt(leaves), inHerArms(time, height), part);
      return {
        x,
        y: y + arc(time, leaves, arrives) * 12,
        z,
        turn: -0.45,
        roll: (1 - part) * 6,
        size: sizeBetween(time, leaves, gone),
      };
    }
    const part = progress(time, TOSSED - 0.04, gone, 'linear');
    const from = inHerArms(TOSSED - 0.04, height);
    const [x, y, z] = between(from, [26 + rank * 8, 10, -20], part);
    return {
      x,
      y: y + arc(time, TOSSED - 0.04, gone) * 24,
      // Behind her at once: her face stays in sight
      z: Math.max(-20, z - part * 60),
      turn: -0.45,
      roll: -part * 9,
      size: 1 - progress(time, gone - 0.1, gone),
    };
  }),
);

/** In the air when the game stops: it hangs there, then falls as if nothing had happened. */
interface Hanging {
  model: PropModel;
  leaves: number;
  at: Point;
  turn: number;
  roll: number;
  spin: number;
  size?: number;
}
const HANGING: readonly Hanging[] = [
  {
    model: RAIL,
    leaves: 1.67,
    at: [-23, 17, 5],
    turn: 0.3,
    roll: 1,
    spin: 0.6,
  },
  {
    model: POWERED_RAIL,
    leaves: 1.73,
    at: [-20, 32, 4],
    turn: -0.3,
    roll: 1.2,
    spin: -0.5,
  },
  {
    model: RAIL,
    leaves: 1.79,
    at: [-13, 41, -4],
    turn: 0.2,
    roll: 1.1,
    spin: 0.25,
  },
  {
    model: RAIL,
    leaves: 1.71,
    at: [29, 14, 6],
    turn: -0.3,
    roll: 1,
    spin: -0.4,
  },
  {
    model: POWERED_RAIL,
    leaves: 1.75,
    at: [29, 44, -4],
    turn: 0.4,
    roll: 1.2,
    spin: 0.7,
  },
  {
    model: RAIL,
    leaves: 1.85,
    at: [-5, 25, 8],
    turn: -0.2,
    roll: 0.9,
    spin: -0.8,
  },
  {
    model: SMALL_MINECART,
    leaves: 1.69,
    at: [35, 29, 4],
    turn: -0.5,
    roll: 0.35,
    spin: 0.45,
  },
  {
    model: SMALL_MINECART,
    leaves: 1.81,
    at: [-24, 43, 2],
    turn: 0.6,
    roll: 0.3,
    spin: -0.5,
  },
];
const FALLING = 0.32;

const hanging = HANGING.map(({ model, leaves, at, turn, roll, spin }) =>
  inGame(model, (time) => {
    const ground = CRASH + FALLING;
    if (time < leaves || time > ground + 0.14) {
      return null;
    }
    // Slower and slower up to there, then faster and faster
    const up = 1 - (1 - progress(time, leaves, CRASH, 'linear')) ** 2;
    const down = progress(time, CRASH, ground, 'drop');
    const [x, y, z] = between(mouthAt(leaves), at, up);
    const turning = (up - 1) * 5 + down * 3;
    return {
      x: x * (1 + down * 0.12),
      y: mix(y, 1, down),
      z,
      turn,
      roll: roll + turning,
      spin: spin + turning * 0.5,
      size:
        progress(time, leaves, leaves + 0.1, 'snap') -
        progress(time, ground, ground + 0.13),
    };
  }),
);

/** Particles do not know that the game has stopped: these splinters are props, so that they hang too. */
const splinters = Array.from({ length: 10 }, (_, rank) =>
  inGame(rank % 2 === 0 ? WOOD_SPLINTER : STEEL_SPLINTER, (time) => {
    const age = time - (CRASH - 0.24 + (rank % 4) * 0.03);
    if (age < 0 || age > 0.65) {
      return null;
    }
    const angle = -1.25 + rank * 0.28;
    const speed = 62 + (rank % 3) * 24;
    return {
      x: ON_THE_HEAP[0] + Math.sin(angle) * speed * age,
      y: HEAP_TOP + CART_EDGE + Math.cos(angle) * speed * age - 95 * age * age,
      z: 9,
      turn: rank,
      roll: age * 9,
      spin: age * 7,
      size: 1 - progress(age, 0.5, 0.65),
    };
  }),
);

/** A whole number of them: the rail is back on the head when the laughs end. */
const HOP = 0.09;

/** The straggler: it comes down across her head, and hops at each laugh. */
const lastRail: PropTrack = {
  model: POWERED_RAIL,
  on: 'head',
  placeAt: (seconds) => {
    const time = gameTime(seconds);
    const falls = LAST_RAIL - 0.28;
    if (time < falls) {
      return null;
    }
    const down = progress(time, falls, LAST_RAIL, 'drop');
    const laughs = time > LAST_RAIL + 0.2 && time < LAST_RAIL + 0.2 + 3 * HOP;
    const hop = laughs
      ? Math.abs(Math.sin(((time - LAST_RAIL - 0.2) * Math.PI) / HOP)) * 1.6
      : arc(time, LAST_RAIL, LAST_RAIL + 0.14) * 3;
    return {
      x: 0.5,
      y: 0.4 + (1 - down) * 30 + hop,
      z: 0.5,
      turn: 0.25 - (1 - down) * 3,
      roll: -0.12,
      spin: 0.1 + (1 - down) * 4,
      size:
        progress(time, falls, falls + 0.1) *
        (1 - progress(seconds, LEAVING, LEAVING + 0.16)),
    };
  },
};

// --- The panel only exists while nothing moves

const PANEL_AT: Point = [0, 46, 10];
const isStuck = (seconds: number) =>
  seconds >= CRASH && seconds < ANSWERS_AGAIN;
const panel: PropTrack = {
  model: PANEL,
  placeAt: (seconds) =>
    isStuck(seconds)
      ? { x: PANEL_AT[0], y: PANEL_AT[1], z: PANEL_AT[2] }
      : null,
};
const dots = [0, 1, 2].map((rank): PropTrack => ({
  model: DOT,
  placeAt: (seconds) =>
    isStuck(seconds) && seconds >= CRASH + 0.04 + rank * 0.13
      ? {
          x: PANEL_AT[0] + (rank - 1) * 5,
          y: PANEL_AT[1] + 2.7,
          z: PANEL_AT[2] + 1,
        }
      : null,
}));

/**
 * On 20 July 2018, three days before the pirate season, Bidougame_ tries Minecraft 1.13 on a test map: a single
 * minecart, and rails and minecarts appear without end, until the game crashes. « jai reussi a faire planter
 * minecraft 1.13 […] a cause de 1 minecart xd »: record x-relecture-02.
 */
export const STORY: CharacterStory = {
  aura: HEARTS,
  animation: {
    caption: 'Un seul wagonnet, et la 1.13 plante, 2018',
    seconds: SECONDS,
    zoom: 1,
    frames: FRAMES,
    props: [
      minecart,
      itsRail,
      heap,
      ...fallen,
      ...caught,
      ...hanging,
      ...splinters,
      lastRail,
      panel,
      ...dots,
    ],
    bursts: [
      { at: PUT, kind: 'dust', count: 7, from: [-13, 1, 12], width: 16 },
      ...[FIRST_POP, SECOND_POP].map((at) => ({
        at,
        kind: SPLINTERS,
        count: 6,
        from: [-13, 11, 8] as const,
        width: 8,
      })),
      // The last of them is gone when the game stops
      {
        at: FOUNTAIN,
        until: CRASH - 0.52,
        kind: SPLINTERS,
        count: 18,
        from: [-12, 13, 8],
        width: 10,
      },
      {
        at: ANSWERS_AGAIN,
        kind: PANEL_PIECES,
        count: 16,
        // Behind the head: the face stays in sight
        from: [PANEL_AT[0], PANEL_AT[1] + 1, -6],
        width: 20,
      },
      {
        at: SEATED + STILL,
        kind: 'dust',
        count: 10,
        from: [0, 1, 12],
        width: 32,
      },
      {
        at: LAST_RAIL + STILL,
        kind: SPLINTERS,
        count: 6,
        from: [0, 36, 6],
        width: 8,
      },
      ...[-20, 20, -29, 29].map((x, rank) => ({
        at: LAST_RAIL + STILL + 0.22 + rank * 0.1,
        kind: 'laugh' as const,
        count: 1,
        from: [x, 22 + rank * 5, 4] as const,
      })),
      {
        at: LEAVING + 0.08,
        kind: 'dust',
        count: 14,
        from: [0, 2, 10],
        width: 26,
      },
    ],
    shocks: [PUT, SEATED + STILL],
  },
};
