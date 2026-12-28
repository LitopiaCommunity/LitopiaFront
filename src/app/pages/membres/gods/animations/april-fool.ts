import {
  CharacterAnimation,
  PropPlace,
} from '../../../../characters/animation/story';
import {
  alternate,
  Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { DrawnPose, mix } from '../../../../characters/animation/pose';
import { StoryTiming } from '../../../../characters/animation/story-clock';
import { laugh } from '../../../../characters/animation/toolbox/gestures';
import { KEY } from './april-fool-props';

const SAD: DrawnPose = {
  head: [0.5, -0.3, 0.1],
  bend: 0.18,
  rightArm: [-0.25, -0.12],
  leftArm: [-0.1, 0.05],
};
const GOODBYE: DrawnPose = {
  ...SAD,
  bend: 0.08,
  rightArm: [0, -2.6],
  head: [0.2, 0, 0.18],
};
const WAVING: DrawnPose = {
  ...GOODBYE,
  rightArm: [0, -1.95],
  head: [0.28, 0, 0.06],
  lean: 0.03,
};
/** At arm's length, his eyes on them. */
const HANDS_OVER: DrawnPose = {
  bend: 0.1,
  rightArm: [0, -Math.PI / 2],
  leftArm: [-0.1, 0.05],
  head: [0.2, -0.75, 0],
};
/** No, not yet: he takes them back against him, in both hands. */
const KEEPS_THEM: DrawnPose = {
  bend: 0.24,
  lean: -0.04,
  rightArm: [-1.25, 0.45],
  leftArm: [-1.15, -0.5],
  head: [0.45, 0.1, 0.18],
};
const EMPTY_HANDED: DrawnPose = {
  ...SAD,
  bend: 0.24,
  rightArm: [-0.15, -0.1],
  head: [0.55, -0.6, 0],
};

/** His back is turned: the visitor sees his cape. */
const GONE = 2.9;
/** Facing the visitor again, by the other side: he never undoes his turn. */
const BACK = 2 * Math.PI - 0.1;

const WAVE_START = 0.4;
const HALF_WAVE = 0.22;
const OFFERED = 1.66;
const KEPT = OFFERED + 0.3;
const HANDED_OVER = KEPT + 0.34;
const LANDED = HANDED_OVER + 0.27;
const LOOKED = LANDED + 0.28;
const WALK_START = LOOKED + 0.56;

/** How far a leg goes, and how long a step takes: he drags his feet. */
const SWING = 0.42;
const STEP = 0.42;
const STEPS = 5;
/** From a hip to the ground. */
const LEG = 12;
const FAR = 0.86;
const STOPPED = WALK_START + STEPS * STEP;

const SLUMPED = STOPPED + 0.18;
const BREATHED_IN = SLUMPED + 0.36;
const SIGHED = BREATHED_IN + 0.24;
const PEEKED = SIGHED + 0.17;
const LOOKED_CLOSER = PEEKED + 0.16;
const HIDDEN = LOOKED_CLOSER + 0.15;
const GIGGLE = 0.09;
const GIGGLES = 6;
const SILENT = HIDDEN + (GIGGLES + 1) * GIGGLE;
const GATHERED = SILENT + 0.16;
const TAKEN_OFF = GATHERED + 0.05;
const LEAPT = GATHERED + 0.17;
const BACK_DOWN = LEAPT + 0.15;
const CHEERED = BACK_DOWN + 0.12;
const LAUGH_START = CHEERED + 0.1;
const LAUGHED = LAUGH_START + 7 * 0.12;
const POINTED = LAUGHED + 0.16;
const NODDED = POINTED + 0.26;
const SECONDS = NODDED + 0.32;

const TIMING: StoryTiming = {
  beats: [
    { name: 'the-keys', until: 0.2, hold: 0.3 },
    { name: 'goodbye', until: WAVE_START + 4 * HALF_WAVE },
    { name: 'offers-them', until: OFFERED, hold: 0.15 },
    { name: 'keeps-them', until: KEPT, hold: 0.35 },
    { name: 'hands-them-over', until: HANDED_OVER, hold: 0.25 },
    { name: 'lets-go', until: LANDED },
    { name: 'empty-handed', until: LOOKED, hold: 0.3 },
    { name: 'turns-away', until: WALK_START },
    { name: 'walks-away', until: STOPPED },
    { name: 'stops', until: SLUMPED, hold: 0.15 },
    { name: 'sighs', until: SIGHED, hold: 0.27 },
    { name: 'peeks', until: PEEKED, hold: 0.35 },
    { name: 'looks-closer', until: LOOKED_CLOSER, hold: 0.35 },
    { name: 'hides', until: HIDDEN },
    { name: 'giggles', until: SILENT, hold: 0.32 },
    { name: 'winds-up', until: GATHERED, hold: 0.1 },
    { name: 'leaps', until: BACK_DOWN },
    { name: 'april-fool', until: CHEERED, hold: 0.4 },
    { name: 'laughs', until: LAUGHED },
    { name: 'got-you', until: POINTED, hold: 0.3 },
    { name: 'nods', until: NODDED },
    { name: 'leaves', until: SECONDS },
  ],
};

/**
 * Where he is, and how small, once his feet have left that many steps behind: he goes forward as far as his legs
 * open, so that no foot slides.
 */
function walkedTo(steps: number): DrawnPose {
  const part = steps / STEPS;
  const size = mix(1, FAR, part);
  const stride = 2 * LEG * Math.sin(SWING) * Math.sin(GONE);
  return { turn: GONE, x: stride * steps * mix(1, FAR, part / 2), size };
}

const TURN_PARTS = 6;

/** Heavily, from one foot to the other: slow to start, slow to end. */
function turnedAway(_: unknown, rank: number): Keyframe {
  const part = (rank + 1) / TURN_PARTS;
  const step = 0.28 * Math.sin(part * 2 * Math.PI);
  return {
    at: mix(LOOKED, WALK_START, part),
    pose: {
      ...EMPTY_HANDED,
      turn: GONE * progress(part, 0, 1),
      head: [mix(0.55, 0.5, part), mix(-0.6, 0, part), 0],
      rightLeg: [-step, 0],
      leftLeg: [step, 0],
    },
    ease: 'linear',
  };
}

/** One foot in front, then the other: half a step to leave, half a step to stop. */
function footDown(_: unknown, rank: number): Keyframe {
  const side = rank % 2 === 0 ? 1 : -1;
  return {
    at: WALK_START + (rank + 0.5) * STEP,
    pose: {
      ...walkedTo(rank + 0.5),
      rightLeg: [SWING * side, 0],
      leftLeg: [-SWING * side, 0],
      rightArm: [-0.3 * side, -0.05],
      leftArm: [0.3 * side, 0.05],
      head: [0.55, 0, 0.08 * side],
      bend: 0.2,
      lean: 0.035 * side,
    },
    ease: 'linear',
  };
}

const ARRIVED: DrawnPose = {
  ...walkedTo(STEPS),
  head: [0.45, 0, 0],
  bend: 0.16,
  rightArm: [0, -0.05],
  leftArm: [0, 0.05],
};
const SLUMP: DrawnPose = { ...ARRIVED, head: [0.62, 0, 0.1], bend: 0.3 };
/** His arms open and he stands taller, then all of him comes down. */
const BREATHING_IN: DrawnPose = {
  ...ARRIVED,
  y: 0.6,
  head: [-0.1, 0, -0.05],
  bend: -0.08,
  rightArm: [-0.1, -0.42],
  leftArm: [-0.1, 0.42],
};
const SIGHING: DrawnPose = {
  ...SLUMP,
  head: [0.75, 0, 0.16],
  bend: 0.46,
  rightArm: [-0.3, 0],
  leftArm: [-0.3, 0],
};
/** Over his shoulder, towards those who are sad: are they still there? */
const PEEK: DrawnPose = {
  ...ARRIVED,
  turn: 4.25,
  head: [-0.05, 1.05, -0.12],
  bend: 0.05,
  leftLeg: [-0.2, 0],
  rightLeg: [0.15, 0],
};
/** His head on the other side: do they believe it? */
const PEEK_CLOSER: DrawnPose = {
  ...PEEK,
  turn: 4.4,
  head: [0.08, 1.1, 0.24],
  bend: 0.16,
  lean: 0.08,
};
const INNOCENT: DrawnPose = {
  ...ARRIVED,
  head: [0.35, 0, 0],
  bend: 0.12,
};
/** His shoulders shake: is he crying? */
const SNORT: DrawnPose = {
  ...ARRIVED,
  y: 1.6,
  bend: 0.22,
  head: [0.62, 0, 0.1],
  rightArm: [-0.75, 0.25],
  leftArm: [-0.75, -0.25],
};
const SMOTHERED: DrawnPose = { ...SNORT, y: 0, bend: 0.4 };

const TA_DA: DrawnPose = {
  turn: BACK,
  x: 2,
  rightArm: [0, -2.35],
  leftArm: [0, 2.35],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
  head: [-0.2, 0, 0.1],
  bend: -0.1,
};
const LAUGHING: DrawnPose = {
  turn: BACK,
  x: 2,
  rightArm: [-1.55, 0.1],
  leftArm: [-0.75, -0.55],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  bend: 0.28,
  head: [-0.1, 0, 0.15],
};
/** His finger towards the visitor, his other hand on his hip: from the side, so that his arm is seen. */
const GOT_YOU: DrawnPose = {
  ...LAUGHING,
  turn: BACK - 0.5,
  bend: -0.12,
  rightArm: [-1.6, 0.05],
  leftArm: [0.35, 0.75],
  head: [0.05, 0.5, 0.22],
};
/** One last laugh, his finger still up. */
const NODDING: DrawnPose = {
  ...GOT_YOU,
  bend: 0.12,
  rightArm: [-1.35, 0.05],
  head: [0.3, 0.45, -0.05],
};

/** From its bits to its ring. */
const KEY_HEIGHT = 12;

/** Out of his hand, they turn over and stay planted in the ground, where he leaves them. */
function leftKeys(seconds: number): PropPlace | null {
  if (seconds <= HANDED_OVER) {
    return null;
  }
  const flown = progress(seconds, HANDED_OVER, LANDED, 'linear');
  const since = Math.max(0, seconds - LANDED);
  const wobble = 0.22 * Math.sin(since * 26) * Math.exp(-since * 9);
  return {
    x: mix(-13, -14.5, flown),
    y: mix(23, KEY_HEIGHT, progress(seconds, HANDED_OVER, LANDED, 'drop')),
    z: mix(1, 2, flown),
    turn: 0.3 * flown,
    roll: Math.PI,
    spin: mix(Math.PI / 2, 0, flown) + wobble,
    size: 1 - progress(seconds, SECONDS - 0.3, SECONDS - 0.08),
  };
}

/**
 * On 1 April 2021, he says that he leaves the server and gives his keys back; everyone says goodbye to him,
 * and it was a joke: fiche c215.
 */
export const APRIL_FOOL: CharacterAnimation = {
  caption: 'Le faux départ du 1ᵉʳ avril 2021',
  seconds: SECONDS,
  timing: TIMING,
  zoom: 1,
  frames: [
    { at: 0, pose: {} },
    { at: 0.2, pose: SAD },
    ...alternate([GOODBYE, WAVING], {
      from: WAVE_START,
      step: HALF_WAVE,
      count: 5,
    }),
    { at: OFFERED, pose: HANDS_OVER },
    { at: KEPT, pose: KEEPS_THEM },
    { at: HANDED_OVER, pose: HANDS_OVER },
    // Without their weight, his arm goes up
    {
      at: HANDED_OVER + 0.09,
      pose: { ...HANDS_OVER, rightArm: [0, -1.78], head: [0.3, -0.75, 0] },
    },
    { at: LANDED, pose: { ...HANDS_OVER, head: [0.55, -0.75, 0] } },
    { at: LOOKED, pose: EMPTY_HANDED },
    ...Array.from({ length: TURN_PARTS }, turnedAway),
    ...Array.from({ length: STEPS }, footDown),
    { at: STOPPED, pose: ARRIVED, ease: 'linear' },
    { at: SLUMPED, pose: SLUMP },
    { at: BREATHED_IN, pose: BREATHING_IN },
    { at: SIGHED, pose: SIGHING },
    { at: PEEKED, pose: PEEK, ease: 'snap' },
    { at: LOOKED_CLOSER, pose: PEEK_CLOSER },
    { at: HIDDEN, pose: INNOCENT, ease: 'snap' },
    ...alternate([SNORT, SMOTHERED], {
      from: HIDDEN + GIGGLE,
      step: GIGGLE,
      count: GIGGLES,
    }),
    { at: SILENT, pose: { ...ARRIVED, head: [0.05, 0, 0], bend: 0 } },
    {
      at: GATHERED,
      pose: {
        ...ARRIVED,
        turn: GONE - 0.25,
        rightLeg: [-0.75, -0.05],
        leftLeg: [0.55, 0.05],
        rightArm: [0.8, -0.25],
        leftArm: [0.8, 0.25],
        bend: 0.5,
        head: [0.2, 0, 0],
      },
    },
    // The ground is left at once; he hangs in the air while he turns round
    {
      at: TAKEN_OFF,
      pose: {
        turn: 3.9,
        x: 9,
        y: 7.5,
        size: 0.95,
        rightArm: [0, -1.5],
        leftArm: [0, 1.5],
        rightLeg: [0.2, -0.15],
        leftLeg: [-0.2, 0.15],
      },
      ease: 'linear',
    },
    {
      at: mix(TAKEN_OFF, LEAPT, 0.5),
      pose: {
        turn: 5.4,
        x: 6.5,
        y: 8.7,
        size: 1.03,
        rightArm: [0, -2.3],
        leftArm: [0, 2.3],
        rightLeg: [0.1, -0.45],
        leftLeg: [-0.1, 0.45],
        head: [-0.2, 0, 0],
      },
      ease: 'linear',
    },
    {
      at: LEAPT,
      pose: {
        turn: BACK,
        x: 4.5,
        y: 9,
        size: 1.08,
        rightArm: [0, -2.6],
        leftArm: [0, 2.6],
        rightLeg: [0, -0.6],
        leftLeg: [0, 0.6],
        head: [-0.3, 0, 0],
      },
      ease: 'linear',
    },
    {
      at: BACK_DOWN,
      pose: {
        ...TA_DA,
        bend: 0.22,
        head: [0.15, 0, 0],
        rightArm: [-0.3, -1.6],
        leftArm: [-0.3, 1.6],
      },
      ease: 'drop',
    },
    { at: CHEERED, pose: TA_DA, ease: 'snap' },
    ...laugh(LAUGH_START, { count: 8, pose: LAUGHING }),
    { at: POINTED, pose: GOT_YOU, ease: 'snap' },
    { at: mix(POINTED, NODDED, 0.5), pose: NODDING },
    { at: NODDED, pose: GOT_YOU },
  ],
  props: [
    // He waves them, then hands them over
    {
      model: KEY,
      on: 'right-hand',
      placeAt: (seconds) =>
        seconds > HANDED_OVER
          ? null
          : {
              x: 0,
              y: 1,
              z: 0,
              roll: Math.PI,
              size: progress(seconds, 0.05, 0.2, 'snap'),
            },
    },
    { model: KEY, placeAt: leftKeys },
  ],
  bursts: [
    { at: LANDED, kind: 'dust', count: 4, from: [-14.5, 1, 3], width: 4 },
    // On both sides, behind him: his laugh is what matters
    { at: LEAPT, kind: 'fish', count: 7, from: [-9, 16, -6], width: 8 },
    { at: LEAPT, kind: 'fish', count: 7, from: [15, 16, -6], width: 8 },
    { at: LAUGH_START, kind: 'laugh', count: 1, from: [-9, 31, 4] },
    { at: LAUGH_START + 0.3, kind: 'laugh', count: 1, from: [13.5, 32, 4] },
    { at: LAUGH_START + 0.6, kind: 'laugh', count: 1, from: [-9, 32, 4] },
  ],
};
