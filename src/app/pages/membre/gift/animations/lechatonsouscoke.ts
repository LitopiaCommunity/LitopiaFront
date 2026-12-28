import {
  type Keyframe,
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
  CHASE,
  chasePlace,
  chaseTurn,
  DIZZY,
  FIRST_MISS,
  LIT,
  ON_HEAD,
  SECOND_MISS,
  SECOND_PLACE,
  SPOTTED,
  spotAt,
  TEASES,
  TEMPTS,
  TIRED,
  TO_THE_RIGHT,
  TURNS,
} from './lechatonsouscoke-chase';
import {
  BEAM,
  CROWN,
  LAMP,
  LAMP_HEIGHT,
  LIGHT_SPOT,
  LIGHTHOUSE,
  SCRATCHES,
  SPARKLES,
  SPRAY,
} from './lechatonsouscoke-props';

const LANDED = 0.28;
const RAISED = 0.34;
const SLAP = 0.4;
const CROUCHED = 0.71;
const FIRST_STEP = 0.755;
const WIGGLES_FROM = 1;
const WIGGLED = 1.2;
const FIRST_LEAP = 1.26;
const PRESSED = 1.52;
const PEEKED = 1.68;
const BEHIND = 1.78;
const SECOND_LEAP = 1.88;
const SWAYED = 3.16;
const LEFT_SEEN = 3.22;
const RIGHT_SEEN = 3.29;
const UNDER_SEEN = 3.33;
const WOBBLED = 3.36;
const AT_A_LOSS = 3.38;
const LOOKS_UP = 3.46;
const FOUND = 3.62;
const DIGNIFIED = 3.76;
const PROUD_AGAIN = 4.08;
const LIGHTHOUSE_GOES = 4.32;
const SECONDS = 4.4;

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
/** Without a noise, he turns to it while he goes down. */
const CREEPING: DrawnPose = {
  ...ON_THE_WATCH,
  turn: -0.4,
  x: 4.2,
  z: -4,
  y: 0.8,
  bend: 0.55,
  rightArm: [-0.9, -0.4],
  leftArm: [-0.5, 0.6],
  rightLeg: [-0.7, -0.2],
  leftLeg: [0, 0.15],
  head: [-0.3, -0.6, 0],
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
const CHASING: DrawnPose = { bend: 0.6, head: [-0.25, 0.35, 0] };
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

const CHASE_STEPS = 12;

/** After the light, that is always a little ahead. His claws slip: he takes more steps than he goes forward. */
function chase(_: unknown, step: number): Keyframe {
  const at = mix(CHASE, DIZZY, (step + 1) / CHASE_STEPS);
  const side = step % 2 === 0 ? 1 : -1;
  const turn = chaseTurn(at);
  return {
    at,
    ease: 'linear',
    pose: {
      ...CHASING,
      ...chasePlace(at),
      turn,
      y: step % 2 === 0 ? 1.4 : 0,
      // Into the curve
      lean: -0.14 * Math.cos(turn),
      rightArm: [-1.6 - 0.4 * side, 0.05],
      leftArm: [-1.6 + 0.4 * side, -0.05],
      rightLeg: [0.55 * side, 0],
      leftLeg: [-0.55 * side, 0],
    },
  };
}

const TIMING: StoryTiming = {
  beats: [
    { name: 'ta-da', until: LANDED, hold: 0.3 },
    { name: 'is-off', until: RAISED, lasts: 0.22, hold: 0.16 },
    { name: 'slaps-it', until: SLAP, lasts: 0.11 },
    { name: 'lights-up', until: SPOTTED - 0.07, lasts: 0.45 },
    { name: 'spots-it', until: SPOTTED, lasts: 0.14, hold: 0.42 },
    { name: 'crouches', until: CROUCHED, lasts: 0.42 },
    { name: 'one-step', until: FIRST_STEP, lasts: 0.34, hold: 0.22 },
    { name: 'two-steps', until: TEASES, lasts: 0.34, hold: 0.1 },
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
    { name: 'chase', until: TIRED, lasts: 0.85 },
    { name: 'tires', until: DIZZY, lasts: 0.55 },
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

/** How much of the way the beam covers: he is in the rest of it. */
const ON_THE_GROUND = 0.46;
const TO_HIS_HEAD = 0.78;

/** Straight at the patch of light. Too steep, it would run down the wall: the tower then hides it. */
function beamAt(
  seconds: number,
  { to }: (typeof BEAM)[number],
): PropPlace | null {
  const lamp = lampAt(seconds);
  const [x, y, z] = spotAt(seconds);
  const right = x - lamp.x;
  const near = z - lamp.z;
  const down = lamp.y - y;
  const reach = seconds < ON_HEAD ? ON_THE_GROUND : TO_HIS_HEAD;
  const isOnTheWall =
    lamp.x + (right * (lamp.y - CROWN)) / down > TOWER[0] - 6 &&
    seconds < ON_HEAD;
  if (isOnTheWall || to > Math.hypot(right, near, down) * reach) {
    return null;
  }
  return {
    ...lamp,
    turn: Math.atan2(right, near),
    roll: Math.atan2(down, Math.hypot(right, near)),
    size: sizeBetween(seconds, LIT, LIGHTHOUSE_GOES - 0.05),
  };
}

/**
 * On 27 June 2023, he shows the red and white lighthouse that he has built: « Quand vous êtes perdus en mer,
 * n’hésitez pas suivez le phare ! », fiche c293, place s7-phare-de-chaton. NoeXWolf answers
 * that its top could shine more: here, he lights it with a tap. His skin is a cat: chasing the light is our own
 * joke, so the caption only tells about the lighthouse.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: '«\u00a0Suivez le phare\u00a0!\u00a0», juin\u00a02023',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: [
      { at: 0, pose: {} },
      { at: 0.13, pose: { ...SHOWING, y: 5 }, ease: 'snap' },
      { at: LANDED, pose: SHOWING, ease: 'drop' },
      { at: RAISED, pose: RAISING },
      { at: SLAP, pose: LEANING, ease: 'drop' },
      { at: LIT, pose: LEANING },
      { at: 0.48, pose: ADMIRING, ease: 'snap' },
      { at: SPOTTED - 0.07, pose: ADMIRING },
      { at: SPOTTED, pose: SPOTTING, ease: 'snap' },
      { at: SPOTTED + 0.045, pose: CREEPING },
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
      {
        at: CHASE,
        pose: {
          ...CHASING,
          ...SECOND_PLACE,
          turn: TO_THE_RIGHT,
          rightArm: [-1.2, 0.05],
          leftArm: [-2, -0.05],
          rightLeg: [-0.55, 0],
          leftLeg: [0.55, 0],
        },
      },
      ...Array.from({ length: CHASE_STEPS }, chase),
      // Where has it gone?
      { at: ON_HEAD, pose: BRAKING, ease: 'snap' },
      { at: 3.03, pose: swaying(1) },
      { at: 3.08, pose: swaying(-1) },
      { at: 3.125, pose: swaying(0.5) },
      { at: SWAYED, pose: GIDDY },
      { at: LEFT_SEEN, pose: searching(-1) },
      { at: RIGHT_SEEN, pose: searching(1) },
      { at: UNDER_SEEN, pose: LOOKING_UNDER },
      { at: 3.345, pose: wobbling(1) },
      { at: WOBBLED, pose: wobbling(-1) },
      { at: AT_A_LOSS, pose: SHRUGGING },
      { at: LOOKS_UP, pose: GLANCING_UP },
      // His paw finds what his eyes were looking for
      { at: 3.5, pose: PATTING, ease: 'snap' },
      { at: 3.53, pose: PAW_UP },
      { at: 3.56, pose: PATTING, ease: 'drop' },
      { at: 3.59, pose: PAW_UP },
      { at: FOUND, pose: PATTING, ease: 'drop' },
      { at: 3.69, pose: { ...AS_IF_NOTHING, y: 3 }, ease: 'snap' },
      { at: DIGNIFIED, pose: AS_IF_NOTHING, ease: 'drop' },
      { at: PROUD_AGAIN, pose: PROUDER, ease: 'snap' },
      { at: SECONDS, pose: PROUDER },
    ],
    props: [
      { model: LIGHTHOUSE, placeAt: towerAt },
      { model: LAMP, placeAt: lampAt },
      ...BEAM.map((part) => ({
        model: part.model,
        placeAt: (seconds: number) => beamAt(seconds, part),
      })),
      {
        model: LIGHT_SPOT,
        placeAt: (seconds) => {
          if (seconds < LIT || seconds >= ON_HEAD) {
            return null;
          }
          const [x, y, z] = spotAt(seconds);
          return { x, y: y + 0.2, z, size: progress(seconds, LIT, LIT + 0.1) };
        },
      },
      {
        model: LIGHT_SPOT,
        on: 'head',
        placeAt: (seconds) =>
          seconds < ON_HEAD
            ? null
            : {
                x: 0,
                y: 0.7,
                z: 0,
                size:
                  1 - progress(seconds, LIGHTHOUSE_GOES - 0.2, LIGHTHOUSE_GOES),
              },
      },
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
      { at: FIRST_MISS, kind: 'gold', count: 10, from: [-17, 2, 0], width: 8 },
      { at: SECOND_MISS, kind: 'gold', count: 12, from: [11, 2, 1], width: 8 },
      {
        at: CHASE,
        until: DIZZY,
        kind: SCRATCHES,
        count: 12,
        from: [2, 1, -4],
        width: 16,
      },
      { at: 3.5, kind: 'glint', count: 5, from: [0, 36, 0], width: 14 },
    ],
    shocks: [FIRST_MISS, SECOND_MISS],
  },
};
