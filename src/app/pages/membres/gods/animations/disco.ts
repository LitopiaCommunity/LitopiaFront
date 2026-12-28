import { CharacterAnimation } from '../../../../characters/animation/story';
import { Keyframe, progress } from '../../../../characters/animation/keyframes';
import { DrawnPose, mirrored } from '../../../../characters/animation/pose';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { DANCE_FLOOR, DANCING_PIGMAN } from './disco-props';

/** It pops up next to him, already turning: he starts back. */
const STARTLED: DrawnPose = {
  rightArm: [-0.5, -0.75],
  leftArm: [-0.9, 0.55],
  rightLeg: [0.25, -0.2],
  leftLeg: [-0.3, 0.1],
  head: [0.1, 0.45, 0.1],
  bend: -0.12,
  lean: 0.13,
  turn: 0.4,
  // Leaning back, his right foot would sink into the ground
  y: 0.66,
};
/** Then he leans over it: what is it doing? */
const CURIOUS: DrawnPose = {
  rightArm: [0.35, -0.2],
  leftArm: [0.3, 0.3],
  rightLeg: [0.15, -0.12],
  leftLeg: [-0.15, 0.12],
  head: [-0.12, 0.45, 0.05],
  bend: 0.3,
  lean: -0.05,
  turn: 0.45,
};
/** One hand on his chin, his head tilted. */
const PUZZLED: DrawnPose = {
  rightArm: [-2, 0.5],
  leftArm: [-0.75, -0.55],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [0.12, 0.4, -0.3],
  bend: 0.05,
  lean: 0.03,
  turn: 0.35,
};
/** And seen from the other side? His weight goes with his head. */
const NO_CLEARER: DrawnPose = {
  ...PUZZLED,
  rightArm: [-1.75, 0.45],
  head: [-0.08, 0.35, 0.34],
  bend: 0.12,
  lean: -0.08,
  turn: 0.42,
};
/** To the visitor, his hand still on his chin: do you see what I see? */
const ASKING: DrawnPose = {
  ...PUZZLED,
  rightArm: [-1.65, 0.5],
  head: [-0.08, -0.35, 0.22],
  bend: -0.02,
  lean: -0.03,
  turn: 0.2,
};
/** Back to it, closer: it goes round, and round. */
const STUDYING: DrawnPose = {
  ...PUZZLED,
  rightArm: [-1.8, 0.45],
  head: [0.05, 0.5, -0.1],
  bend: 0.2,
  lean: -0.02,
  turn: 0.42,
};
/** A finger that taps on his chin: something is coming to him. */
const TAPPING: DrawnPose = {
  ...STUDYING,
  rightArm: [-1.5, 0.3],
  head: [-0.06, 0.45, -0.16],
};
/** His head comes up: that's it, he has got it. */
const GETTING_IT: DrawnPose = {
  ...STUDYING,
  head: [-0.18, 0.5, 0.04],
  bend: 0.02,
};
/** It takes his head first, he has not noticed yet. */
const FIRST_NOD_DOWN: DrawnPose = {
  ...STUDYING,
  head: [0.4, 0.45, 0.05],
  bend: 0.26,
};
const FIRST_NOD_UP: DrawnPose = {
  ...STUDYING,
  head: [-0.12, 0.45, -0.1],
  bend: 0.08,
};
/** Then all of him, knees too: he likes it. His hips go back, his feet stay where they are. */
const NOD_DOWN: DrawnPose = {
  rightArm: [-0.45, -0.3],
  leftArm: [-0.45, 0.3],
  rightLeg: [-0.3, -0.14],
  leftLeg: [-0.3, 0.14],
  head: [0.42, 0.3, 0.1],
  bend: 0.24,
  lean: 0.05,
  turn: 0.3,
  x: -1.05,
  z: -3.4,
};
const DEEP_NOD: DrawnPose = {
  ...NOD_DOWN,
  rightArm: [-0.9, -0.45],
  leftArm: [-0.9, 0.45],
  rightLeg: [-0.45, -0.18],
  leftLeg: [-0.45, 0.18],
  bend: 0.4,
  lean: -0.05,
  x: -1.5,
  z: -5,
};
const NOD_UP: DrawnPose = {
  rightArm: [-0.1, -0.2],
  leftArm: [-0.1, 0.2],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
  head: [-0.15, 0.3, -0.1],
  bend: -0.05,
  lean: -0.05,
  turn: 0.25,
};
/** He turns to the visitor, gathered: here he goes. */
const READY: DrawnPose = {
  rightArm: [0.45, -0.3],
  leftArm: [0.45, 0.3],
  rightLeg: [-0.4, -0.25],
  leftLeg: [-0.4, 0.25],
  head: [0, -0.05, 0],
  bend: 0.28,
  turn: 0.05,
};

/** The poses of the hidden dance of Litopia Elytra. */
const POINT_UP: DrawnPose = {
  rightArm: [0, -2.5],
  leftArm: [-0.5, 0.45],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.12],
  head: [-0.15, -0.5, 0.12],
  lean: -0.07,
  turn: -0.35,
};
const POINT_DOWN: DrawnPose = {
  rightArm: [-0.75, 0.55],
  leftArm: [0.25, 0.8],
  rightLeg: [-0.35, -0.12],
  leftLeg: [0, 0.35],
  head: [0.3, 0.45, -0.12],
  lean: 0.08,
  turn: 0.3,
  bend: 0.2,
};
const ARM_WAVE: DrawnPose = {
  rightArm: [0, -1.75],
  leftArm: [-1.5, -0.5],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.35],
  head: [0, -0.7, -0.1],
  lean: 0.1,
  turn: -0.35,
};
const KICK: DrawnPose = {
  rightArm: [0, -1.7],
  leftArm: [0, 1.7],
  leftLeg: [-1.05, 0.15],
  head: [0.1, 0.2, -0.15],
  lean: 0.08,
};
const CROUCH: DrawnPose = {
  rightArm: [0.7, -0.3],
  leftArm: [0.7, 0.3],
  rightLeg: [0, -0.75],
  leftLeg: [0, 0.75],
  head: [0.4, 0, 0],
};
/** Like the zombified pigman of his gold farm, that turned on itself. */
const SPUN = 4 * Math.PI;
const FINALE: DrawnPose = {
  rightArm: [0, -2.35],
  leftArm: [0, 0.95],
  rightLeg: [0, -0.42],
  leftLeg: [0, 0.3],
  head: [-0.3, -0.6, 0.1],
  lean: 0.06,
  turn: SPUN,
};
/** He is done, it is not. */
const IT_STILL_TURNS: DrawnPose = {
  rightArm: [-0.15, -1.55],
  leftArm: [0.35, 0.3],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.2],
  head: [0.02, 0.7, -0.12],
  bend: 0.12,
  lean: -0.04,
  turn: SPUN + 0.15,
};
/** Both hands open: nothing to be done. */
const SHRUGGING: DrawnPose = {
  rightArm: [-0.55, -0.75],
  leftArm: [-0.55, 0.75],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [0.05, -0.05, 0.28],
  bend: -0.06,
  turn: SPUN,
};

const STEPS = [
  POINT_UP,
  POINT_DOWN,
  POINT_UP,
  POINT_DOWN,
  ARM_WAVE,
  mirrored(ARM_WAVE),
  KICK,
  mirrored(KICK),
];
const BEAT = 0.27;

/** It is there first; then he sees it. */
const POPPED = 0.1;
const SEEN = 0.08;
const RECOILED = 0.15;
const JUMPED = 0.22;
const LEANED = 0.48;
const WONDERS = LEANED + 0.25;
const COMPARED = WONDERS + 0.32;
const ASKED = COMPARED + 0.18;
const CLOSER = ASKED + 0.24;
const TAPS = 3;
const TAP = 0.26;
const STUDIED = CLOSER + TAPS * TAP;
const NODS: readonly [down: DrawnPose, up: DrawnPose][] = [
  [FIRST_NOD_DOWN, FIRST_NOD_UP],
  [NOD_DOWN, NOD_UP],
  [DEEP_NOD, NOD_UP],
];
const NODDED = STUDIED + NODS.length * 2 * BEAT;
const GATHERED = NODDED + 0.2;
/** The floor lights up, and he dances. */
export const DANCES = GATHERED;
const DANCED = DANCES + STEPS.length * BEAT;
const SPIN_START = DANCED + BEAT;
const SPIN_END = SPIN_START + 3 * BEAT;
const POSED = SPIN_END + 0.14;
const LOOKED = POSED + 0.2;
const HOPPED = LOOKED + 0.08;
const SHRUGGED = LOOKED + 0.18;
const SECONDS = SHRUGGED + 0.4;

function tapped(rank: number): Keyframe[] {
  const from = CLOSER + rank * TAP;
  return [
    { at: from + TAP * 0.55, pose: TAPPING },
    {
      at: from + TAP,
      pose: rank === TAPS - 1 ? GETTING_IT : STUDYING,
      ease: 'snap',
    },
  ];
}

/** Down on the beat, up on the next one. */
function nodded([down, up]: (typeof NODS)[number], rank: number): Keyframe[] {
  const from = STUDIED + rank * 2 * BEAT;
  return [
    { at: from + BEAT, pose: down, ease: 'drop' },
    { at: from + 2 * BEAT, pose: up },
  ];
}

/** On each beat, he strikes the pose, up on his toes, then comes down. */
function danced(pose: DrawnPose, beat: number): Keyframe[] {
  const from = DANCES + beat * BEAT;
  return [
    { at: from + 0.13, pose: { ...pose, y: 1.6 }, ease: 'snap' },
    { at: from + BEAT, pose },
  ];
}

/** He looks, he wonders, he gets it; then nothing slows the dance down. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'starts-back', until: JUMPED, hold: 0.15 },
    { name: 'leans-over', until: LEANED, hold: 0.25 },
    { name: 'wonders', until: WONDERS, hold: 0.3 },
    { name: 'tilts-the-other-way', until: COMPARED, hold: 0.25 },
    { name: 'asks', until: ASKED, hold: 0.45 },
    { name: 'studies-it', until: CLOSER },
    { name: 'taps-his-chin', until: STUDIED, hold: 0.35 },
    { name: 'nods-along', until: NODDED },
    { name: 'here-he-goes', until: GATHERED, hold: 0.35 },
    { name: 'dances', until: DANCED },
    { name: 'crouches', until: SPIN_START, hold: 0.1 },
    { name: 'spins', until: SPIN_END },
    { name: 'strikes-the-pose', until: POSED, hold: 0.5 },
    { name: 'it-still-turns', until: LOOKED, hold: 0.55 },
    { name: 'shrugs', until: SHRUGGED, hold: 0.35 },
    { name: 'leaves', until: SECONDS },
  ],
};

const beatAt = (seconds: number) =>
  Math.floor((seconds - DANCES) / BEAT + 1e-6);

/** It hops on each beat, from the ground, then from the floor. */
function pigmanHeight(seconds: number): number {
  const hop = Math.abs(Math.sin(((seconds - DANCES) / BEAT) * Math.PI));
  const isDancing = seconds > DANCES && seconds < SPIN_END;
  const floor =
    progress(seconds, DANCES, DANCES + 0.13) -
    progress(seconds, SHRUGGED, SHRUGGED + 0.25);
  return floor + (isDancing ? hop * 1.5 : 0);
}

/**
 * On 19 February 2019, he makes a video of a zombified pigman that turns on itself in his gold farm, in a
 * whirl of lights, a sword in its hand: the « disco pigman », fiche c060. Here he finds it, wonders, then dances
 * with it; he stops, it does not.
 */
export const DISCO: CharacterAnimation = {
  caption: 'Le « disco pigman » de sa ferme à or, 2019',
  seconds: SECONDS,
  timing: TIMING,
  frames: [
    { at: 0, pose: {} },
    { at: SEEN, pose: {} },
    { at: RECOILED, pose: { ...STARTLED, y: 2.2 }, ease: 'snap' },
    { at: JUMPED, pose: STARTLED, ease: 'drop' },
    { at: LEANED, pose: CURIOUS },
    { at: WONDERS, pose: PUZZLED },
    { at: COMPARED, pose: NO_CLEARER },
    { at: ASKED, pose: ASKING, ease: 'snap' },
    { at: CLOSER, pose: STUDYING },
    ...Array.from({ length: TAPS }, (_unused, rank) => tapped(rank)).flat(),
    ...NODS.flatMap(nodded),
    { at: GATHERED, pose: READY, ease: 'snap' },
    ...STEPS.flatMap(danced),
    { at: SPIN_START, pose: CROUCH },
    {
      at: SPIN_START + 0.2,
      pose: {
        rightArm: [0, -1.9],
        leftArm: [0, 1.9],
        turn: SPUN * 0.2,
        y: 4,
        head: [-0.2, 0, 0],
      },
      ease: 'linear',
    },
    {
      at: SPIN_END,
      pose: {
        rightArm: [0, -1.7],
        leftArm: [0, 1.7],
        turn: SPUN,
        y: 2,
        head: [-0.2, 0, 0],
      },
      ease: 'linear',
    },
    { at: POSED, pose: FINALE, ease: 'snap' },
    { at: LOOKED, pose: IT_STILL_TURNS },
    { at: HOPPED, pose: { ...SHRUGGING, y: 0.6 }, ease: 'snap' },
    { at: SHRUGGED, pose: SHRUGGING },
    { at: SECONDS, pose: { turn: SPUN } },
  ],
  props: [
    {
      model: DANCE_FLOOR,
      placeAt: (seconds) => ({
        x: 0,
        y: 0,
        z: 0,
        size:
          progress(seconds, DANCES, DANCES + 0.13, 'snap') -
          progress(seconds, SHRUGGED, SHRUGGED + 0.25),
        shade: Math.max(0, beatAt(seconds)),
      }),
    },
    // The star of the video: it never stops turning, even when everything else is held
    {
      model: DANCING_PIGMAN,
      placeAt: (seconds, onScreen = seconds) => ({
        x: 13.5,
        y: pigmanHeight(seconds),
        z: -1,
        turn: onScreen * 7,
        size:
          progress(seconds, 0, POPPED, 'snap') -
          progress(seconds, SECONDS - 0.22, SECONDS - 0.02),
      }),
    },
  ],
  bursts: [
    {
      at: STUDIED,
      until: NODDED,
      kind: 'note',
      count: 4,
      from: [15, 20, -4],
      width: 8,
    },
    {
      at: DANCES + 0.1,
      until: SPIN_END,
      kind: 'note',
      count: 20,
      from: [0, 22, -5],
      width: 30,
    },
    {
      at: SPIN_START + 0.1,
      until: SPIN_END,
      kind: 'glint',
      count: 26,
      from: [0, 6, 6],
      width: 26,
    },
    {
      // Behind him: in front, they would hide the pose
      at: SPIN_END + 0.12,
      kind: 'confetti',
      count: 60,
      from: [0, 14, -9],
      width: 16,
    },
  ],
};
