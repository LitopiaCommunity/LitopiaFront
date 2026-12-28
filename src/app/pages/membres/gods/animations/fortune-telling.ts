import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type { CharacterAnimation } from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { arc, pulse } from '../../../../characters/animation/toolbox/timing';
import { CRYSTAL_BALL, ORACLE_PIG } from './fortune-telling-props';

const HANDS_HIGH: DrawnPose = {
  turn: -0.2,
  rightArm: [-1.75, -0.1],
  leftArm: [-1.05, 0.35],
  head: [0.15, -0.25, 0.1],
  bend: 0.22,
  lean: 0.04,
};
const HANDS_LOW: DrawnPose = {
  ...HANDS_HIGH,
  turn: 0,
  rightArm: [-1.05, -0.35],
  leftArm: [-1.75, 0.1],
  head: [0.15, 0.25, -0.1],
  lean: -0.04,
};
const PEERING: DrawnPose = {
  rightArm: [-1.3, -0.5],
  leftArm: [-1.3, 0.5],
  bend: 0.4,
  head: [-0.1, 0, 0],
  z: -3,
};
/** He walks around it with his eyes only: one side, then the other. */
const FROM_THE_LEFT: DrawnPose = {
  ...PEERING,
  turn: 0.22,
  rightArm: [-1.15, -0.65],
  leftArm: [-1.45, 0.35],
  head: [0.05, -0.4, 0.28],
  lean: 0.2,
};
const FROM_THE_RIGHT: DrawnPose = {
  ...PEERING,
  turn: -0.22,
  rightArm: [-1.45, -0.35],
  leftArm: [-1.15, 0.65],
  head: [0.05, 0.4, -0.28],
  lean: -0.2,
};
/** He stands up again, a hand on his chin, the other one under his elbow: that is not much of an answer. */
const PUZZLED: DrawnPose = {
  turn: -0.35,
  rightArm: [-1.95, 0.62],
  leftArm: [-0.95, -0.6],
  leftLeg: [0, 0.14],
  bend: -0.06,
  head: [0.12, 0.25, 0.3],
  z: -3,
};
/** The same doubt, his head on the other side. */
const STILL_PUZZLED: DrawnPose = {
  ...PUZZLED,
  rightArm: [-1.82, 0.62],
  bend: 0.04,
  head: [0.22, 0.3, -0.24],
};
const NOSE_ON_IT: DrawnPose = {
  ...PEERING,
  bend: 0.6,
  // His eyes stay above the ball
  head: [-0.4, 0, 0.1],
};
const STUNNED: DrawnPose = {
  rightArm: [-0.9, -1.9],
  leftArm: [-0.9, 1.9],
  rightLeg: [-0.35, -0.25],
  leftLeg: [0.1, 0.25],
  bend: -0.35,
  head: [-0.3, 0, 0],
  z: -5,
};
/** His arms forget to stay up: who is that, down there? */
const SEES_THE_PIG: DrawnPose = {
  ...STUNNED,
  rightArm: [-0.6, -0.95],
  leftArm: [-0.6, 1.1],
  bend: -0.2,
  head: [0.3, 0.75, 0],
  lean: 0.06,
};
/** Both hands on his knees: the pig is not tall. */
const LISTENING: DrawnPose = {
  turn: 0.3,
  rightArm: [-0.75, -0.05],
  leftArm: [-0.45, 0.35],
  rightLeg: [-0.15, -0.12],
  leftLeg: [0.1, 0.16],
  bend: 0.42,
  head: [0, 0.3, -0.15],
  lean: -0.1,
  z: -3,
};
/** From three quarters: an arm that points straight at the visitor cannot be seen. */
const POINTING: DrawnPose = {
  turn: -0.7,
  rightArm: [-1.6, -0.35],
  leftArm: [-0.95, 0.6],
  rightLeg: [-0.3, -0.1],
  leftLeg: [0.25, 0.1],
  bend: 0.1,
  head: [0.05, 0.6, 0.1],
};
/** The same, before the arm goes: his eyes have found someone. */
const FINDS_YOU: DrawnPose = {
  ...POINTING,
  rightArm: [0.1, -0.2],
  bend: 0.02,
  head: [0.1, 0.6, 0],
};
const WINDS_UP: DrawnPose = {
  ...FINDS_YOU,
  rightArm: [0.75, -0.35],
  bend: -0.1,
  head: [-0.1, 0.6, -0.1],
};
const FINGER_DOWN: DrawnPose = {
  ...POINTING,
  rightArm: [-1.15, -0.3],
  bend: 0.2,
  head: [0.18, 0.6, 0.1],
};
/** On his left hand, while he points with the other one. */
const HELD_BALL = { x: 5.5, y: 17, z: 13 };

/** The hands go around the ball faster and faster: it is filling up. */
const PASSES = [0.16, 0.6, 1, 1.35, 1.65, 1.9, 2.12];
const CHARGED = PASSES[PASSES.length - 1];
const PEERS = CHARGED + 0.36;
const LOOKS_LEFT = PEERS + 0.4;
/** On each side, his eyes go up along the ball. */
const SEEN_LEFT = LOOKS_LEFT + 0.36;
const LOOKS_RIGHT = SEEN_LEFT + 0.48;
const SEEN_RIGHT = LOOKS_RIGHT + 0.36;
const WONDERS = SEEN_RIGHT + 0.44;
/** His head goes from one shoulder to the other, once. */
const TILTS = WONDERS + 0.22;
const STILL_WONDERS = TILTS + 0.34;
/** One last look, from as close as he can. */
const LEANS_IN = STILL_WONDERS + 0.16;
export const VISION = LEANS_IN + 0.4;
/** Not at the cut itself: it would go off at the start of the silence instead of ending it. */
export const FLASHES = VISION + 0.02;
/** A few images later, he understands. */
const JUMPS = VISION + 0.07;
const LANDS = JUMPS + 0.32;
const STAGGERS = LANDS + 0.2;
const SEES_IT = STAGGERS + 0.16;
const LISTENS = SEES_IT + 0.36;
/** What the pig whispers: a hop for each word. */
const WHISPERS = [0.08, 0.36, 0.64].map((after) => LISTENS + after);
/** Ah? Then he nods, slowly: it all makes sense. */
const NODS = LISTENS + 0.98;
const HAS_HEARD = NODS + 0.24;
const LOOKS_AT_YOU = HAS_HEARD + 0.4;
const IS_READY = LOOKS_AT_YOU + 0.16;
export const POINTS = IS_READY + 0.14;
const WORD = 0.3;
/** « You will… »: the finger and the pig beat time together. */
const WORDS = [0.04, 0.04 + WORD, 0.04 + 2 * WORD].map(
  (after) => POINTS + after,
);
const HAS_TOLD = WORDS[2] + WORD;
const GONE = HAS_TOLD + 0.32;
const SECONDS = GONE + 0.08;

const HOP = 0.26;

const TIMING: StoryTiming = {
  beats: [
    { name: 'casts-his-spell', until: CHARGED },
    { name: 'peers', until: PEERS },
    { name: 'from-one-side', until: SEEN_LEFT },
    { name: 'from-the-other', until: SEEN_RIGHT, hold: 0.1 },
    { name: 'wonders', until: STILL_WONDERS, hold: 0.35 },
    // The ball goes out: nothing happens any more
    { name: 'nose-on-it', until: VISION, hold: 0.45 },
    { name: 'vision', until: LANDS },
    { name: 'stunned', until: STAGGERS, hold: 0.25 },
    { name: 'sees-the-pig', until: SEES_IT, hold: 0.3 },
    { name: 'turns-to-the-pig', until: LISTENS },
    { name: 'pig-whispers', until: HAS_HEARD, hold: 0.12 },
    { name: 'looks-at-you', until: LOOKS_AT_YOU, hold: 0.35 },
    { name: 'winds-up', until: IS_READY },
    { name: 'points-at-you', until: POINTS, hold: 0.45 },
    { name: 'foretells', until: HAS_TOLD, hold: 0.2 },
    { name: 'leaves', until: SECONDS },
  ],
};

const frames: Keyframe[] = [
  { at: 0, pose: {} },
  ...PASSES.map((at, rank) => ({
    at,
    pose: rank % 2 === 0 ? HANDS_HIGH : HANDS_LOW,
  })),
  { at: PEERS, pose: PEERING },
  { at: LOOKS_LEFT, pose: FROM_THE_LEFT },
  {
    at: SEEN_LEFT,
    pose: { ...FROM_THE_LEFT, bend: 0.5, head: [-0.2, -0.32, 0.36] },
  },
  { at: LOOKS_RIGHT, pose: FROM_THE_RIGHT },
  {
    at: SEEN_RIGHT,
    pose: { ...FROM_THE_RIGHT, bend: 0.5, head: [-0.2, 0.32, -0.36] },
  },
  { at: WONDERS, pose: PUZZLED },
  // The fingers on his chin
  { at: TILTS, pose: { ...PUZZLED, rightArm: [-1.8, 0.62], bend: 0 } },
  { at: STILL_WONDERS, pose: STILL_PUZZLED },
  { at: LEANS_IN, pose: { ...STILL_PUZZLED, bend: -0.1 } },
  { at: VISION, pose: NOSE_ON_IT },
  { at: JUMPS, pose: { ...NOSE_ON_IT, bend: 0.66 } },
  { at: JUMPS + 0.16, pose: { ...STUNNED, y: 7 }, ease: 'snap' },
  { at: LANDS, pose: STUNNED, ease: 'drop' },
  {
    at: LANDS + 0.08,
    pose: { ...STUNNED, bend: -0.12, rightLeg: [-0.5, -0.3] },
  },
  { at: STAGGERS, pose: { ...STUNNED, head: [-0.3, 0, 0.12] } },
  { at: SEES_IT, pose: SEES_THE_PIG, ease: 'snap' },
  { at: LISTENS, pose: LISTENING },
  // An ear closer and closer
  {
    at: LISTENS + 0.64,
    pose: { ...LISTENING, bend: 0.5, head: [0.02, 0.2, -0.34] },
  },
  { at: NODS, pose: { ...LISTENING, head: [0.32, 0.3, -0.15] } },
  { at: HAS_HEARD, pose: { ...LISTENING, head: [-0.1, 0.3, -0.05] } },
  { at: LOOKS_AT_YOU, pose: FINDS_YOU },
  { at: IS_READY, pose: WINDS_UP },
  { at: POINTS, pose: POINTING, ease: 'snap' },
  ...WORDS.flatMap((at): Keyframe[] => [
    { at: at + WORD / 2, pose: FINGER_DOWN },
    { at: at + WORD - 0.01, pose: POINTING },
  ]),
  { at: SECONDS, pose: POINTING },
];

/** From 0, it is empty, to 1. It fills up under his hands, goes out under his nose, then sees. */
function lightAt(seconds: number, onScreen: number): number {
  const flicker = 0.85 + 0.15 * Math.sin(onScreen * 14);
  const isFull =
    progress(seconds, 0.3, CHARGED) -
    progress(seconds, LEANS_IN, VISION) +
    progress(seconds, VISION, VISION + 0.06);
  return isFull * flicker;
}

/** The fortune teller's cart opens on 24 July 2023, with its crystal ball and its oracle pig: fiche c303. */
export const FORTUNE_TELLING: CharacterAnimation = {
  caption: 'La chariotte de voyance, 2023',
  seconds: SECONDS,
  timing: TIMING,
  frames,
  props: [
    {
      model: CRYSTAL_BALL,
      placeAt: (seconds, onScreen = seconds) => {
        const aside = progress(seconds, HAS_HEARD + 0.05, LOOKS_AT_YOU);
        return {
          x: mix(0, HELD_BALL.x, aside),
          y: mix(16 + Math.sin(onScreen * 4) * 0.8, HELD_BALL.y, aside),
          z: mix(12, HELD_BALL.z, aside),
          turn: onScreen * 2.6,
          size:
            (0.85 - 0.2 * aside) *
              (progress(seconds, 0, 0.22, 'snap') -
                progress(seconds, HAS_TOLD + 0.07, GONE)) +
            0.35 * pulse(seconds, VISION + 0.08),
          shade: lightAt(seconds, onScreen),
        };
      },
    },
    // It comes out of the vision, and hops at each word of the prediction
    {
      model: ORACLE_PIG,
      placeAt: (seconds) =>
        seconds < VISION
          ? null
          : {
              x: 13,
              y: [...WHISPERS, ...WORDS].reduce(
                (height, at) => height + 2.5 * arc(seconds, at, at + HOP),
                0,
              ),
              z: 0,
              // To him while it whispers, then both of them look at the visitor
              turn:
                -0.35 -
                0.4 *
                  (progress(seconds, STAGGERS, LISTENS) -
                    progress(seconds, HAS_HEARD, LOOKS_AT_YOU)),
              size:
                progress(seconds, VISION, VISION + 0.25, 'snap') -
                progress(seconds, HAS_TOLD + 0.07, GONE),
            },
    },
  ],
  bursts: [
    {
      at: 0.2,
      until: SEEN_LEFT,
      kind: 'rune',
      count: 34,
      from: [0, 20, 12],
      width: 22,
    },
    { at: FLASHES, kind: 'flash', count: 32, from: [0, 21, 14], width: 6 },
    {
      at: LISTENS,
      until: HAS_TOLD,
      kind: 'rune',
      count: 16,
      from: [13, 12, -4],
      width: 16,
    },
  ],
  shocks: [FLASHES],
};
