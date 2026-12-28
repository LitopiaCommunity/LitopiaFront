import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { DrawnPose } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  CHEERING,
  CROUCHED,
} from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import { carried } from '../../../../characters/animation/toolbox/tracks';
import {
  DASH,
  DOT,
  INK_DROPS,
  LETTERS,
  LIGHT_BULB,
  LINE_DASHES,
  MISSING_CUBES,
  PENCIL,
  RAYS,
  WORD_MIDDLE,
} from './megastunt-props';

const WORD_LANDS = 0.13;
/** Three dots, twice: he is still looking for it. */
const DOTS = [0.42, 1.24] as const;
const DOTS_LAST = 0.66;
const IDEA = 2.02;
const DRAWS = 2.58;
const DRAWN = 2.88;
/** The line has been of its own colour for half a second: the L and the I are now a U. */
const MERGES = 3.4;
const TOP = 3.65;
const LANDS = 3.86;
const SECONDS = 4.5;

/** Above him, higher than the light bulb; behind him, so that he never goes through it. */
const WORD = { x: WORD_MIDDLE, y: 43.5, z: -5 };
/** What is above his head follows him. */
const ABOVE_HEAD = 34.5;

const DISCOVERING: DrawnPose = {
  rightArm: [-0.4, -1],
  leftArm: [-0.4, 1],
  rightLeg: [-0.35, -0.25],
  leftLeg: [-0.35, 0.25],
  bend: -0.12,
  head: [-0.55, 0, 0],
};
/** His back to the visitor, his nose up at the word. */
const FACING_THE_WORD: DrawnPose = {
  turn: -2.5,
  rightArm: [-2.6, -0.45],
  leftArm: [0.1, 0.7],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
  bend: -0.1,
  head: [-0.5, 0.1, 0.2],
};
/** The fingers in his hair. */
const SCRATCHING: DrawnPose = {
  ...FACING_THE_WORD,
  rightArm: [-2.75, -0.1],
  head: [-0.5, -0.05, -0.12],
};
/** A hand on his chin, the other one under his elbow, his head tilted. */
const PUZZLED: DrawnPose = {
  turn: -0.35,
  rightArm: [-1.95, 0.62],
  leftArm: [-0.95, -0.6],
  leftLeg: [0, 0.14],
  bend: -0.08,
  head: [-0.38, -0.2, 0.36],
};
const ON_THE_LEFT: DrawnPose = {
  ...PUZZLED,
  x: -9,
  turn: 0.2,
  head: [-0.42, 0.25, -0.38],
};
const ON_THE_RIGHT: DrawnPose = {
  ...PUZZLED,
  x: 8,
  turn: -0.45,
  head: [-0.42, -0.3, 0.42],
};
/** Eyes wide open under the light: a finger up. */
const FOUND: DrawnPose = {
  x: 5,
  turn: -0.1,
  rightArm: [-2.9, -0.35],
  leftArm: [-0.2, 1.3],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  bend: -0.15,
  head: [0, 0, 0],
};
const READY: DrawnPose = {
  ...CROUCHED,
  x: -13,
  turn: -0.15,
  rightArm: [-2.2, -0.4],
  leftArm: [0.8, 0.5],
  head: [-0.5, -0.2, 0],
};
/** In the air, the arm as long as it can be: only the pencil reaches the foot of the letters. */
const DRAWING_LEFT: DrawnPose = {
  x: -15.6,
  y: 5,
  rightArm: [-3, -0.37],
  leftArm: [0.3, 1.2],
  rightLeg: [0.2, -0.1],
  leftLeg: [0.6, 0.35],
  head: [-0.6, -0.65, 0.1],
};
const DRAWING_RIGHT: DrawnPose = {
  ...DRAWING_LEFT,
  x: -10.8,
  rightArm: [-3, -0.13],
  leftArm: [0.1, 1.6],
  rightLeg: [-0.3, -0.2],
  leftLeg: [0.3, 0.45],
};
/** One step back: is it really that? */
const CHECKING: DrawnPose = {
  x: -5,
  turn: -1,
  rightArm: [-0.3, -0.9],
  leftArm: [-0.3, 0.9],
  rightLeg: [-0.25, -0.2],
  leftLeg: [0.2, 0.2],
  bend: -0.15,
  head: [-0.6, -0.35, 0],
};
/** His two fists up. */
const OVERJOYED: DrawnPose = {
  ...CHEERING,
  x: -5,
  rightArm: [0, -2.7],
  leftArm: [0, 2.7],
  head: [-0.12, 0, 0],
};
const FISTS_LOW: DrawnPose = {
  ...OVERJOYED,
  rightArm: [-0.2, -2.15],
  leftArm: [-0.2, 2.15],
  rightLeg: [-0.4, -0.25],
  leftLeg: [-0.4, 0.25],
  bend: 0.15,
};

/** Two steps to somewhere else, without letting go of his chin. */
function pace(from: number, start: number, to: DrawnPose): Keyframe[] {
  const end = to.x ?? 0;
  const between = (part: number, side: number): DrawnPose => ({
    ...to,
    x: start + (end - start) * part,
    y: 0.8,
    turn: end > start ? 0.5 : -0.6,
    head: [-0.2, 0, 0],
    rightLeg: [0.6 * side, 0],
    leftLeg: [-0.6 * side, 0],
  });
  return [
    { at: from + 0.12, pose: between(0.35, 1) },
    { at: from + 0.24, pose: between(0.75, -1) },
    { at: from + 0.36, pose: to },
  ];
}

const frames: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: DISCOVERING, ease: 'snap' },
  { at: 0.2, pose: { ...DISCOVERING, bend: -0.2 } },
  { at: 0.38, pose: FACING_THE_WORD },
  { at: 0.5, pose: SCRATCHING },
  { at: 0.62, pose: FACING_THE_WORD },
  { at: 0.74, pose: SCRATCHING },
  ...pace(0.74, 0, ON_THE_LEFT),
  { at: 1.32, pose: { ...ON_THE_LEFT, bend: 0.04 } },
  ...pace(1.32, -9, ON_THE_RIGHT),
  { at: 1.86, pose: { ...ON_THE_RIGHT, bend: 0.06 } },
  // Nothing moves any more, just before
  { at: IDEA - 0.06, pose: { ...ON_THE_RIGHT, bend: 0.14, y: -0.4 } },
  { at: IDEA + 0.06, pose: { ...FOUND, y: 2.5 }, ease: 'snap' },
  { at: IDEA + 0.18, pose: FOUND, ease: 'drop' },
  { at: IDEA + 0.32, pose: { ...FOUND, head: [-0.12, 0, 0.1] } },
  { at: DRAWS - 0.1, pose: READY },
  { at: DRAWS, pose: DRAWING_LEFT, ease: 'snap' },
  { at: DRAWN, pose: DRAWING_RIGHT, ease: 'linear' },
  { at: DRAWN + 0.12, pose: { ...CHECKING, x: -8, bend: 0.2 }, ease: 'drop' },
  { at: 3.12, pose: CHECKING },
  { at: 3.3, pose: { ...CHECKING, bend: -0.2 } },
  { at: MERGES + 0.04, pose: { ...OVERJOYED, ...CROUCHED } },
  {
    at: TOP,
    pose: { ...OVERJOYED, turn: Math.PI, y: 6 },
    ease: 'linear',
  },
  { at: LANDS, pose: turned(OVERJOYED, 1), ease: 'linear' },
  { at: 3.95, pose: turned(FISTS_LOW, 1) },
  { at: 4.1, pose: turned({ ...OVERJOYED, y: 4.5 }, 1) },
  { at: 4.24, pose: turned(FISTS_LOW, 1), ease: 'drop' },
  { at: SECONDS, pose: turned(OVERJOYED, 1) },
];

/** The word falls into place and bounces. */
function lineAt(seconds: number): number {
  const falls = 9 * (1 - progress(seconds, 0, WORD_LANDS, 'drop'));
  return WORD.y + falls + arc(seconds, WORD_LANDS, WORD_LANDS + 0.16) * 1.2;
}

/** The new U is the first to turn golden, then the light goes along the word. */
const lightsAt = (rank: number) =>
  rank < 2 ? MERGES : MERGES + 0.08 + rank * 0.03;

function goldAt(seconds: number, lights: number): number {
  return progress(seconds, lights - 0.05, lights + 0.05);
}

/** The word goes away as a whole: letter by letter, the U would come apart. */
function wordAt(seconds: number, x: number, lights: number): PropPlace {
  const size = sizeBetween(seconds, -0.06, SECONDS - 0.03);
  return {
    x: WORD.x + (x - WORD.x) * size,
    y: lineAt(seconds) + pulse(seconds, lights + 0.05, 0.12) * 1.4,
    z: WORD.z,
    shade: goldAt(seconds, lights),
    size,
  };
}

const letters = LETTERS.map(({ model, x }, rank): PropTrack => {
  const lights = lightsAt(rank);
  return {
    model,
    placeAt: (seconds) => wordAt(seconds, x, lights),
  };
});

const missingCubes: PropTrack = {
  model: MISSING_CUBES.model,
  placeAt: (seconds) =>
    seconds < MERGES ? null : wordAt(seconds, MISSING_CUBES.x, MERGES),
};

const line = LINE_DASHES.map((x, rank): PropTrack => {
  const comes = DRAWS + (rank / LINE_DASHES.length) * (DRAWN - DRAWS);
  return {
    model: DASH,
    placeAt: (seconds) =>
      seconds < comes || seconds > MERGES + 0.12
        ? null
        : {
            x,
            y: WORD.y + pulse(seconds, MERGES + 0.05, 0.12) * 1.4,
            // It sinks into the letters once it is as golden as they are
            z: WORD.z + 2 - progress(seconds, MERGES + 0.05, MERGES + 0.12) * 2,
            shade: goldAt(seconds, MERGES),
          },
  };
});

const dots = DOTS.flatMap((from) =>
  [-1, 0, 1].map((side): PropTrack => ({
    model: DOT,
    placeAt: (seconds) => {
      const comes = from + (side + 1) * 0.12;
      return {
        x: poseAt(frames, seconds).x + side * 4.6,
        y: ABOVE_HEAD + arc(seconds, comes, comes + 0.24) * 1.5,
        z: 2,
        size: sizeBetween(seconds, comes, from + DOTS_LAST),
      };
    },
  })),
);

const BULB_LEAVES = 2.56;

const lightBulb: PropTrack = {
  model: LIGHT_BULB,
  placeAt: (seconds) => {
    const { x, y } = poseAt(frames, seconds);
    return {
      x,
      y: ABOVE_HEAD - 1.4 + y * 0.4,
      z: 1,
      shade: progress(seconds, IDEA, IDEA + 0.05),
      size: sizeBetween(seconds, IDEA - 0.1, BULB_LEAVES),
    };
  },
};

const rays: PropTrack = {
  model: RAYS,
  placeAt: (seconds) => {
    const { x, y } = poseAt(frames, seconds);
    return {
      x,
      y: ABOVE_HEAD + 3.8 + y * 0.4,
      z: 1,
      size:
        sizeBetween(seconds, IDEA, BULB_LEAVES - 0.04) *
        (1 + 0.12 * Math.sin((seconds - IDEA) * 30)),
    };
  },
};

/**
 * On 30 April 2021, after two and a half years on the server, he wonders where its name comes from, and guesses:
 * « LITOPIA » is « UTOPIA » with a rub of an eraser. MrSolarius confirms: « GG tu à découvert le potorose »:
 * fiche c216. Here he goes the other way: a line between the L and the I, and there is the U again.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: 'Il devine que « Litopia » vient d’« Utopia », 2021',
    seconds: SECONDS,
    zoom: 1,
    frames,
    props: [
      ...letters,
      missingCubes,
      ...line,
      ...dots,
      lightBulb,
      rays,
      carried(PENCIL, 'right-hand', { from: 2.34, to: 3.16 }),
    ],
    bursts: [
      { at: IDEA, kind: 'gold', count: 10, from: [6, 32, -12], width: 16 },
      {
        at: DRAWS,
        until: DRAWN,
        kind: INK_DROPS,
        count: 16,
        from: [-24, 43, 0],
        width: 10,
      },
      // Under the U: in it, they would hide what it has become
      {
        at: MERGES,
        until: MERGES + 0.3,
        kind: 'glint',
        count: 10,
        from: [-24, 34, -12],
        width: 12,
      },
      {
        at: MERGES + 0.1,
        until: LANDS + 0.2,
        kind: 'confetti',
        count: 34,
        from: [-5, 20, -10],
        width: 40,
      },
      { at: LANDS, kind: 'dust', count: 6, from: [-5, 1, 4], width: 14 },
    ],
    shocks: [LANDS],
  },
};
