import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  complete,
  type DrawnPose,
  mix,
  mixPoses,
} from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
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

export const WORD_LANDS = 0.13;
const SEEN = 0.24;
const SCRATCHED = 0.78;
const STEP = 0.12;
const TO_THE_LEFT = SCRATCHED + 3 * STEP;
/** A finger on his chin, three times: a dot each time. */
const TAPS = [0.14, 0.29, 0.44].map((after) => TO_THE_LEFT + after);
const TURNS_BACK = TAPS[2] + 0.18;
const TO_THE_RIGHT = TURNS_BACK + 3 * STEP;
const TILTED = TO_THE_RIGHT + 0.14;
const TILTED_BACK = TILTED + 0.24;
const STILL = TILTED_BACK + 0.2;
/** The bulb is there, but it is still off. */
const BULB_COMES = STILL;
export const IDEA = BULB_COMES + 0.16;
const FOUND_IT = IDEA + 0.22;
const RUNS = FOUND_IT + 0.1;
const IS_READY = RUNS + 0.34;
export const DRAWS = IS_READY + 0.1;
const DRAWN = DRAWS + 0.26;
const LANDED = DRAWN + 0.12;
const CHECKS = LANDED + 0.2;
/** The line has been of its own colour for a while: the L and the I are now a U. */
export const MERGES = CHECKS + 0.05;
/** From the first letter to the last one, all the word is of gold. */
export const GOLDEN = MERGES + 0.31;
const AMAZED_AT = MERGES + 0.5;
export const WINDS_UP = AMAZED_AT + 0.18;
const LANDS = WINDS_UP + 0.5;
const HOPS = LANDS + 0.12;
const LANDS_AGAIN = HOPS + 0.36;
const SETTLED = LANDS_AGAIN + 0.24;
const SECONDS = SETTLED + 0.3;

/** Above him, higher than the light bulb; behind him, so that he never goes through it. */
const WORD = { x: WORD_MIDDLE, y: 43.5, z: -5 };
/** What is above his head follows him. */
const ABOVE_HEAD = 34.5;

/** He starts: the word has just fallen above him. */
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
  rightArm: [-2.45, -0.6],
  leftArm: [0.1, 0.7],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
  bend: -0.1,
  head: [-0.5, 0.1, 0.2],
};
/** The fingers in his hair. */
const SCRATCHING: DrawnPose = {
  ...FACING_THE_WORD,
  rightArm: [-2.8, 0],
  head: [-0.4, -0.1, -0.2],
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
/** The finger leaves his chin, before it comes back. */
const FINGER_OFF: DrawnPose = {
  ...ON_THE_LEFT,
  rightArm: [-1.3, 0.25],
  leftLeg: [-0.35, 0.14],
  head: [-0.5, 0.25, -0.44],
};
/** All his weight on the far foot, before he goes the other way. */
const LEANING_LEFT: DrawnPose = {
  ...ON_THE_LEFT,
  x: -10,
  turn: 0.05,
  bend: -0.16,
  head: [-0.3, 0.4, -0.2],
};
/** And with the head on the other side? All of him goes with it, on one foot. */
const HEAD_TILTED: DrawnPose = {
  ...ON_THE_RIGHT,
  lean: -0.2,
  rightLeg: [-0.1, -0.4],
  bend: -0.16,
  head: [-0.5, -0.1, -0.5],
};
const HEAD_TILTED_BACK: DrawnPose = {
  ...ON_THE_RIGHT,
  lean: 0.14,
  leftLeg: [-0.1, 0.36],
  bend: 0.05,
  head: [-0.45, -0.3, 0.55],
};
/** His arms fall: he will never know. Nothing moves any more, just before. */
const GIVING_UP: DrawnPose = {
  x: 8,
  y: -0.4,
  turn: -0.35,
  rightArm: [-0.45, -0.04],
  leftArm: [-0.45, 0.04],
  rightLeg: [-0.1, -0.08],
  leftLeg: [0.1, 0.12],
  bend: 0.38,
  head: [0.25, 0, 0.08],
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
/** Thrown back, before he runs to the word. */
const LEANING_BACK: DrawnPose = {
  ...FOUND,
  x: 6.5,
  turn: -0.6,
  rightArm: [-1.9, -0.5],
  leftArm: [0.6, 0.8],
  rightLeg: [-0.5, -0.1],
  leftLeg: [0.1, 0.1],
  bend: -0.3,
  head: [-0.3, -0.2, 0],
};
const running = (x: number, side: number): DrawnPose => ({
  x,
  y: 1.4,
  turn: -1,
  rightArm: [-1 - 0.8 * side, -0.3],
  leftArm: [0.9 * side, 0.3],
  rightLeg: [1.1 * side, 0],
  leftLeg: [-1.1 * side, 0],
  bend: 0.35,
  head: [-0.5, -0.1, 0],
});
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
  y: 5.6,
  rightArm: [-3, -0.37],
  leftArm: [0.3, 1.2],
  rightLeg: [0.2, -0.1],
  leftLeg: [0.6, 0.35],
  head: [-0.6, -0.65, 0.1],
};
const DRAWING_RIGHT: DrawnPose = {
  ...DRAWING_LEFT,
  x: -10.8,
  y: 4.9,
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
/** It reads something else: both hands on his head. */
const AMAZED: DrawnPose = {
  x: -5,
  turn: -0.5,
  rightArm: [-2.75, -0.2],
  leftArm: [-2.75, 0.2],
  rightLeg: [-0.1, -0.28],
  leftLeg: [-0.1, 0.28],
  bend: -0.2,
  head: [-0.4, -0.35, 0],
};
/** His eyes have followed the light, up to the last letter. */
const AMAZED_TO_THE_END: DrawnPose = {
  ...AMAZED,
  y: -0.3,
  bend: -0.08,
  head: [-0.42, 0.15, 0.1],
};
/** His two fists up. */
const OVERJOYED: DrawnPose = {
  ...CHEERING,
  x: -5,
  rightArm: [0, -2.7],
  leftArm: [0, 2.7],
  head: [-0.12, 0, 0],
};
/** Coiled the other way, before he spins. */
const COILED: DrawnPose = {
  ...CROUCHED,
  x: -5,
  turn: -0.9,
  head: [-0.2, 0, 0],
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
    { at: from + STEP, pose: between(0.35, 1) },
    { at: from + 2 * STEP, pose: between(0.8, -1) },
    { at: from + 3 * STEP, pose: to, ease: 'snap' },
  ];
}

/** Off the ground, as what is thrown into the air: fast, slower at the top, and fast again. */
function airborne(
  { from, to, height }: { from: number; to: number; height: number },
  start: DrawnPose,
  pose: DrawnPose,
): Keyframe[] {
  const images = 10;
  return Array.from({ length: images }, (_, rank) => {
    const part = (rank + 1) / images;
    const at = mix(from, to, part);
    const opening = progress(part, 0, 0.4);
    return {
      at,
      pose: {
        ...mixPoses(complete(start), complete(pose), opening),
        turn: mix(start.turn ?? 0, pose.turn ?? 0, part),
        y: arc(at, from, to) * height,
      },
      ease: 'linear',
    };
  });
}

/** The pencil goes faster and faster, and the line with it. */
const STROKE = 'drop';

/** He goes over the top of his jump while he draws: he never hangs in the air. */
function drawing(from: number, to: number): Keyframe[] {
  const images = 8;
  return Array.from({ length: images }, (_, rank) => {
    const at = mix(from, to, (rank + 1) / images);
    const pose = mixPoses(
      complete(DRAWING_LEFT),
      complete(DRAWING_RIGHT),
      progress(at, from, to, STROKE),
    );
    return {
      at,
      pose: { ...pose, y: pose.y + arc(at, from, to) * 0.8 },
      ease: 'linear',
    };
  });
}

const frames: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.13, pose: { ...DISCOVERING, y: 2.2 }, ease: 'snap' },
  { at: SEEN, pose: DISCOVERING, ease: 'drop' },
  { at: 0.44, pose: FACING_THE_WORD, ease: 'snap' },
  { at: 0.52, pose: SCRATCHING },
  { at: 0.61, pose: FACING_THE_WORD },
  { at: 0.7, pose: SCRATCHING },
  { at: SCRATCHED, pose: SCRATCHING },
  ...pace(SCRATCHED, 0, ON_THE_LEFT),
  ...TAPS.flatMap((tap): Keyframe[] => [
    { at: tap - 0.07, pose: FINGER_OFF },
    { at: tap, pose: ON_THE_LEFT, ease: 'drop' },
  ]),
  { at: TAPS[2] + 0.06, pose: ON_THE_LEFT },
  { at: TURNS_BACK, pose: LEANING_LEFT },
  ...pace(TURNS_BACK, -10, ON_THE_RIGHT),
  { at: TILTED, pose: HEAD_TILTED, ease: 'snap' },
  { at: TILTED + 0.1, pose: HEAD_TILTED },
  { at: TILTED_BACK, pose: HEAD_TILTED_BACK, ease: 'snap' },
  { at: STILL, pose: GIVING_UP, ease: 'snap' },
  { at: IDEA, pose: { ...GIVING_UP, bend: 0.3, head: [-0.35, 0, 0] } },
  { at: IDEA + 0.1, pose: { ...FOUND, y: 4 }, ease: 'snap' },
  { at: FOUND_IT, pose: FOUND, ease: 'drop' },
  { at: RUNS, pose: LEANING_BACK },
  { at: RUNS + 0.1, pose: running(-1, 1) },
  { at: RUNS + 0.2, pose: running(-9, -1), ease: 'linear' },
  { at: IS_READY, pose: READY, ease: 'snap' },
  { at: DRAWS, pose: DRAWING_LEFT, ease: 'snap' },
  ...drawing(DRAWS, DRAWN),
  { at: LANDED, pose: { ...CHECKING, x: -8, bend: 0.4 }, ease: 'drop' },
  { at: CHECKS, pose: CHECKING, ease: 'snap' },
  { at: MERGES, pose: CHECKING },
  { at: MERGES + 0.12, pose: { ...AMAZED, y: 2.5 }, ease: 'snap' },
  {
    at: MERGES + 0.22,
    pose: { ...AMAZED, head: [-0.4, -0.2, 0] },
    ease: 'drop',
  },
  { at: MERGES + 0.34, pose: AMAZED_TO_THE_END },
  { at: AMAZED_AT, pose: { ...AMAZED, head: [-0.42, 0, 0] }, ease: 'snap' },
  { at: WINDS_UP, pose: COILED },
  ...airborne(
    { from: WINDS_UP, to: LANDS, height: 8 },
    COILED,
    turned(OVERJOYED, 1),
  ),
  { at: HOPS, pose: turned(FISTS_LOW, 1), ease: 'snap' },
  ...airborne(
    { from: HOPS, to: LANDS_AGAIN, height: 4 },
    turned(FISTS_LOW, 1),
    turned(OVERJOYED, 1),
  ),
  { at: LANDS_AGAIN + 0.1, pose: turned(FISTS_LOW, 1), ease: 'snap' },
  { at: SETTLED, pose: turned(OVERJOYED, 1), ease: 'snap' },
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
  const reached = (seconds: number) =>
    progress(seconds, DRAWS, DRAWN, STROKE) * LINE_DASHES.length > rank;
  return {
    model: DASH,
    placeAt: (seconds) =>
      !reached(seconds) || seconds > MERGES + 0.12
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

/** One after the other, then all three go away: he has not found it. */
function threeDots(comes: readonly number[], gone: number): PropTrack[] {
  return comes.map((from, rank) => ({
    model: DOT,
    placeAt: (seconds) => ({
      x: poseAt(frames, seconds).x + (rank - 1) * 4.6,
      y: ABOVE_HEAD + arc(seconds, from, from + 0.2) * 2,
      z: 2,
      size: sizeBetween(seconds, from, gone),
    }),
  }));
}

/** They start to go away when he starts to run. */
const BULB_GONE = FOUND_IT + 0.22;

const lightBulb: PropTrack = {
  model: LIGHT_BULB,
  placeAt: (seconds) => {
    const { x, y } = poseAt(frames, seconds);
    return {
      x,
      y: ABOVE_HEAD - 1.4 + y * 0.4 + pulse(seconds, IDEA + 0.06, 0.08) * 1.5,
      z: 1,
      shade: progress(seconds, IDEA, IDEA + 0.03),
      size: sizeBetween(seconds, BULB_COMES, BULB_GONE),
    };
  },
};

const rays: PropTrack = {
  model: RAYS,
  // They go on shining while he stands still
  placeAt: (seconds, onScreen = seconds) => {
    const { x, y } = poseAt(frames, seconds);
    return {
      x,
      y: ABOVE_HEAD + 3.8 + y * 0.4,
      z: 1,
      size:
        sizeBetween(seconds, IDEA, BULB_GONE) *
        (1 + 0.12 * Math.sin(onScreen * 26)),
    };
  },
};

/** What he does is quick; between two actions, one has the time to see him think, find, then read. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'word-falls', until: SEEN, hold: 0.2 },
    { name: 'scratches-his-head', until: SCRATCHED },
    { name: 'goes-left', until: TO_THE_LEFT },
    { name: 'taps-his-chin', until: TURNS_BACK },
    { name: 'goes-right', until: TO_THE_RIGHT },
    { name: 'tilts-his-head', until: TILTED_BACK, hold: 0.1 },
    { name: 'gives-up', until: STILL, hold: 0.32 },
    { name: 'bulb-is-off', until: IDEA, hold: 0.2 },
    { name: 'idea', until: FOUND_IT, hold: 0.4 },
    { name: 'runs', until: IS_READY, hold: 0.1 },
    { name: 'draws-the-line', until: DRAWN },
    { name: 'steps-back', until: CHECKS, hold: 0.3 },
    { name: 'utopia', until: AMAZED_AT, hold: 0.35 },
    { name: 'winds-up', until: WINDS_UP, hold: 0.1 },
    { name: 'spins', until: LANDS },
    { name: 'hops', until: LANDS_AGAIN },
    { name: 'overjoyed', until: SETTLED, hold: 0.25 },
    { name: 'leaves', until: SECONDS },
  ],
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
    timing: TIMING,
    frames,
    props: [
      ...letters,
      missingCubes,
      ...line,
      ...threeDots(TAPS, TURNS_BACK + 2 * STEP),
      ...threeDots(
        [0, 0.08, 0.16].map((after) => TO_THE_RIGHT + after),
        STILL,
      ),
      lightBulb,
      rays,
      carried(PENCIL, 'right-hand', { from: RUNS, to: MERGES }),
    ],
    bursts: [
      // After the time when the bulb is still off
      {
        at: IDEA + 0.02,
        kind: 'gold',
        count: 10,
        from: [6, 32, -12],
        width: 16,
      },
      {
        // Once the pencil goes fast: before, they would fall where it has not been
        at: DRAWS + 0.14,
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
        at: WINDS_UP + 0.02,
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
