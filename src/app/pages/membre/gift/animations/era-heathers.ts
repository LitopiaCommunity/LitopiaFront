import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { ParticleKind } from '../../../../characters/animation/particles';
import {
  complete,
  type DrawnPose,
  mix,
  mixPoses,
} from '../../../../characters/animation/pose';
import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  BLACK_CAT,
  bottle,
  BREW,
  CAT_TAIL,
  CAULDRON,
  DIAMOND,
  GREEN,
  MOUTH,
  RED,
  SURFACE,
  SYRUP,
  SYRUP_WAND,
  VIOLET,
} from './era-heathers-props';

const BUBBLES: ParticleKind = {
  shapes: [
    [
      '..3333..',
      '.3....3.',
      '3.44...3',
      '3.4....3',
      '3......3',
      '3.....23',
      '.3...23.',
      '..3333..',
    ],
  ],
  colors: [GREEN, VIOLET],
  size: [3, 5.5],
  life: [0.5, 0.95],
  speed: [16, 30],
  spread: 0.35,
  gravity: -8,
  wander: 2,
};
const SYRUP_DROPS: ParticleKind = {
  shapes: ['drop'],
  colors: [SYRUP, 0xffc65c, 0xe5322f],
  size: [4, 6.5],
  life: [0.45, 0.8],
  speed: [40, 72],
  spread: 1,
  gravity: 170,
};
const SPELL: ParticleKind = {
  shapes: ['spark', 'swirl', 'rune'],
  colors: [VIOLET, 0xffa8f2, 0xffd34d],
  size: [5, 8],
  life: [0.4, 0.8],
  speed: [30, 50],
  spread: 0.7,
  gravity: 20,
  wander: 1,
};
const PUFF: ParticleKind = {
  shapes: ['smoke'],
  colors: [0xd9b8ff, 0xb98cff, 0xf3e6ff],
  size: [7, 11],
  life: [0.4, 0.7],
  speed: [14, 34],
  spread: 1.3,
  gravity: -6,
};

const RAISED = 0.12;
/** All of her in one pose: her wand, her cauldron. */
const ADMIRED = 0.34;
const HOPPED = 0.41;
const STIRRING = 0.48;
const STUCK = 0.93;
/** A first pull, for nothing: she asks the visitor, takes a breath, then pulls for good. */
const TUGGED = 1.06;
const SLUMPED = 1.14;
const PUZZLED = 1.24;
const BRACED = 1.36;
const HEAVED = 1.46;
const SLIPPED = 1.58;
const HEAVED_AGAIN = 1.68;
const FREE = 1.8;
/** The syrup lets go at once: she is thrown back before she turns. */
const FLUNG = 1.85;
const TURNED = 2.14;
const WOUND_UP = 2.24;
const SPELL_CAST = 2.32;
const POTION_STEP = 0.14;
const POTION_FLIGHT = 0.42;
const FIRST_POTION = SPELL_CAST + 0.05;
const WATCHED = 2.62;
/** The last potion comes: she follows it with her eyes. */
const LAST_POTION = 2.95;
const ASKING = 3.08;
const LOOKED_OUT = 3.17;
const OTHER_SIDE = 3.215;
const NOBODY = 3.27;
const NOBODY_EITHER = 3.38;
/** Something moves in the cauldron, then nothing does. */
const PRICKED_UP = 3.45;
const RUMBLED = 3.6;
const NOTICED = 3.68;
const CAT_OUT = 3.7;
const CAT_DOWN = 4.03;
const STARED = 4.15;
const STEPPED = 4.26;
const LANDED = 4.33;
const HELD_OUT = 4.38;
/** « Give it here », twice. */
const BECKONS = [4.4, 4.45];
const TOSSED = 4.5;
const CAUGHT = 4.74;
const PAID = 4.9;
const SETTLED = 5.06;
const PROUD = 5.24;
const LEAVING = 5.48;
const SECONDS = 5.55;

const TIMING: StoryTiming = {
  beats: [
    { name: 'raises-her-wand', until: ADMIRED, lasts: 0.36, hold: 0.35 },
    { name: 'plunges', until: STIRRING, lasts: 0.24 },
    { name: 'stirs', until: STUCK, lasts: 1.8 },
    { name: 'tugs', until: TUGGED, lasts: 0.14 },
    { name: 'stuck', until: SLUMPED, lasts: 0.14, hold: 0.12 },
    { name: 'asks-you', until: PUZZLED, lasts: 0.16, hold: 0.45 },
    { name: 'braces', until: BRACED, lasts: 0.22, hold: 0.1 },
    { name: 'heaves', until: HEAVED, lasts: 0.12 },
    { name: 'strains', until: FREE, lasts: 0.75 },
    { name: 'pops-free', until: TURNED, lasts: 0.42 },
    { name: 'winds-up', until: WOUND_UP, lasts: 0.16, hold: 0.12 },
    { name: 'casts', until: SPELL_CAST, lasts: 0.12 },
    { name: 'potions', until: ASKING, lasts: 1.3, hold: 0.25 },
    { name: 'looks-out', until: LOOKED_OUT, lasts: 0.22, hold: 0.28 },
    { name: 'searches', until: NOBODY, lasts: 0.55, hold: 0.25 },
    { name: 'sighs', until: NOBODY_EITHER, lasts: 0.5, hold: 0.25 },
    { name: 'rumbles', until: RUMBLED, lasts: 0.5 },
    { name: 'silence', until: NOTICED, lasts: 0.14, hold: 0.36 },
    { name: 'cat-out', until: CAT_DOWN, lasts: 0.42 },
    { name: 'stares', until: STARED, lasts: 0.2, hold: 0.4 },
    { name: 'holds-out', until: HELD_OUT, lasts: 0.34, hold: 0.3 },
    { name: 'gives-in', until: TOSSED, lasts: 0.55 },
    { name: 'tosses', until: CAUGHT, lasts: 0.34 },
    { name: 'paid', until: SETTLED, lasts: 0.36 },
    { name: 'so-proud', until: PROUD, lasts: 0.3, hold: 0.6 },
    { name: 'leaves', until: SECONDS, lasts: 0.4 },
  ],
};

/** On the left of the screen, on the side of the wand. */
const CAULDRON_AT = { x: -15, z: -1 };
const ERA_X = 5;
/** Beside the cauldron, and not in front of it, as long as she works. */
const AT_WORK = -6;
const TO_THE_CAULDRON = -0.9;

const RAISING: DrawnPose = {
  x: ERA_X,
  turn: -0.25,
  rightArm: [-2.75, -0.35],
  leftArm: [0.3, 0.85],
  rightLeg: [0, -0.28],
  leftLeg: [0, 0.28],
  head: [-0.35, -0.2, 0],
  bend: -0.12,
};

const STIRRING_POSE: DrawnPose = {
  z: AT_WORK,
  x: ERA_X,
  turn: TO_THE_CAULDRON,
  rightArm: [-1.3, 0.1],
  leftArm: [-1.2, -0.5],
  rightLeg: [-0.25, -0.15],
  leftLeg: [0.3, 0.15],
  bend: 0.25,
  head: [0.2, 0, 0],
};
/** Two turns and a half: she ends leaning back, ready to pull. */
const ROUND = (STUCK - STIRRING) / 2.5;
const STIRS = 30;

/** The whole body follows the wand around the cauldron. */
function stirring(seconds: number): Keyframe {
  const angle = ((seconds - STIRRING) / ROUND) * 2 * Math.PI;
  const [side, front] = [Math.sin(angle), Math.cos(angle)];
  return {
    at: seconds,
    pose: {
      ...STIRRING_POSE,
      rightArm: [-1.38 - 0.16 * front, 0.24 * side - 0.08],
      leftArm: [-1.28 - 0.16 * front, 0.24 * side - 0.55],
      turn: TO_THE_CAULDRON - 0.14 * side,
      bend: 0.25 + 0.16 * front,
      lean: 0.09 * side,
      head: [0.05, 0.35 + 0.1 * side, 0.2 * side],
    },
    ease: 'linear',
  };
}

/** The wand stays where it is. */
const STUCK_POSE: DrawnPose = {
  ...STIRRING_POSE,
  rightArm: [-1.6, 0],
  bend: 0.15,
};
/** « You saw that? »: a hand leaves the wand, her shoulders go up. */
const ASKING_YOU: DrawnPose = {
  ...STUCK_POSE,
  leftArm: [-0.75, 0.95],
  bend: -0.04,
  head: [0, 0.85, 0.22],
};
/** Down on her legs, before she pulls. */
const BRACING: DrawnPose = {
  ...STIRRING_POSE,
  rightArm: [-1.75, 0.05],
  leftArm: [-1.65, -0.5],
  rightLeg: [-0.7, -0.15],
  leftLeg: [0.4, 0.15],
  bend: 0.36,
  head: [0.15, 0.1, 0],
};

const PULLING: DrawnPose = {
  ...STIRRING_POSE,
  x: ERA_X + 2,
  rightArm: [-1.75, 0.1],
  leftArm: [-1.65, -0.45],
  bend: -0.35,
  rightLeg: [-0.9, -0.1],
  leftLeg: [0.25, 0.15],
  head: [-0.1, 0.35, -0.2],
};

const SPINNING: DrawnPose = {
  z: AT_WORK,
  x: ERA_X + 2,
  rightArm: [-0.3, -1.6],
  leftArm: [-0.3, 1.6],
  rightLeg: [0.2, -0.2],
  leftLeg: [-0.5, 0.1],
  head: [-0.2, 0, 0],
};
/** Thrown back by her own strength. */
const THROWN_BACK: DrawnPose = {
  ...SPINNING,
  x: ERA_X + 6,
  y: 2.5,
  turn: TO_THE_CAULDRON,
  rightArm: [-2.3, -0.9],
  leftArm: [-2.1, 0.9],
  rightLeg: [-0.9, -0.2],
  bend: -0.5,
  lean: -0.28,
  head: [0.25, 0.2, 0],
};
/** The wand high behind her, her weight on the back foot. */
const WINDING_UP: DrawnPose = {
  z: AT_WORK,
  x: ERA_X + 3,
  turn: -0.7,
  rightArm: [-2.2, -0.35],
  leftArm: [-0.6, 0.6],
  rightLeg: [-0.8, -0.15],
  leftLeg: [0.35, 0.15],
  bend: -0.22,
  head: [0.1, 0.1, 0],
};
const CASTING: DrawnPose = {
  z: AT_WORK,
  x: ERA_X,
  turn: -0.95,
  rightArm: [-1.4, -0.05],
  leftArm: [0.7, 0.7],
  rightLeg: [-0.6, -0.15],
  leftLeg: [0.55, 0.15],
  bend: 0.2,
  head: [0, 0, 0],
};
/** Back on both feet, that will not move until she casts. */
const LANDING: DrawnPose = {
  ...SPINNING,
  x: WINDING_UP.x,
  turn: WINDING_UP.turn,
  rightLeg: [-0.35, -0.15],
  leftLeg: WINDING_UP.leftLeg,
};
const SPIN_STEPS = 8;

/** A whole turn, that starts at full speed and dies away. */
function spinning(rank: number): Keyframe {
  const part = rank / SPIN_STEPS;
  const turned = part * (1.6 - 0.6 * part);
  return {
    at: mix(FLUNG, TURNED, part),
    pose: {
      ...mixPoses(
        complete(part < 0.5 ? THROWN_BACK : SPINNING),
        complete(part < 0.5 ? SPINNING : LANDING),
        (part * 2) % 1 || Number(part === 1),
      ),
      x: mix(THROWN_BACK.x!, LANDING.x!, part),
      y: mix(THROWN_BACK.y!, 0, part) + 4 * part * (1 - part) * 1.5,
      turn: mix(TO_THE_CAULDRON, facing(LANDING).turn!, turned),
    },
    ease: 'linear',
  };
}
/** « Three potions for one diamond »: the left hand waits for it. */
const PRICE: DrawnPose = {
  x: ERA_X,
  turn: 0.1,
  rightArm: [-1.45, -0.2],
  leftArm: [-1.15, 0.95],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  lean: -0.05,
  head: [-0.05, 0, 0.18],
};
/** The last potion, over the cauldron. */
const FOLLOWING: DrawnPose = {
  ...PRICE,
  turn: -0.1,
  rightArm: [-1, -0.3],
  leftArm: [-0.4, 0.5],
  lean: 0.04,
  head: [-0.3, -0.5, 0],
};
/** No customer over there. */
const LOOKING_OUT: DrawnPose = {
  ...PRICE,
  turn: 0.4,
  lean: -0.2,
  bend: 0.12,
  rightArm: [0.3, -1],
  leftArm: [-1.4, 0.6],
  leftLeg: [0, 0.05],
  rightLeg: [0.1, -0.5],
  head: [-0.1, 0.45, 0],
};
/** Nor on the other side. */
const LOOKING_BACK: DrawnPose = {
  ...PRICE,
  turn: -0.4,
  lean: 0.05,
  bend: 0.05,
  rightArm: [0.3, -0.6],
  leftArm: [-0.7, 0.7],
  head: [-0.1, -0.7, 0],
};
/** Farther out, over the cauldron: still nobody. */
const SEARCHING: DrawnPose = {
  ...LOOKING_BACK,
  lean: 0.17,
  bend: 0.16,
  leftLeg: [0.1, 0.45],
  head: [-0.15, -0.8, 0.15],
};
/** Her hand comes down, her shoulders too. */
const SIGHING: DrawnPose = {
  ...PRICE,
  turn: 0,
  lean: 0,
  bend: 0.16,
  rightArm: [0.05, -0.35],
  leftArm: [-0.75, 0.6],
  head: [0.15, 0, 0.28],
};
/** What was that? She does not dare to look yet. */
const ALL_EARS: DrawnPose = {
  ...SIGHING,
  bend: -0.1,
  rightArm: [0.1, -0.55],
  leftArm: [-0.35, 0.75],
  head: [-0.1, 0, 0],
};
/** From the corner of her eye. */
const NOTICING: DrawnPose = {
  ...SIGHING,
  turn: -0.25,
  bend: 0.05,
  lean: -0.1,
  leftArm: [-0.3, 0.6],
  head: [0.15, -0.7, 0],
};
const STARTLED: DrawnPose = {
  x: ERA_X + 3,
  y: 6,
  turn: -0.35,
  rightArm: [-0.4, -2.2],
  leftArm: [-0.4, 2.2],
  rightLeg: [0.2, -0.55],
  leftLeg: [-0.2, 0.55],
  lean: -0.16,
  bend: -0.15,
  head: [0, -0.4, 0],
};
/** Face to face with the cat, a hand out under its nose. */
const HOLDING_OUT: DrawnPose = {
  z: AT_WORK,
  x: ERA_X + 6,
  turn: -1.4,
  rightArm: [0.6, -0.25],
  leftArm: [-1.55, 0],
  rightLeg: [-0.45, -0.12],
  leftLeg: [0.45, 0.15],
  bend: 0.25,
  head: [0, 0.55, -0.1],
};
/** « Give it here »: the hand flicks, the whole body insists. */
const BECKONING: DrawnPose = {
  ...HOLDING_OUT,
  leftArm: [-2.1, 0],
  bend: 0.4,
  head: [0.25, 0.55, -0.1],
};
const PAID_AT_LAST: DrawnPose = {
  x: ERA_X,
  turn: 0.2,
  rightArm: [0.15, -0.75],
  leftArm: [-1.3, 0.8],
  rightLeg: [0.1, -0.25],
  leftLeg: [-0.1, 0.25],
  bend: -0.12,
  lean: -0.06,
  head: [-0.15, 0.2, 0.15],
};

/** She does not slide: a foot leaves the ground. */
function stepBetween(from: DrawnPose, to: DrawnPose, height = 1.6): DrawnPose {
  const middle = mixPoses(complete(from), complete(to), 0.5);
  return { ...middle, y: height, rightLeg: [-0.55, -0.15] };
}

/** Up with it, for everybody to see. */
const SHOWING_IT: DrawnPose = {
  ...PAID_AT_LAST,
  leftArm: [-1.65, 0.75],
  bend: -0.2,
  lean: -0.1,
  head: [-0.1, 0.05, 0.25],
};

/** Upright, plunged into the cauldron, then pointed at it. */
function wandAt(seconds: number): PropPlace {
  const plunged = progress(seconds, ADMIRED, STIRRING);
  const stuck = progress(seconds, STUCK, STUCK + 0.1);
  const freed = progress(seconds, FREE, FREE + 0.12);
  const pointed = progress(seconds, WOUND_UP, SPELL_CAST, 'snap');
  const lowered = progress(seconds, WATCHED, WATCHED + 0.26);
  // Behind her, out of the way of the hand that asks
  const tucked =
    progress(seconds, STARED, HELD_OUT) * (1 - progress(seconds, CAUGHT, PAID));
  const roll = mix(
    mix(mix(mix(1.1, mix(1.9, 2.4, stuck), plunged), 0.9, freed), 1.5, pointed),
    mix(-0.35, 2.5, tucked),
    lowered,
  );
  return { x: 0, y: 0, z: 0, roll, size: sizeBetween(seconds, 0, LEAVING) };
}

/** It sticks to the wand, comes up with it, falls back; later, something moves in it. */
function cauldronAt(seconds: number, onScreen = seconds): PropPlace {
  const pulled =
    pulse(seconds, TUGGED, 0.1) * 3 +
    progress(seconds, BRACED + 0.02, HEAVED, 'snap') *
      (1 - progress(seconds, FREE, FREE + 0.13, 'drop')) *
      (9 - arc(seconds, HEAVED, HEAVED_AGAIN) * 3);
  const strained =
    seconds > HEAVED && seconds < FREE
      ? 0.5 + progress(seconds, HEAVED, FREE) * 0.6
      : 0;
  const rumbling = arc(seconds, NOBODY_EITHER, RUMBLED) * 2.4;
  const shaken = Math.sin(onScreen * 65) * (strained + rumbling);
  const bounce =
    arc(seconds, FREE + 0.13, FREE + 0.27) * 2 + arc(seconds, 0.14, 0.28) * 1.5;
  return {
    x: CAULDRON_AT.x + shaken * 0.5,
    y: pulled + bounce + Math.abs(shaken) * rumbling * 0.3,
    z: CAULDRON_AT.z,
    turn: 0.15,
    spin: shaken * 0.05 + pulled * 0.025,
    size: sizeBetween(seconds, 0, LEAVING),
  };
}

const CAT_SIZE = 1.2;
const CAT_FLOOR = SURFACE - 3.4;

function catAt(seconds: number): PropPlace | null {
  if (seconds < CAT_OUT) {
    return null;
  }
  const out = progress(seconds, CAT_OUT, CAT_OUT + 0.12);
  const leap = arc(seconds, CAT_OUT, CAT_DOWN) * 14;
  const settled = arc(seconds, CAT_DOWN, CAT_DOWN + 0.16) * 1.6;
  const nod =
    arc(seconds, TOSSED - 0.04, TOSSED + 0.14) * 2.5 -
    arc(seconds, HELD_OUT, TOSSED - 0.02) * 1.8;
  const blink =
    pulse(seconds, CAT_DOWN + 0.08, 0.04) + pulse(seconds, PAID + 0.2, 0.12);
  return {
    x: CAULDRON_AT.x,
    y: mix(2, CAT_FLOOR, out) + leap + settled + nod,
    z: CAULDRON_AT.z + 0.6,
    turn:
      0.2 +
      arc(seconds, CAT_OUT, CAT_DOWN) * 0.5 +
      progress(seconds, STARED, STEPPED) * 0.5,
    shade: Math.min(1, blink * 2),
    size:
      CAT_SIZE *
      mix(0.5, 1, out) *
      (1 - progress(seconds, LEAVING - 0.2, LEAVING)),
  };
}

function tailAt(seconds: number, onScreen = seconds): PropPlace | null {
  const cat = catAt(seconds);
  return (
    cat && {
      ...cat,
      x: cat.x + 4 * (cat.size ?? 1),
      y: cat.y + 2,
      z: cat.z - 3,
      spin: -0.35 + Math.sin(onScreen * 5.5) * 0.3,
    }
  );
}

/** The hand that waits for the diamond, when it lands. */
const HAND = { x: 0.6, y: 16, z: 2.5 };

/** In the mouth of the cat, then thrown to the witch. */
function diamondAt(seconds: number): PropPlace | null {
  const cat = catAt(Math.min(seconds, TOSSED));
  if (!cat || seconds >= CAUGHT) {
    return null;
  }
  const { size = 1, turn = 0 } = cat;
  const part = progress(seconds, TOSSED, CAUGHT, 'linear');
  return {
    x: mix(cat.x + Math.sin(turn) * MOUTH.front * size, HAND.x, part),
    y:
      mix(cat.y + MOUTH.up * size, HAND.y, part) +
      arc(seconds, TOSSED, CAUGHT) * 9,
    z: mix(cat.z + Math.cos(turn) * MOUTH.front * size, HAND.z, part),
    turn: turn + part * Math.PI,
    size,
  };
}

/** Then hers: bigger, for everybody to see it. */
function earnedAt(seconds: number): PropPlace | null {
  return seconds < CAUGHT
    ? null
    : {
        x: 0,
        y: 0,
        z: 1.5,
        roll: 1.6,
        size:
          mix(CAT_SIZE, 1.7, progress(seconds, CAUGHT, PAID)) *
          (1 - progress(seconds, LEAVING - 0.12, LEAVING)),
      };
}

/** Out of the cauldron one after the other, the one that goes the farthest first: they never cross; up first and only then over the witch, to leave her face in sight. */
function brewed(model: PropModel, rank: -1 | 0 | 1): PropTrack {
  const leaves = FIRST_POTION + (1 - rank) * POTION_STEP;
  const lands = leaves + POTION_FLIGHT;
  return {
    model,
    placeAt: (seconds, onScreen = seconds) => {
      const risen = progress(seconds, leaves, leaves + 0.24);
      // They jump with her
      const startle = arc(seconds, CAT_OUT, CAT_DOWN + 0.1) * 7;
      // …and stay away from her head, as long as she leans back
      const apart =
        progress(seconds, CAT_OUT, CAT_DOWN) *
        (1 - progress(seconds, STARED, HELD_OUT)) *
        2.5;
      // Each one makes room for her when she leans out on its side, the last one for the wand behind her too
      const aside =
        rank === 1
          ? progress(seconds, ASKING, LOOKED_OUT) *
              (1 - progress(seconds, LOOKED_OUT, OTHER_SIDE)) *
              6 +
            progress(seconds, STARED, HELD_OUT) *
              (1 - progress(seconds, CAUGHT, PAID)) *
              6
          : -rank *
            progress(seconds, LOOKED_OUT, NOBODY) *
            (1 - progress(seconds, NOBODY, NOBODY_EITHER)) *
            6;
      const across = progress(seconds, leaves + 0.12, lands);
      return {
        x: mix(
          CAULDRON_AT.x,
          ERA_X + rank * (11 + startle / 2 + apart + aside),
          across,
        ),
        y:
          mix(SURFACE, rank === 0 ? 38 : 31, risen) +
          arc(seconds, leaves, lands) * 9 +
          startle +
          Math.sin(onScreen * 3.5 + rank) * 0.6 * across,
        z: mix(CAULDRON_AT.z, 0, across),
        spin: (1 - across) * 2 * Math.PI - rank * 0.22,
        // Gone before she is back in the middle
        size: sizeBetween(seconds, leaves, LEAVING - 0.07),
      };
    },
  };
}

/** After the turn that opens the cape. */
const facing = (pose: DrawnPose) => turned(pose, 1);

/**
 * On 28 July 2020, Era_Heathers opens « La mort en bouteille », three potions for one diamond, as its « directrice
 * des lieux et sorcière à la baguette de sirop »: fiche c126 and group entreprise-steam. In November, the shop becomes
 * « La chaumière du chat noir »: place s4-la-mort-en-bouteille.
 */
export const STORY: CharacterStory = {
  aura: { ...BUBBLES, colors: [VIOLET, RED], size: [2.5, 4] },
  animation: {
    caption: '« Sorcière à la baguette de sirop », juillet 2020',
    seconds: SECONDS,
    timing: TIMING,
    zoom: 1.02,
    frames: [
      { at: 0, pose: {} },
      { at: RAISED, pose: { ...RAISING, y: 3 }, ease: 'snap' },
      { at: 0.22, pose: RAISING, ease: 'drop' },
      { at: ADMIRED, pose: { ...RAISING, bend: -0.18 } },
      { at: HOPPED, pose: stepBetween(RAISING, STIRRING_POSE, 3) },
      ...Array.from({ length: STIRS + 1 }, (_, rank) =>
        stirring(mix(STIRRING, STUCK, rank / STIRS)),
      ),
      {
        at: TUGGED,
        pose: { ...PULLING, x: ERA_X + 1, bend: -0.15 },
        ease: 'snap',
      },
      { at: SLUMPED, pose: STUCK_POSE },
      { at: PUZZLED, pose: ASKING_YOU, ease: 'snap' },
      { at: BRACED, pose: BRACING },
      { at: HEAVED, pose: PULLING, ease: 'snap' },
      { at: SLIPPED, pose: { ...PULLING, x: ERA_X + 1, bend: -0.12 } },
      { at: HEAVED_AGAIN, pose: { ...PULLING, x: ERA_X + 2.5, bend: -0.4 } },
      { at: FREE, pose: { ...PULLING, x: ERA_X + 3, bend: -0.5 } },
      { at: FLUNG, pose: THROWN_BACK, ease: 'snap' },
      ...Array.from({ length: SPIN_STEPS }, (_, rank) => spinning(rank + 1)),
      { at: WOUND_UP, pose: facing(WINDING_UP) },
      { at: SPELL_CAST, pose: facing(CASTING), ease: 'snap' },
      { at: WATCHED, pose: facing({ ...CASTING, head: [-0.35, 0.1, 0] }) },
      { at: WATCHED + 0.12, pose: facing(stepBetween(CASTING, FOLLOWING)) },
      { at: WATCHED + 0.24, pose: facing(FOLLOWING), ease: 'drop' },
      {
        at: LAST_POTION,
        pose: facing({ ...FOLLOWING, head: [-0.4, -0.35, 0.05] }),
      },
      { at: ASKING, pose: facing(PRICE), ease: 'snap' },
      { at: LOOKED_OUT, pose: facing(LOOKING_OUT), ease: 'snap' },
      {
        at: LOOKED_OUT + 0.015,
        pose: facing(stepBetween(LOOKING_OUT, LOOKING_BACK, 1.2)),
        ease: 'drop',
      },
      { at: OTHER_SIDE, pose: facing(LOOKING_BACK), ease: 'snap' },
      { at: NOBODY, pose: facing(SEARCHING) },
      {
        at: NOBODY_EITHER,
        pose: facing(SIGHING),
      },
      { at: PRICKED_UP, pose: facing(ALL_EARS), ease: 'snap' },
      { at: RUMBLED, pose: facing({ ...ALL_EARS, head: [-0.05, -0.25, 0.1] }) },
      { at: NOTICED, pose: facing(NOTICING) },
      { at: CAT_OUT, pose: facing(NOTICING) },
      { at: CAT_OUT + 0.12, pose: facing(STARTLED), ease: 'snap' },
      { at: CAT_DOWN, pose: facing({ ...STARTLED, y: 0 }), ease: 'drop' },
      { at: STARED, pose: facing({ ...STARTLED, y: 0, bend: -0.05 }) },
      {
        at: STEPPED,
        // The wand comes down on her side, and not over the cat
        pose: facing({
          ...stepBetween(STARTLED, HOLDING_OUT),
          rightArm: [0.9, -0.35],
        }),
      },
      {
        at: LANDED,
        pose: facing({ ...HOLDING_OUT, y: 1.2 }),
      },
      { at: HELD_OUT, pose: facing(HOLDING_OUT) },
      ...BECKONS.flatMap((at): Keyframe[] => [
        { at, pose: facing(BECKONING), ease: 'snap' },
        { at: at + 0.025, pose: facing(HOLDING_OUT) },
      ]),
      { at: TOSSED, pose: facing(HOLDING_OUT) },
      {
        at: (TOSSED + CAUGHT) / 2,
        pose: facing({ ...HOLDING_OUT, bend: 0.15, head: [-0.3, 0.5, -0.1] }),
      },
      { at: CAUGHT, pose: facing(HOLDING_OUT) },
      { at: CAUGHT + 0.06, pose: facing({ ...HOLDING_OUT, bend: 0.4 }) },
      {
        at: PAID + 0.04,
        pose: facing({ ...PAID_AT_LAST, y: 3.5 }),
        ease: 'snap',
      },
      { at: SETTLED, pose: facing(PAID_AT_LAST), ease: 'drop' },
      {
        at: PROUD,
        pose: facing(SHOWING_IT),
      },
      {
        at: (LEAVING + SECONDS) / 2,
        pose: facing(stepBetween(SHOWING_IT, { turn: 0 })),
      },
      { at: SECONDS, pose: facing({ turn: 0 }) },
    ],
    props: [
      { model: SYRUP_WAND, on: 'right-hand', placeAt: wandAt },
      { model: CAULDRON, placeAt: cauldronAt },
      {
        model: BREW,
        placeAt: (seconds, onScreen) => ({
          ...cauldronAt(seconds, onScreen),
          shade: 2 * progress(seconds, STIRRING, STUCK, 'linear'),
        }),
      },
      brewed(bottle(RED), -1),
      brewed(bottle(GREEN), 0),
      brewed(bottle(VIOLET), 1),
      { model: BLACK_CAT, placeAt: catAt },
      { model: CAT_TAIL, placeAt: tailAt },
      { model: DIAMOND, placeAt: diamondAt },
      { model: DIAMOND, on: 'left-hand', placeAt: earnedAt },
    ],
    bursts: [
      { at: 0.12, kind: SYRUP_DROPS, count: 5, from: [-3, 42, 3], width: 4 },
      {
        at: 0.3,
        until: TUGGED,
        kind: BUBBLES,
        count: 26,
        from: [CAULDRON_AT.x, 12, 1],
        width: 10,
      },
      { at: FREE, kind: SYRUP_DROPS, count: 12, from: [-12, 20, 3], width: 5 },
      { at: FREE + 0.13, kind: 'dust', count: 8, from: [-15, 1, 4], width: 14 },
      { at: SPELL_CAST, kind: SPELL, count: 18, from: [-15, 13, 3], width: 8 },
      { at: SPELL_CAST, kind: PUFF, count: 9, from: [-15, 12, -3], width: 10 },
      {
        at: CAT_OUT,
        kind: SYRUP_DROPS,
        count: 14,
        from: [-15, 13, 3],
        width: 8,
      },
      { at: CAT_OUT, kind: PUFF, count: 7, from: [-15, 12, -9], width: 12 },
      {
        at: PAID,
        until: PAID + 0.2,
        kind: 'glint',
        count: 10,
        from: [18, 24, 4],
        width: 9,
      },
    ],
    shocks: [FREE + 0.13, SPELL_CAST],
  },
};
