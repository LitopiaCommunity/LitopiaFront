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
import { CHEERING } from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import {
  BOLTS,
  BRAKES,
  CHASE,
  chasePlace,
  chaseTurn,
  CROUCHED,
  DIZZY,
  DROPPED,
  FACES_BACK,
  FIRST_MISS,
  LIT,
  ON_HEAD,
  PRESSED_FOR,
  REACHES_IT,
  SECOND_MISS,
  SECOND_PLACE,
  SKIDDED,
  SPOTTED,
  spotAt,
  SWATS,
  TEASES,
  TEMPTS,
  TIRED,
  TO_THE_RIGHT,
  TURNS,
} from './lechatonsouscoke-chase';
import { beam, type Light, topOfHead } from './lechatonsouscoke-beam';
import {
  LAMP,
  LAMP_HEIGHT,
  LIGHT_SPOT,
  LIGHTHOUSE,
  SCRATCHES,
  SPARKLES,
  SPOT_HALO,
  SPOT_RADIUS,
  SPRAY,
  WIDE_EYE,
} from './lechatonsouscoke-props';

const LANDED = 0.28;
const RAISED = 0.34;
const SLAP = 0.4;
const SWATTED = 2.78;
const FIRST_STEP = 3.355;
const WIGGLES_FROM = 3.6;
const WIGGLED = 3.8;
const FIRST_LEAP = 3.86;
const PRESSED = 4.12;
const PEEKED = 4.28;
const BEHIND = 4.38;
const SECOND_LEAP = 4.48;
const SWAYED = 6.76;
const LEFT_SEEN = 6.82;
const RIGHT_SEEN = 6.89;
const UNDER_SEEN = 6.93;
const WOBBLED = 6.96;
const AT_A_LOSS = 6.98;
const LOOKS_UP = 7.06;
const FOUND = 7.22;
const DIGNIFIED = 7.36;
const PROUD_AGAIN = 7.68;
const LIGHTHOUSE_GOES = 7.92;
const SECONDS = 8;

const TOWER: Point = [24, 0, -9];

/** From three quarters: his paws and his tail end can both be seen. */
const TO_THE_LEFT = -0.85;

const SHOWING: DrawnPose = {
  ...CHEERING,
  turn: 0.3,
  rightArm: [0, -2.2],
  leftArm: [-0.2, 1.9],
  head: [-0.3, 0.45, 0],
};
/** His paw goes up, his eyes too: the lamp is off. */
const RAISING: DrawnPose = {
  turn: 0.2,
  x: 2.5,
  z: -1,
  rightArm: [0.2, -0.9],
  leftArm: [-0.3, 2.6],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.15],
  head: [-0.42, 0.7, 0],
  lean: 0.1,
};
const LEANING: DrawnPose = {
  turn: 0.1,
  x: 4,
  z: -2,
  rightArm: [0.3, -0.7],
  leftArm: [-0.15, 1.6],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.1],
  head: [-0.15, 0.3, 0.1],
  lean: -0.08,
};
/** It works: he looks up at it, and forgets the rest. */
const ADMIRING: DrawnPose = {
  ...LEANING,
  leftArm: [-0.25, 1.25],
  head: [-0.45, 0.75, 0.05],
  bend: -0.1,
  lean: -0.02,
};
/** Only his head has moved: the builder is gone, there is a cat left. */
const SPOTTING: DrawnPose = { ...ADMIRING, head: [0.32, -1.05, 0] };

/** Nearly on all fours, his eyes on the light. */
const ON_THE_WATCH: DrawnPose = {
  turn: TO_THE_LEFT,
  x: 0.7,
  z: -2.7,
  bend: 1.2,
  rightArm: [-1.45, -0.15],
  leftArm: [-1.75, 0.15],
  rightLeg: [-0.75, -0.2],
  leftLeg: [-0.49, 0.2],
  head: [-0.95, 0, 0],
};
/**
 * Two slow steps to it, his head level. The foot on the ground stays where it is: the leg goes back by as much as
 * the hips go forward, 2.5 pixels.
 */
const STALKING: DrawnPose = {
  ...ON_THE_WATCH,
  x: 4.5,
  z: -6,
  bend: 1.12,
  leftLeg: [-0.35, 0.2],
  head: [-0.87, 0, 0],
};
const ONE_STEP: DrawnPose = {
  ...ON_THE_WATCH,
  x: 2.6,
  z: -4.35,
  bend: 1.26,
  rightArm: [-1.85, -0.15],
  leftArm: [-1.4, 0.15],
  rightLeg: [-0.49, -0.2],
  leftLeg: [-0.75, 0.2],
  head: [-1.01, 0, 0],
};
/** On all fours at once: his paws are about to go without him. */
const DROPPING: DrawnPose = {
  ...ON_THE_WATCH,
  x: 5,
  z: -4,
  rightLeg: [-0.5, -0.15],
  leftLeg: [-0.5, 0.15],
};
/** All four paws in front, to stop: he slides on, thrown back. */
const SKIDDING: DrawnPose = {
  turn: TO_THE_LEFT - 0.1,
  x: -4.5,
  z: -4,
  bend: 0.55,
  lean: -0.3,
  rightArm: [-1.75, -0.3],
  leftArm: [-1.75, 0.3],
  rightLeg: [-1.05, -0.25],
  leftLeg: [-0.75, 0.25],
  head: [-0.1, 0.2, 0],
};
/** His hindquarters overtake him. The light went between his paws: his head has already turned to it. */
const SKIDDED_AWAY: DrawnPose = {
  ...SKIDDING,
  turn: -0.45,
  x: -12,
  bend: 0.8,
  lean: 0.08,
  head: [-0.1, 1.2, 0.1],
};
/** Not quite sideways: the visitor sees his face. */
const TO_THE_TOWER = TO_THE_RIGHT - 0.15;
const FACING_BACK: DrawnPose = {
  turn: TO_THE_TOWER,
  x: -11.5,
  z: -4.5,
  bend: 1.3,
  rightArm: [-1.5, -0.15],
  leftArm: [-1.5, 0.15],
  rightLeg: [-0.95, -0.2],
  leftLeg: [-0.95, 0.2],
  head: [-1, 0, 0],
};
/** On his back legs, over the light. */
const SWATTING: DrawnPose = {
  turn: TO_THE_TOWER,
  x: -3.5,
  z: -5,
  bend: 0.75,
  rightLeg: [-0.5, -0.2],
  leftLeg: [-0.1, 0.2],
  rightArm: [-2.7, -0.1],
  leftArm: [-2.4, 0.1],
  head: [-0.2, 0, 0],
};
/** He turns to each place that the light has jumped to. */
const SWAT_PLACES = [
  { x: -5, z: -6, turn: 0.9 },
  { x: 0, z: -5, turn: -0.8 },
  { x: 0, z: -6, turn: 1 },
] as const;
/** One paw falls while the other one goes up. His back legs stay behind: they would hide it. */
const swat = (rank: number): DrawnPose => {
  const isRight = rank % 2 === 0;
  return {
    ...SWATTING,
    ...SWAT_PLACES[rank],
    bend: 1.45,
    lean: isRight ? 0.1 : -0.1,
    rightArm: isRight ? [-2.05, 0] : [-3.5, -0.3],
    leftArm: isRight ? [-3.5, 0.3] : [-2.05, 0],
    rightLeg: [-0.25, -0.2],
    leftLeg: [0.1, 0.2],
    head: [-1.05, 0, isRight ? 0.12 : -0.12],
  };
};
/** It goes round behind him: his eyes first, as low as he can. */
const LOSING_IT: DrawnPose = {
  ...SWATTING,
  x: 1.5,
  bend: 0.5,
  rightArm: [-1.2, -0.5],
  leftArm: [-1.2, 0.5],
  head: [-0.2, 1.2, 0.1],
};
const CREEPING: DrawnPose = {
  ...ON_THE_WATCH,
  turn: 0,
  x: 2.8,
  z: -5.5,
  y: 1.5,
  bend: 0.8,
  rightArm: [-1.3, -0.4],
  leftArm: [-1, 0.5],
  rightLeg: [-0.7, -0.2],
  leftLeg: [-0.2, 0.2],
  head: [-0.5, -1, 0],
};
/** The light comes to tease him, then jumps away: he freezes, only his eyes follow. */
const TEASED: DrawnPose = {
  ...ON_THE_WATCH,
  bend: 1.27,
  head: [-0.5, 0.35, 0.2],
};
const TEMPTED: DrawnPose = {
  ...ON_THE_WATCH,
  bend: 1.1,
  head: [-1.1, -0.25, -0.1],
};

/** From side to side, more and more: any cat about to leap. */
const WIGGLES: DrawnPose[] = [0.1, -0.13, 0.17, -0.2].map((sway) => ({
  ...TEMPTED,
  bend: 1.25,
  lean: sway,
  turn: TO_THE_LEFT + sway * 1.3,
  // His head does not follow: it stays on its prey
  head: [-1, -sway * 1.3, -sway],
}));
/** All his weight on his back legs, his chest on the ground. */
const GATHERED: DrawnPose = {
  ...ON_THE_WATCH,
  x: 3.4,
  z: -4.8,
  bend: 1.42,
  rightArm: [-2, -0.15],
  leftArm: [-2, 0.15],
  rightLeg: [-1, -0.2],
  leftLeg: [-0.8, 0.2],
  head: [-1.15, 0, 0],
};

const LEAPING: DrawnPose = {
  bend: 0.75,
  rightArm: [-2.35, -0.12],
  leftArm: [-2.35, 0.12],
  rightLeg: [0.85, -0.15],
  leftLeg: [0.6, 0.15],
  head: [-0.5, 0, 0],
};
const LANDING: DrawnPose = {
  bend: 1.35,
  rightArm: [-1.75, 0.12],
  leftArm: [-1.75, -0.12],
  rightLeg: [-0.95, -0.25],
  leftLeg: [-0.8, 0.25],
  head: [-0.55, 0, 0],
};
const FIRST_LANDING: DrawnPose = {
  ...LANDING,
  turn: TO_THE_LEFT,
  x: -9,
  z: -4.5,
};
/** Nothing under his paws. */
const EMPTY_PAWS: DrawnPose = {
  ...FIRST_LANDING,
  bend: 0.4,
  rightArm: [-1.25, 0.1],
  leftArm: [-1.25, -0.1],
  rightLeg: [-0.4, -0.2],
  leftLeg: [-0.2, 0.2],
  head: [0.45, 0, 0.12],
};
/** He has it: he presses on it with both paws, and his whole weight. */
const PRESSING: DrawnPose = {
  ...FIRST_LANDING,
  bend: 1.5,
  rightArm: [-1.6, 0.15],
  leftArm: [-1.6, -0.15],
  head: [-0.75, 0.15, 0.15],
};
/** It is behind him: only his head has turned. */
const GLANCING_BACK: DrawnPose = {
  ...EMPTY_PAWS,
  turn: -0.6,
  head: [0.1, 1.35, 0],
};
const SECOND_GATHERED: DrawnPose = {
  ...GATHERED,
  turn: 0.5,
  x: -10,
  z: -4.5,
  head: [-0.95, 0.35, 0],
};
const SECOND_LANDING: DrawnPose = {
  ...LANDING,
  turn: TO_THE_RIGHT,
  x: SECOND_PLACE.x,
  z: SECOND_PLACE.z,
};
const GIDDY: DrawnPose = turned(
  {
    rightArm: [0.1, -0.75],
    leftArm: [0.1, 0.75],
    rightLeg: [0, -0.2],
    leftLeg: [0, 0.2],
    bend: 0.15,
  },
  TURNS,
);
/** Where he stops, thrown back by his own speed. */
const BRAKING: DrawnPose = {
  ...GIDDY,
  bend: -0.15,
  rightArm: [-0.4, -1.3],
  leftArm: [-0.4, 1.3],
  head: [-0.1, 0.3, 0],
};
const swaying = (side: number): DrawnPose => ({
  ...GIDDY,
  lean: side * 0.14,
  head: [0.1, side * -0.3, side * 0.22],
});
/** He looks for it on the ground, on one side, then on the other. */
const searching = (side: number): DrawnPose => ({
  ...GIDDY,
  turn: (GIDDY.turn ?? 0) + side * 0.35,
  bend: 0.3,
  lean: side * -0.05,
  rightArm: [-0.25, side < 0 ? -0.9 : -0.35],
  leftArm: [-0.25, side > 0 ? 0.9 : 0.35],
  head: [0.12, side * 0.85, 0],
});
/** Under his own foot, then: his weight on the other leg, his nose down. */
const LOOKING_UNDER: DrawnPose = {
  ...GIDDY,
  turn: (GIDDY.turn ?? 0) - 0.75,
  bend: 0.4,
  lean: -0.06,
  rightArm: [0.5, -0.9],
  leftArm: [0.1, 1.2],
  rightLeg: [-1.35, -0.1],
  leftLeg: [0, 0.06],
  head: [0.3, -0.1, -0.15],
};
/** On one leg, he looks on each side of his foot, and nearly falls. */
const wobbling = (side: number): DrawnPose => ({
  ...LOOKING_UNDER,
  lean: -0.06 + side * 0.13,
  rightArm: [0.3, -1.1 - side * 0.45],
  leftArm: [0.1, 1.2 - side * 0.45],
  head: [0.3, -0.1 + side * 0.4, -0.15 - side * 0.1],
});
/** Nothing left to look at, but the visitor. */
const SHRUGGING: DrawnPose = {
  ...GIDDY,
  bend: 0,
  rightArm: [-0.35, -0.85],
  leftArm: [-0.35, 0.85],
  head: [0.02, 0, 0.16],
};
/** Only his eyes: he does not dare to move. */
const GLANCING_UP: DrawnPose = {
  ...SHRUGGING,
  rightArm: [-0.1, -0.35],
  leftArm: [-0.1, 0.35],
  head: [-0.5, 0, 0],
};
const PATTING: DrawnPose = {
  ...GIDDY,
  rightArm: [-0.2, -2.75],
  leftArm: [0.2, 0.35],
  bend: -0.05,
  head: [-0.4, 0.1, 0.12],
};
const PAW_UP: DrawnPose = { ...PATTING, rightArm: [-0.2, -2.25] };
/** Chin up, one paw on his hip, the other one towards his lighthouse, as if nothing had happened. */
const AS_IF_NOTHING: DrawnPose = turned(
  {
    turn: 0.12,
    rightArm: [0.35, -0.7],
    leftArm: [-0.2, 1.85],
    rightLeg: [0, -0.16],
    leftLeg: [0, 0.16],
    head: [-0.16, -0.2, 0],
    bend: -0.12,
  },
  TURNS,
);

const PROUDER: DrawnPose = {
  ...AS_IF_NOTHING,
  bend: -0.22,
  head: [-0.36, -0.4, 0],
};

const LEAP_IMAGES = 6;

/** Thrown like a ball: as fast as it gets on the first image, and never still in the air. */
function leap(
  { from, to, height }: { from: number; to: number; height: number },
  start: DrawnPose,
  stretched: DrawnPose,
  end: DrawnPose,
): Keyframe[] {
  const [first, middle, last] = [start, stretched, end].map(complete);
  return Array.from({ length: LEAP_IMAGES }, (_unused, rank) => {
    const part = (rank + 1) / LEAP_IMAGES;
    const limbs =
      part < 0.7
        ? mixPoses(first, middle, progress(part, 0, 0.3, 'linear'))
        : mixPoses(middle, last, progress(part, 0.6, 1, 'linear'));
    return {
      at: mix(from, to, part),
      ease: 'linear',
      pose: {
        ...limbs,
        x: mix(first.x, last.x, part),
        y: 4 * part * (1 - part) * height,
        z: mix(first.z, last.z, part),
        turn: mix(first.turn, last.turn, part),
      },
    };
  });
}

/** How long a stride is: any faster, a screen at 60 images per second would only show a blur. */
const STRIDE = 0.15;
/** Enough keyframes for the paws, that go back and forth between two of them. */
const RUN_IMAGE = 0.025;

/** Flat out on all fours: stretched in the air, then gathered under himself. Strength 0: he only trots. */
function galloping(seconds: number, strength = 1): DrawnPose {
  const phase = (seconds / STRIDE) * 2 * Math.PI;
  const stretch = (late: number) => 0.5 + 0.5 * Math.cos(phase - late);
  const reach = mix(0.6, 1, strength);
  const arm = (late: number) => -1.75 + (0.5 - stretch(late)) * 1.6 * reach;
  const leg = (late: number) => -0.05 - (0.5 - stretch(late)) * 1.9 * reach;
  const bend = mix(0.7, mix(1.28, 1, stretch(0)), strength);
  return {
    y: stretch(0) * 3.2 * reach,
    bend,
    rightArm: [arm(0), -0.08],
    leftArm: [arm(0.8), 0.08],
    rightLeg: [leg(0.3), -0.1],
    leftLeg: [leg(1.1), 0.1],
    // His eyes stay on the light, whatever his back does
    head: [0.2 - bend, 0, 0],
  };
}

/** From one pose to another, all along the way. */
function running(
  { from, to }: { from: number; to: number },
  poseAlong: (seconds: number, part: number) => DrawnPose,
): Keyframe[] {
  const images = Math.round((to - from) / RUN_IMAGE);
  return Array.from({ length: images }, (_unused, rank) => {
    const part = (rank + 1) / images;
    const at = mix(from, to, part);
    return { at, ease: 'linear', pose: poseAlong(at, part) };
  });
}

/** His paws run, he does not: his claws slip on the ground. */
const slipping = (seconds: number, part: number): DrawnPose => {
  const swing = Math.sin(((seconds - DROPPED) / 0.12) * 2 * Math.PI);
  return {
    ...DROPPING,
    // Backwards, as a spring
    x: mix(5, 7, part),
    y: 0.8 + 0.5 * Math.abs(swing),
    rightLeg: [-0.1 + swing * 0.95, -0.15],
    leftLeg: [-0.1 - swing * 0.95, 0.15],
    rightArm: [-1.5 - swing * 0.65, -0.15],
    leftArm: [-1.5 + swing * 0.65, 0.15],
  };
};

const straightTo =
  (start: DrawnPose, end: DrawnPose) =>
  (seconds: number, part: number): DrawnPose => ({
    ...galloping(seconds),
    x: mix(start.x ?? 0, end.x ?? 0, part),
    z: mix(start.z ?? 0, end.z ?? 0, part),
    turn: end.turn,
  });

/** After the light, that is always a little ahead: flat out, then less and less. */
const inCircles = (seconds: number): DrawnPose => {
  const turn = chaseTurn(seconds);
  const strength = 1 - progress(seconds, TIRED, DIZZY);
  return {
    ...galloping(seconds, strength),
    ...chasePlace(seconds),
    turn,
    // Into the curve
    lean: -0.2 * Math.cos(turn),
  };
};

const TIMING: StoryTiming = {
  beats: [
    { name: 'ta-da', until: LANDED, hold: 0.3 },
    { name: 'is-off', until: RAISED, lasts: 0.22, hold: 0.16 },
    { name: 'slaps-it', until: SLAP, lasts: 0.11 },
    { name: 'lights-up', until: SPOTTED - 0.07, lasts: 0.65 },
    { name: 'spots-it', until: SPOTTED, lasts: 0.14, hold: 0.36 },
    // From here to his crouch, the drawing is at its own speed
    { name: 'drops', until: DROPPED },
    { name: 'paws-slip', until: BOLTS },
    { name: 'bolts', until: BRAKES },
    { name: 'skids', until: SKIDDED, hold: 0.12 },
    { name: 'turns-round', until: FACES_BACK },
    { name: 'dashes-back', until: REACHES_IT },
    { name: 'swats', until: SWATTED, lasts: 0.84 },
    { name: 'crouches', until: CROUCHED, hold: 0.1 },
    { name: 'one-step', until: FIRST_STEP, lasts: 0.16, hold: 0.09 },
    { name: 'two-steps', until: TEASES, lasts: 0.16, hold: 0.09 },
    { name: 'comes-near', until: TEMPTS, lasts: 0.18, hold: 0.25 },
    { name: 'goes-away', until: WIGGLES_FROM, lasts: 0.18, hold: 0.12 },
    { name: 'wiggles', until: WIGGLED, lasts: 0.64 },
    { name: 'gathers', until: FIRST_LEAP, lasts: 0.12, hold: 0.1 },
    { name: 'first-leap', until: FIRST_MISS, lasts: 0.25 },
    { name: 'got-it', until: PRESSED, lasts: 0.12, hold: 0.3 },
    { name: 'nothing', until: PEEKED, lasts: 0.3, hold: 0.32 },
    { name: 'behind-him', until: BEHIND, lasts: 0.16, hold: 0.18 },
    { name: 'gathers-again', until: SECOND_LEAP, lasts: 0.2, hold: 0.09 },
    { name: 'second-leap', until: SECOND_MISS, lasts: 0.3, hold: 0.1 },
    { name: 'missed-again', until: CHASE, lasts: 0.16 },
    { name: 'chase', until: TIRED },
    { name: 'tires', until: DIZZY },
    { name: 'on-his-head', until: ON_HEAD, lasts: 0.18 },
    { name: 'dizzy', until: SWAYED, lasts: 0.95 },
    { name: 'not-there', until: LEFT_SEEN, lasts: 0.28, hold: 0.36 },
    { name: 'nor-there', until: RIGHT_SEEN, lasts: 0.36, hold: 0.25 },
    { name: 'under-his-foot', until: UNDER_SEEN, lasts: 0.3, hold: 0.25 },
    { name: 'wobbles', until: WOBBLED, lasts: 0.36 },
    { name: 'silence', until: AT_A_LOSS, lasts: 0.2, hold: 0.35 },
    { name: 'looks-up', until: LOOKS_UP, lasts: 0.22, hold: 0.18 },
    { name: 'pats-it', until: FOUND, lasts: 0.55, hold: 0.3 },
    { name: 'as-if-nothing', until: DIGNIFIED, lasts: 0.28 },
    { name: 'proud-again', until: PROUD_AGAIN, lasts: 0.16, hold: 0.35 },
    { name: 'leaves', until: SECONDS, lasts: 0.35 },
  ],
};

/** The slap shakes it, a little less each time. */
function towerTilt(seconds: number): number {
  const since = Math.max(0, seconds - SLAP);
  return -Math.sin(since * 30) * 0.07 * Math.exp(-since * 7);
}

function towerAt(seconds: number): PropPlace {
  return {
    x: TOWER[0],
    y: arc(seconds, 0.12, 0.3) * 2,
    z: TOWER[2],
    turn: -0.35,
    spin: towerTilt(seconds),
    size: sizeBetween(seconds, -0.02, LIGHTHOUSE_GOES),
  };
}

/** In the lighthouse, whatever it does. */
function lampAt(seconds: number): PropPlace {
  const { y, size = 1 } = towerAt(seconds);
  const tilt = towerTilt(seconds);
  return {
    x: TOWER[0] - Math.sin(tilt) * LAMP_HEIGHT * size,
    y: y + Math.cos(tilt) * LAMP_HEIGHT * size,
    z: TOWER[2],
    size,
    shade: progress(seconds, LIT - 0.03, LIT) * 0.999,
  };
}

/** On the ground, then on his head: from there, it does not leave him. */
function lightAt(seconds: number, onScreen: number): Light | null {
  if (seconds < LIT) {
    return null;
  }
  const { x, y, z } = lampAt(seconds);
  return {
    lamp: [x, y, z],
    patch:
      seconds < ON_HEAD
        ? spotAt(seconds, onScreen)
        : topOfHead(poseAt(FRAMES, seconds)),
    // The brim of his hat of light hides where the rays end
    radius: seconds < ON_HEAD ? SPOT_RADIUS : 3.5,
    strength:
      progress(seconds, LIT, LIT + 0.03) -
      progress(seconds, LIGHTHOUSE_GOES - 0.2, LIGHTHOUSE_GOES - 0.05),
  };
}

/** The strokes of the halo turn around the patch, even while the drawing is held. */
function spotOnTheGround(
  seconds: number,
  onScreen: number,
  turn = 0,
): PropPlace | null {
  if (seconds < LIT || seconds >= ON_HEAD) {
    return null;
  }
  const [x, y, z] = spotAt(seconds, onScreen);
  return {
    x,
    y: y + 0.2,
    z,
    turn,
    size: progress(seconds, LIT, LIT + 0.03),
  };
}

function spotOnHisHead(seconds: number): PropPlace | null {
  if (seconds < ON_HEAD) {
    return null;
  }
  const leaving = progress(seconds, LIGHTHOUSE_GOES - 0.2, LIGHTHOUSE_GOES);
  return { x: 0, y: 0.7, z: 0, size: 1 - leaving };
}

const HALO_SPEED = 1.2;

/** As soon as he has seen it, his pupils are wide open; they close when he has lost it. */
const eyeAt =
  (side: number) =>
  (seconds: number): PropPlace => ({
    x: side * 2,
    y: -5,
    z: 4.2,
    size:
      progress(seconds, SPOTTED - 0.02, SPOTTED + 0.02, 'snap') -
      progress(seconds, DIZZY, ON_HEAD),
  });

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.13, pose: { ...SHOWING, y: 5 }, ease: 'snap' },
  { at: LANDED, pose: SHOWING, ease: 'drop' },
  { at: RAISED, pose: RAISING },
  { at: SLAP, pose: LEANING, ease: 'drop' },
  { at: LIT, pose: LEANING },
  { at: 0.48, pose: ADMIRING, ease: 'snap' },
  { at: SPOTTED - 0.07, pose: ADMIRING },
  { at: SPOTTED, pose: SPOTTING, ease: 'snap' },
  { at: DROPPED, pose: DROPPING, ease: 'snap' },
  ...running({ from: DROPPED, to: BOLTS }, slipping),
  ...running(
    { from: BOLTS, to: BRAKES - 0.06 },
    straightTo({ x: 7, z: -4 }, { ...SKIDDING, x: -2.5 }),
  ),
  { at: BRAKES, pose: SKIDDING, ease: 'linear' },
  { at: SKIDDED, pose: SKIDDED_AWAY },
  ...leap(
    { from: SKIDDED, to: FACES_BACK, height: 5 },
    SKIDDED_AWAY,
    { ...FACING_BACK, bend: 0.6 },
    FACING_BACK,
  ),
  ...running(
    { from: FACES_BACK, to: REACHES_IT - 0.06 },
    straightTo(FACING_BACK, { ...SWATTING, x: -5 }),
  ),
  { at: REACHES_IT, pose: SWATTING, ease: 'linear' },
  ...SWATS.flatMap((at, rank): Keyframe[] => [
    { at, pose: swat(rank), ease: 'drop' },
    { at: at + PRESSED_FOR, pose: swat(rank) },
  ]),
  { at: SWATTED, pose: swat(SWATS.length - 1) },
  { at: 2.95, pose: LOSING_IT },
  { at: 3.13, pose: CREEPING },
  { at: CROUCHED, pose: STALKING },
  { at: FIRST_STEP, pose: ONE_STEP },
  { at: TEASES, pose: ON_THE_WATCH },
  { at: TEASES + 0.05, pose: TEASED, ease: 'snap' },
  { at: TEMPTS, pose: TEASED },
  { at: TEMPTS + 0.05, pose: TEMPTED, ease: 'snap' },
  { at: WIGGLES_FROM, pose: TEMPTED },
  ...WIGGLES.map((pose, rank) => ({
    at: mix(WIGGLES_FROM, WIGGLED, (rank + 1) / WIGGLES.length),
    pose,
  })),
  { at: FIRST_LEAP, pose: GATHERED },
  ...leap(
    { from: FIRST_LEAP, to: FIRST_MISS, height: 10 },
    GATHERED,
    LEAPING,
    FIRST_LANDING,
  ),
  { at: PRESSED, pose: PRESSING, ease: 'snap' },
  { at: PEEKED, pose: EMPTY_PAWS },
  { at: BEHIND, pose: GLANCING_BACK, ease: 'snap' },
  { at: SECOND_LEAP, pose: SECOND_GATHERED },
  // Higher
  ...leap(
    { from: SECOND_LEAP, to: SECOND_MISS, height: 14 },
    SECOND_GATHERED,
    LEAPING,
    SECOND_LANDING,
  ),
  { at: CHASE, pose: inCircles(CHASE) },
  ...running({ from: CHASE, to: DIZZY }, inCircles),
  // Where has it gone?
  { at: ON_HEAD, pose: BRAKING, ease: 'snap' },
  { at: 6.63, pose: swaying(1) },
  { at: 6.68, pose: swaying(-1) },
  { at: 6.725, pose: swaying(0.5) },
  { at: SWAYED, pose: GIDDY },
  { at: LEFT_SEEN, pose: searching(-1) },
  { at: RIGHT_SEEN, pose: searching(1) },
  { at: UNDER_SEEN, pose: LOOKING_UNDER },
  { at: 6.945, pose: wobbling(1) },
  { at: WOBBLED, pose: wobbling(-1) },
  { at: AT_A_LOSS, pose: SHRUGGING },
  { at: LOOKS_UP, pose: GLANCING_UP },
  // His paw finds what his eyes were looking for
  { at: 7.1, pose: PATTING, ease: 'snap' },
  { at: 7.13, pose: PAW_UP },
  { at: 7.16, pose: PATTING, ease: 'drop' },
  { at: 7.19, pose: PAW_UP },
  { at: FOUND, pose: PATTING, ease: 'drop' },
  { at: 7.29, pose: { ...AS_IF_NOTHING, y: 3 }, ease: 'snap' },
  { at: DIGNIFIED, pose: AS_IF_NOTHING, ease: 'drop' },
  { at: PROUD_AGAIN, pose: PROUDER, ease: 'snap' },
  { at: SECONDS, pose: PROUDER },
];

/**
 * On 27 June 2023, he shows the red and white lighthouse that he has built: « Quand vous êtes perdus en mer,
 * n’hésitez pas suivez le phare ! », fiche c293, place s7-phare-de-chaton. NoeXWolf answers
 * that its top could shine more: here, he lights it with a tap. His skin is a cat: chasing the light, on all
 * fours and out of his mind, is our own joke, so the caption only tells about the lighthouse.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: '«\u00a0Suivez le phare\u00a0!\u00a0», juin\u00a02023',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: FRAMES,
    props: [
      { model: LIGHTHOUSE, placeAt: towerAt },
      { model: LAMP, placeAt: lampAt },
      ...beam(lightAt),
      {
        model: LIGHT_SPOT,
        placeAt: (seconds, onScreen = seconds) =>
          spotOnTheGround(seconds, onScreen),
      },
      {
        model: SPOT_HALO,
        placeAt: (seconds, onScreen = seconds) =>
          spotOnTheGround(seconds, onScreen, onScreen * HALO_SPEED),
      },
      {
        model: LIGHT_SPOT,
        on: 'head',
        placeAt: spotOnHisHead,
      },
      ...[-1, 1].map((side): PropTrack => ({
        model: WIDE_EYE,
        on: 'head',
        placeAt: eyeAt(side),
      })),
    ],
    bursts: [
      { at: 0.03, kind: SPRAY, count: 22, from: [24, 2, 0], width: 18 },
      {
        at: LIT,
        kind: SPARKLES,
        count: 14,
        from: [24, LAMP_HEIGHT, -4],
        width: 8,
      },
      {
        at: DROPPED,
        until: BOLTS,
        kind: SCRATCHES,
        count: 9,
        from: [11, 1, -4],
        width: 7,
      },
      {
        at: BRAKES,
        until: SKIDDED,
        kind: 'dust',
        count: 9,
        from: [-9, 1, 0],
        width: 9,
      },
      { at: FIRST_MISS, kind: 'gold', count: 10, from: [-17, 2, 0], width: 8 },
      { at: SECOND_MISS, kind: 'gold', count: 12, from: [11, 2, 1], width: 8 },
      {
        at: CHASE,
        until: DIZZY,
        kind: SCRATCHES,
        count: 18,
        from: [0, 1, -4],
        width: 20,
      },
      { at: 7.1, kind: 'glint', count: 5, from: [0, 36, 0], width: 14 },
    ],
    shocks: [FIRST_MISS, SECOND_MISS],
  },
};
