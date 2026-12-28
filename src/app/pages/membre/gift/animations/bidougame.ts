import {
  alternate,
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
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import {
  CROUCHED,
  LIFTING,
} from '../../../../characters/animation/toolbox/poses';
import { plantedWalk } from '../../../../characters/animation/toolbox/steps';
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

// --- The moments of the story, in the time of the game

const PUT = 0.62;
/** She has stepped back from it. */
const DUSTS = PUT + 0.42;
const SATISFIED_AT = DUSTS + 0.4;
/** The minecart shakes for a while: the visitor sees it, she does not. */
const SHAKES = SATISFIED_AT + 0.08;
export const FIRST_POP = SHAKES + 0.42;
const FIRST_LANDS = FIRST_POP + 0.6;
/** It did not come from the sky: she suspects the minecart, and that is when it does it again. */
const SEARCHES = FIRST_LANDS + 0.42;
const SEARCHES_ELSEWHERE = SEARCHES + 0.45;
const SEARCHED = SEARCHES_ELSEWHERE + 0.3;
const SUSPECTS = SEARCHED + 0.22;
const STARES = SUSPECTS + 0.38;
const SECOND_POP = STARES + 0.12;
const SECOND_LANDS = SECOND_POP + 0.56;
const SETS_OFF = SECOND_LANDS + 0.46;
const STEP = 0.48;
/** She bends over the minecart, that has gone quiet. */
const PEERS = SETS_OFF + 2 * STEP + 0.3;
const LOOKS_CLOSER = PEERS + 1;
export const FOUNTAIN = LOOKS_CLOSER + 0.02;
const CAUGHT = FOUNTAIN + 0.56;
const TOSSED = FOUNTAIN + 1.55;
/** The rails go up with her arms. */
const LEAVE_HER_HANDS = TOSSED - 0.1;

// --- The game stops answering: everything reads the same clock, that stands still for a moment

export const CRASH = FOUNTAIN + 2.55;
export const ANSWERS_AGAIN = CRASH + 1.35;
const STILL = ANSWERS_AGAIN - CRASH;

/** The time in the game. Below, every moment is told in it, but for the panel and the end. */
const gameTime = (seconds: number) =>
  seconds < CRASH ? seconds : Math.max(CRASH, seconds - STILL);

const SEATED = CRASH + 0.2;
/** She believes that it is over. */
const RELIEVED_AT = CRASH + 1.46;
const LAST_RAIL = RELIEVED_AT + 0.28;
const LAUGHS = LAST_RAIL + 0.42;
/** In time with the laughs of the other animations. An even count: it ends as it began, before the fist. */
const LAUGH = 0.11;
const LAUGH_COUNT = 8;
const TRIUMPHS = LAUGHS + LAUGH_COUNT * LAUGH;
/** In real time: the heap goes away. */
const LEAVING = TRIUMPHS + STILL + 0.04;
const SECONDS = LEAVING + 0.36;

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
/** On her feet again, away from the minecart. */
const STEPPING_BACK: DrawnPose = {
  x: 5.5,
  y: 1.2,
  turn: -0.45,
  bend: 0.2,
  rightArm: [-1, 0.25],
  leftArm: [-1, -0.25],
  rightLeg: [0.35, -0.1],
  leftLeg: [-0.4, 0.1],
};
const DUSTING: DrawnPose = {
  ...STANDING,
  rightArm: [-1.6, 0.45],
  leftArm: [-0.75, -0.45],
};
const DUSTING_BACK: DrawnPose = {
  ...DUSTING,
  rightArm: [-0.75, 0.45],
  leftArm: [-1.6, -0.45],
  head: [0.12, 0, 0.1],
};
/** Hands on the hips: that is what they call a job well done. */
const SATISFIED: DrawnPose = {
  ...STANDING,
  rightArm: [0.45, -0.5],
  leftArm: [0.45, 0.5],
  head: [-0.3, 0.1, 0],
  bend: -0.12,
};
/** She rocks on her feet, and nods to the visitor: not a look at the minecart. */
const SO_SATISFIED: DrawnPose = {
  ...SATISFIED,
  turn: 0.05,
  lean: -0.07,
  bend: -0.16,
  head: [-0.16, 0.2, 0.2],
};
/** The first pop: her shoulders jump, she has not seen anything yet. */
const JOLTED: DrawnPose = {
  ...STANDING,
  y: 2.5,
  turn: -0.35,
  rightArm: [-0.2, -0.95],
  leftArm: [-0.2, 0.95],
  head: [-0.1, -0.7, 0],
};
/** Her eyes follow the rail, over her head and down to the ground. */
const RAIL_ABOVE: DrawnPose = {
  ...STANDING,
  turn: 0,
  bend: -0.2,
  rightArm: [0.1, -0.45],
  leftArm: [0.1, 0.45],
  head: [-0.75, 0.15, 0],
};
const LOOKING_RIGHT: DrawnPose = {
  ...STANDING,
  turn: 0.35,
  bend: 0.16,
  rightArm: [0.25, -0.35],
  leftArm: [-0.15, 0.55],
  head: [0.2, 0.5, 0.1],
};
/** Where does it come from? A hand over her eyes, she searches the sky. */
const SEARCHING: DrawnPose = {
  ...STANDING,
  turn: 0.25,
  bend: -0.14,
  rightArm: [-2.7, -0.4],
  leftArm: [0.3, 0.5],
  head: [-0.6, 0.35, 0.05],
};
/** Her eyes go on along the clouds, while she looks that way. */
const SEARCHING_FURTHER: DrawnPose = {
  ...SEARCHING,
  turn: 0.29,
  head: [-0.68, 0.44, 0.08],
};
const SEARCHING_ELSEWHERE: DrawnPose = {
  ...SEARCHING,
  turn: 0,
  lean: 0.04,
  head: [-0.6, -0.35, -0.08],
};
const SEARCHING_ELSEWHERE_STILL: DrawnPose = {
  ...SEARCHING_ELSEWHERE,
  turn: -0.04,
  head: [-0.5, -0.43, -0.12],
};
/** « Was that you? », to the minecart, out of the corner of her eye. */
const SUSPICIOUS: DrawnPose = {
  ...STANDING,
  turn: -0.3,
  bend: 0.12,
  lean: -0.05,
  rightArm: [0.3, -0.55],
  leftArm: [0.3, 0.55],
  head: [0.12, -0.55, 0.22],
};
/** Closer, her head on one side: it does not answer. */
const MORE_SUSPICIOUS: DrawnPose = {
  ...SUSPICIOUS,
  bend: 0.2,
  lean: -0.09,
  head: [0.16, -0.6, 0.34],
};
const RAIL_ON_THE_LEFT: DrawnPose = {
  ...STANDING,
  turn: -0.4,
  bend: -0.12,
  rightArm: [-0.3, -0.7],
  leftArm: [-0.1, 0.5],
  head: [-0.5, -0.6, 0],
};
const LOOKING_LEFT: DrawnPose = {
  ...RAIL_ON_THE_LEFT,
  turn: -0.45,
  bend: 0.1,
  head: [0.1, -0.5, -0.1],
};
/** Ready to run away: her feet stay where they are, apart, until she takes a step. */
const WARY: DrawnPose = {
  turn: -0.5,
  bend: 0.16,
  rightArm: [-0.35, -0.45],
  leftArm: [-0.35, 0.45],
  head: [0.1, -0.25, 0.1],
};
/** One foot, the chest held back, then the other. The first three footfalls are only how she stands. */
const WARY_STEPS = plantedWalk(
  [
    { x: 9.47, pose: WARY },
    { x: 6.53, pose: WARY },
    { x: 9.47, pose: WARY },
    {
      x: -0.6,
      // Her legs are far apart: she is a little lower
      pose: {
        ...WARY,
        y: -0.5,
        turn: -0.65,
        bend: 0.04,
        head: [0.2, -0.1, -0.12],
      },
    },
    {
      x: 2.7,
      pose: { ...WARY, turn: -0.8, bend: 0.3, head: [0.1, -0.15, 0.1] },
    },
  ],
  { from: SETS_OFF - 2 * STEP, step: STEP },
).filter(({ at }) => at > SETS_OFF - 0.01);
/** Then she looks into it, without moving her feet. */
const PEERING: DrawnPose = {
  ...WARY_STEPS[WARY_STEPS.length - 1].pose,
  bend: 0.6,
  rightArm: [0.7, -0.35],
  leftArm: [0.7, 0.35],
  head: [0.15, 0, 0],
};
/** Nothing in there? Nearly a head in it. */
const PEERING_LEFT: DrawnPose = {
  ...PEERING,
  bend: 0.68,
  lean: 0.04,
  head: [0.1, 0.35, 0.15],
};
const PEERING_RIGHT: DrawnPose = {
  ...PEERING,
  bend: 0.64,
  lean: -0.03,
  head: [0.1, -0.4, -0.15],
};
const PEERING_CLOSER: DrawnPose = {
  ...PEERING,
  bend: 0.82,
  head: [0.2, -0.1, -0.1],
};
const STARTLED: DrawnPose = {
  x: 9,
  y: 7,
  bend: -0.3,
  turn: -0.35,
  rightArm: [-0.3, -1.9],
  leftArm: [-0.3, 1.9],
  rightLeg: [-0.5, -0.35],
  leftLeg: [0.3, 0.35],
  head: [0.1, -0.35, 0.12],
};
/** Both arms full of rails. Heights are above the heap, from here to the crash. */
const LOADED: DrawnPose = {
  x: 8,
  turn: -0.45,
  bend: 0.18,
  rightArm: [-1.35, 0.12],
  leftArm: [-1.35, -0.12],
  rightLeg: [-0.4, -0.2],
  leftLeg: [0.2, 0.2],
  head: [0.15, 0, 0],
};
/** She sees them coming down on her. */
const REACHING: DrawnPose = {
  ...LOADED,
  bend: -0.1,
  rightArm: [-1.85, 0.25],
  leftArm: [-1.85, -0.25],
  head: [-0.45, 0, 0],
};
/** « What am I supposed to do with these? » */
const PUZZLED: DrawnPose = {
  ...LOADED,
  turn: -0.2,
  bend: 0.05,
  head: [-0.15, 0.1, 0.3],
};
const STILL_PUZZLED: DrawnPose = {
  ...PUZZLED,
  turn: -0.3,
  head: [-0.1, -0.35, -0.25],
};
/** Over her shoulder. */
const TOSSING: DrawnPose = {
  ...LOADED,
  y: 2.5,
  bend: -0.3,
  rightArm: [-2.9, 0.1],
  leftArm: [-2.9, -0.1],
  head: [-0.4, 0, 0],
};
/** The heap grows under her: from one foot to the other. */
const HOPPING: DrawnPose = {
  x: 7,
  y: 4.5,
  turn: -0.25,
  rightArm: [-0.4, -2.3],
  leftArm: [-0.4, 1.3],
  rightLeg: [-1.1, -0.1],
  leftLeg: [0, 0.15],
  lean: 0.12,
  head: [0.1, -0.5, 0],
};
const HOPPING_BACK: DrawnPose = {
  ...HOPPING,
  x: 9,
  rightArm: [-0.4, -1.3],
  leftArm: [-0.4, 2.3],
  rightLeg: [0, -0.15],
  leftLeg: [-1.1, 0.1],
  lean: -0.12,
  head: [0.1, 0.5, 0],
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
const GLANCING_LEFT: DrawnPose = {
  ...SITTING,
  turn: -0.45,
  rightArm: [-0.7, -0.75],
  leftArm: [-0.7, 0.75],
  bend: 0.1,
  head: [0, -0.8, 0],
};
const GLANCING_RIGHT: DrawnPose = {
  ...GLANCING_LEFT,
  turn: 0.1,
  head: [0, 0.7, 0],
};
/** Her shoulders drop: it is over, is it not? */
const RELIEVED: DrawnPose = {
  ...SITTING,
  y: 1,
  rightArm: [-0.35, -0.6],
  leftArm: [-0.35, 0.6],
  bend: 0.02,
  head: [-0.12, 0, 0.1],
};
const HIT: DrawnPose = {
  ...SITTING,
  y: -0.6,
  bend: 0.32,
  rightArm: [-0.5, -1.4],
  leftArm: [-0.5, 1.4],
  head: [0.35, 0.1, 0.1],
};
/** She does not say a word. */
const DEADPAN: DrawnPose = {
  ...RELIEVED,
  bend: 0.08,
  rightArm: [-0.4, -0.45],
  leftArm: [-0.4, 0.45],
  head: [0.02, 0, -0.06],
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

/** What is under her feet, once the rails have piled up there. */
const floorAt = (time: number) =>
  (HEAP_TOP - 1) * progress(time, FOUNTAIN + 0.6, CRASH - 0.15, 'linear');
/** A pose drawn above the ground, on the heap as it is at that moment. */
const onTheHeap = (frame: Keyframe): Keyframe => ({
  ...frame,
  pose: { ...frame.pose, y: (frame.pose.y ?? 0) + floorAt(frame.at) },
});

const IN_THE_FOUNTAIN: readonly Keyframe[] = [
  { at: FOUNTAIN + 0.1, pose: STARTLED, ease: 'snap' },
  {
    at: FOUNTAIN + 0.26,
    pose: { ...CROUCHED, x: 8, turn: -0.35 },
    ease: 'drop',
  },
  { at: FOUNTAIN + 0.42, pose: REACHING },
  { at: CAUGHT, pose: { ...LOADED, bend: 0 } },
  { at: CAUGHT + 0.08, pose: { ...LOADED, bend: 0.38 }, ease: 'snap' },
  { at: CAUGHT + 0.16, pose: LOADED },
  { at: CAUGHT + 0.25, pose: { ...LOADED, bend: 0.45 }, ease: 'snap' },
  { at: CAUGHT + 0.4, pose: PUZZLED },
  { at: TOSSED - 0.2, pose: STILL_PUZZLED },
  { at: TOSSED - 0.1, pose: { ...LOADED, bend: 0.5 } },
  { at: TOSSED, pose: TOSSING, ease: 'snap' },
  { at: TOSSED + 0.17, pose: HOPPING },
  { at: TOSSED + 0.29, pose: { ...HOPPING, y: 0 }, ease: 'drop' },
  { at: TOSSED + 0.41, pose: HOPPING_BACK },
  { at: TOSSED + 0.53, pose: { ...HOPPING_BACK, y: 0 }, ease: 'drop' },
  { at: TOSSED + 0.65, pose: HOPPING },
  {
    at: CRASH - 0.18,
    pose: { ...CROUCHED, x: 8, turn: -0.4 },
    ease: 'drop',
  },
];
const IN_THE_GAME: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.14, pose: { ...HOLDING, y: 3, bend: -0.1 }, ease: 'snap' },
  { at: 0.26, pose: { ...HOLDING, bend: 0.05 }, ease: 'drop' },
  { at: 0.42, pose: { ...HOLDING, y: 1.5, bend: -0.24 } },
  { at: PUT, pose: PUTTING, ease: 'drop' },
  { at: PUT + 0.1, pose: { ...PUTTING, bend: 0.62 } },
  { at: PUT + 0.26, pose: STEPPING_BACK },
  ...alternate([DUSTING, DUSTING_BACK], { from: DUSTS, step: 0.09, count: 4 }),
  { at: SATISFIED_AT, pose: SATISFIED, ease: 'snap' },
  // The eye goes to the minecart first: only then does she move
  { at: SHAKES + 0.15, pose: SATISFIED },
  { at: FIRST_POP, pose: SO_SATISFIED },
  { at: FIRST_POP + 0.09, pose: JOLTED, ease: 'snap' },
  { at: FIRST_POP + 0.32, pose: RAIL_ABOVE },
  { at: FIRST_LANDS + 0.03, pose: LOOKING_RIGHT },
  { at: FIRST_LANDS + 0.12, pose: { ...LOOKING_RIGHT, bend: 0.2 } },
  { at: SEARCHES - 0.08, pose: SEARCHING },
  { at: SEARCHES + 0.23, pose: SEARCHING_FURTHER },
  { at: SEARCHES_ELSEWHERE, pose: SEARCHING_ELSEWHERE },
  { at: SEARCHED, pose: SEARCHING_ELSEWHERE_STILL },
  { at: SUSPECTS, pose: SUSPICIOUS },
  { at: STARES, pose: MORE_SUSPICIOUS },
  { at: SECOND_POP, pose: { ...MORE_SUSPICIOUS, bend: 0.24, lean: -0.1 } },
  {
    at: SECOND_POP + 0.1,
    pose: { ...JOLTED, rightArm: [-0.4, -1.2], leftArm: [-0.4, 1.2] },
    ease: 'snap',
  },
  { at: SECOND_POP + 0.28, pose: RAIL_ON_THE_LEFT },
  { at: SECOND_LANDS + 0.03, pose: LOOKING_LEFT },
  { at: SECOND_LANDS + 0.14, pose: { ...LOOKING_LEFT, bend: 0.14 } },
  { at: SETS_OFF - 0.14, pose: { ...WARY_STEPS[0].pose, bend: 0.12 } },
  ...WARY_STEPS,
  { at: PEERS, pose: PEERING },
  { at: PEERS + 0.28, pose: PEERING_LEFT },
  { at: PEERS + 0.38, pose: PEERING_LEFT },
  { at: PEERS + 0.66, pose: PEERING_RIGHT },
  { at: PEERS + 0.76, pose: PEERING_RIGHT },
  { at: LOOKS_CLOSER, pose: PEERING_CLOSER },
  ...IN_THE_FOUNTAIN.map(onTheHeap),
  { at: CRASH, pose: STUCK },
];
const AFTER_THE_CRASH: readonly Keyframe[] = [
  { at: CRASH, pose: STUCK },
  { at: CRASH + 0.07, pose: { ...SITTING, x: 3, y: 12 } },
  { at: SEATED, pose: SQUASHED, ease: 'drop' },
  { at: SEATED + 0.14, pose: { ...SITTING, y: 3 }, ease: 'snap' },
  { at: SEATED + 0.3, pose: SITTING },
  { at: SEATED + 0.44, pose: GLANCING_LEFT },
  { at: SEATED + 0.68, pose: { ...GLANCING_LEFT, bend: 0.14 } },
  { at: SEATED + 0.84, pose: GLANCING_RIGHT },
  { at: SEATED + 1.08, pose: { ...GLANCING_RIGHT, bend: 0.14 } },
  { at: RELIEVED_AT, pose: RELIEVED },
  { at: LAST_RAIL, pose: { ...RELIEVED, bend: 0.08, head: [0, 0, 0.18] } },
  { at: LAST_RAIL + 0.07, pose: HIT, ease: 'snap' },
  { at: LAST_RAIL + 0.13, pose: HIT },
  { at: LAST_RAIL + 0.28, pose: DEADPAN },
  ...alternate([LAUGHING_BACK, LAUGHING_FORWARD], {
    from: LAUGHS,
    step: LAUGH,
    count: LAUGH_COUNT,
  }),
  { at: TRIUMPHS, pose: TRIUMPH, ease: 'snap' },
];
const FRAMES: readonly Keyframe[] = [
  ...IN_THE_GAME,
  ...AFTER_THE_CRASH.map((frame) => ({ ...frame, at: frame.at + STILL })),
  { at: LEAVING, pose: TRIUMPH },
  { at: LEAVING + 0.18, pose: { ...CROUCHED, bend: 0.3 }, ease: 'drop' },
  { at: SECONDS, pose: {} },
];

/**
 * What moves is drawn at its own speed. What is held is only held once everything has landed: a rail that stops in
 * the air would give the crash away.
 */
const TIMING: StoryTiming = {
  beats: [
    { name: 'one-minecart', until: 0.42, lasts: 0.55 },
    { name: 'puts-it-down', until: PUT },
    { name: 'dusts-her-hands', until: DUSTS + 0.27 },
    { name: 'job-well-done', until: SATISFIED_AT, hold: 0.15 },
    // She does not see that it shakes
    { name: 'it-shakes', until: FIRST_POP },
    { name: 'a-rail', until: FIRST_LANDS + 0.03 },
    { name: 'what-was-that', until: FIRST_LANDS + 0.12, hold: 0.25 },
    { name: 'from-the-sky', until: SEARCHED },
    { name: 'was-it-you', until: STARES, hold: 0.25 },
    { name: 'another-one', until: SECOND_LANDS + 0.03 },
    { name: 'again', until: SECOND_LANDS + 0.14 },
    { name: 'turns-to-it', until: SETS_OFF },
    { name: 'goes-to-see', until: SETS_OFF + STEP, hold: 0.14 },
    { name: 'one-more-step', until: SETS_OFF + 2 * STEP },
    { name: 'looks-inside', until: PEERS + 0.76 },
    { name: 'looks-closer', until: LOOKS_CLOSER, hold: 0.3 },
    { name: 'fountain', until: CAUGHT },
    { name: 'arms-full', until: TOSSED - 0.1 },
    { name: 'throws-them', until: TOSSED + 0.17 },
    { name: 'hops', until: CRASH - 0.18 },
    { name: 'leaps', until: CRASH },
    { name: 'crash', until: ANSWERS_AGAIN },
    { name: 'falls', until: SEATED + STILL },
    { name: 'is-it-over', until: RELIEVED_AT + STILL, hold: 0.3 },
    { name: 'last-rail', until: LAST_RAIL + STILL },
    { name: 'deadpan', until: LAST_RAIL + 0.28 + STILL, hold: 0.4 },
    { name: 'laughs', until: TRIUMPHS - LAUGH + STILL },
    { name: 'triumph', until: TRIUMPHS + STILL, hold: 0.35 },
  ],
};

// --- The minecart, and everything that comes out of it

const between = (from: Point, to: Point, part: number): Point => [
  mix(from[0], to[0], part),
  mix(from[1], to[1], part),
  mix(from[2], to[2], part),
];

/** Above her feet. */
const IN_HANDS = 37;
const ON_ITS_RAIL: Point = [-13, 1.2, 5];
const ON_THE_HEAP: Point = [-9, HEAP_TOP, 2];
const UNDER_HER: Point = [0, HEAP_TOP, 0];

function cartAt(time: number): Point {
  if (time < PUT) {
    const { x, y } = poseAt(IN_THE_GAME, Math.min(time, 0.42));
    const put = progress(time, 0.42, PUT, 'drop');
    return between([x, y + IN_HANDS, 0], ON_ITS_RAIL, put);
  }
  if (time < CRASH) {
    const risen = progress(time, FOUNTAIN, CRASH - 0.1);
    return between(ON_ITS_RAIL, ON_THE_HEAP, risen);
  }
  return between(ON_THE_HEAP, UNDER_HER, progress(time, CRASH, SEATED - 0.05));
}

/** Before each rail, then without end. It goes quiet when she bends over it. */
const isShaking = (time: number) =>
  (time > SHAKES && time < FIRST_POP + 0.2) ||
  (time > SECOND_POP - 0.1 && time < SECOND_POP + 0.2) ||
  (time > FOUNTAIN && time < CRASH);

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
  const shaking = isShaking(time) ? Math.sin(time * 75) : 0;
  const landing = pulse(time, SEATED + 0.03, 0.08);
  return {
    x,
    y: y + Math.abs(shaking) * 1.2 - landing * 1.5,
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
  const grown = progress(time, FOUNTAIN + 0.6, CRASH - 0.05);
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
    lasts: FIRST_LANDS - FIRST_POP,
    height: 44,
    to: lying([24, 0.4, 7], 0.3, 0.35, 0.05),
  },
  {
    leaves: SECOND_POP,
    lasts: SECOND_LANDS - SECOND_POP,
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
    // Several at once, in her face
    leaves: FOUNTAIN + 1.85 * (rank / 11) ** 1.4,
    lasts: 0.46,
    height: 22 + (rank % 3) * 5,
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
    const leaves = FOUNTAIN + 0.06 + rank * 0.16;
    const arrives = CAUGHT + rank * 0.17;
    const gone = TOSSED + 0.42;
    if (time < leaves || time > gone) {
      return null;
    }
    const height = 16 + rank * 2.2;
    if (time < LEAVE_HER_HANDS) {
      const part = progress(time, leaves, arrives, 'linear');
      const [x, y, z] = between(mouthAt(leaves), inHerArms(time, height), part);
      return {
        x,
        y: y + arc(time, leaves, arrives) * 22,
        z,
        turn: -0.45,
        roll: (1 - part) * 6,
        size: sizeBetween(time, leaves, gone),
      };
    }
    const part = progress(time, LEAVE_HER_HANDS, gone, 'linear');
    const from = inHerArms(LEAVE_HER_HANDS, height);
    const [x, y, z] = between(from, [26 + rank * 8, 10, -20], part);
    return {
      x,
      // Pushed up by her hands, then on their own
      y:
        y +
        progress(time, LEAVE_HER_HANDS, LEAVE_HER_HANDS + 0.06, 'snap') * 9 +
        arc(time, LEAVE_HER_HANDS, gone) * 17,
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
    leaves: CRASH - 0.62,
    at: [-23, 17, 5],
    turn: 0.3,
    roll: 1,
    spin: 0.6,
  },
  {
    model: POWERED_RAIL,
    leaves: CRASH - 0.5,
    at: [-20, 32, 4],
    turn: -0.3,
    roll: 1.2,
    spin: -0.5,
  },
  {
    model: RAIL,
    leaves: CRASH - 0.37,
    at: [-13, 41, -4],
    turn: 0.2,
    roll: 1.1,
    spin: 0.25,
  },
  {
    model: RAIL,
    leaves: CRASH - 0.56,
    at: [29, 14, 6],
    turn: -0.3,
    roll: 1,
    spin: -0.4,
  },
  {
    model: POWERED_RAIL,
    leaves: CRASH - 0.44,
    at: [29, 44, -4],
    turn: 0.4,
    roll: 1.2,
    spin: 0.7,
  },
  {
    model: RAIL,
    leaves: CRASH - 0.26,
    at: [-5, 25, 8],
    turn: -0.2,
    roll: 0.9,
    spin: -0.8,
  },
  {
    model: SMALL_MINECART,
    leaves: CRASH - 0.68,
    at: [35, 29, 4],
    turn: -0.5,
    roll: 0.35,
    spin: 0.45,
  },
  {
    model: SMALL_MINECART,
    leaves: CRASH - 0.31,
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
    const laughs = time > LAUGHS && time < TRIUMPHS;
    const hop = laughs
      ? Math.abs(Math.sin(((time - LAUGHS) * Math.PI) / LAUGH)) * 1.6
      : arc(time, LAST_RAIL, LAST_RAIL + 0.16) * 3.5;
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
/** First, nothing moves: only then does one know why. */
const PANEL_FROM = CRASH + 0.22;
const DOTS_FROM = PANEL_FROM + 0.12;
const DOT_STEP = 0.2;
/** « ... » can be read from here on. */
export const LAST_DOT = DOTS_FROM + 2 * DOT_STEP;
const isStuck = (seconds: number, from: number) =>
  seconds >= from && seconds < ANSWERS_AGAIN;
const panel: PropTrack = {
  model: PANEL,
  placeAt: (seconds) =>
    isStuck(seconds, PANEL_FROM)
      ? { x: PANEL_AT[0], y: PANEL_AT[1], z: PANEL_AT[2] }
      : null,
};
const dots = [0, 1, 2].map((rank): PropTrack => ({
  model: DOT,
  placeAt: (seconds) =>
    isStuck(seconds, DOTS_FROM + rank * DOT_STEP)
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
    timing: TIMING,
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
        count: 30,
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
        at: LAUGHS + STILL + rank * 0.18,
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
