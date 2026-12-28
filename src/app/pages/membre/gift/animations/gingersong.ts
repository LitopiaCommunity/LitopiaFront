import {
  alternate,
  type Ease,
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type {
  Burst,
  ParticleKind,
} from '../../../../characters/animation/particles';
import {
  type DrawnPose,
  mix,
  type Pose,
} from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropHolder,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { turned } from '../../../../characters/animation/toolbox/gestures';
import {
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  fromChest,
  fromHead,
  on,
  plus,
  rightHandOf,
  type Spot,
} from './gingersong-places';
import {
  BLACK_CAT,
  type Cat,
  CREAM_HEAD,
  CREAM_PAWS,
  CUP,
  CUP_HEIGHT,
  FOAM,
  GREY_CAT,
  TRAY,
} from './gingersong-props';

const HEART = [
  '.33.33..',
  '3443443.',
  '3444443.',
  '3444443.',
  '.34443..',
  '..343...',
  '...3....',
  '........',
];
const PAW = [
  '..3..3..',
  '..4..4..',
  '3......3',
  '4..44..4',
  '..4444..',
  '.444444.',
  '.344443.',
  '........',
];
const HEARTS: ParticleKind = {
  shapes: [HEART],
  colors: [0xff5c8a, 0xff9ab8, 0xff7aa2],
  size: [5, 7],
  life: [0.7, 1.1],
  speed: [18, 36],
  spread: 1.1,
  gravity: -4,
  wander: 2,
};
const PURRS: ParticleKind = {
  ...HEARTS,
  shapes: [HEART, PAW],
  colors: [0xff5c8a, 0xff9ab8, 0xffc2d4],
};
const AURA: ParticleKind = {
  ...PURRS,
  size: [4, 5.5],
  life: [1.1, 1.7],
  speed: [7, 13],
  spread: 0.4,
};
const STEAM: ParticleKind = {
  shapes: ['smoke'],
  colors: [0xffffff, 0xe9eef2],
  size: [3, 5],
  life: [0.5, 0.8],
  speed: [10, 17],
  spread: 0.3,
  gravity: -4,
  wander: 1.5,
};

const ARRIVED = 0.22;
const WOUND_UP = 0.32;
const TURNED = 0.72;
const STOPPED = 0.88;
const GREY_SHOWN = 0.6;
const GREY_LEAPS = 1.2;
const GREY_LANDS = 1.49;
const GREY_SEEN = 1.74;
const EYE_TO_EYE = 1.8;
const OH_WELL = 1.92;
const BLACK_FALLS = 2.08;
const BLACK_LANDS = 2.28;
const SQUASHED = BLACK_LANDS + 0.07;
const TIPPED_RIGHT = 2.56;
const TIPPED_LEFT = 2.82;
const BACK_ON_BOTH_FEET = 3.03;
const STEADY = 3.22;
const RELIEVED = 3.36;
const SERVED = 3.6;
const NOTICED = 3.68;
const PUZZLED = 3.72;
const CREAM_WAKES = 3.78;
const CREAM_OUT = CREAM_WAKES + 0.16;
const PURRING = 4.12;
const LEAVES = 5.24;
const TRAY_GONE = LEAVES + 0.26;
const CATS_GONE = LEAVES + 0.36;
const SECONDS = 5.75;
/** A cat gathers itself before it jumps. */
const GATHERING = 0.1;

/** Her right arm out, the tray on her fist; the other hand on her hip. */
const WAITRESS: DrawnPose = {
  turn: -0.35,
  rightArm: [-1.65, -0.95],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.1],
  head: [-0.22, 0.3, 0],
  bend: -0.1,
};
/** Against the turn, on bent knees: that is where it takes its strength. */
const WINDING_UP: DrawnPose = {
  ...WAITRESS,
  turn: -0.8,
  rightArm: [-1.45, -0.8],
  leftArm: [-0.7, 0.5],
  rightLeg: [-0.5, -0.15],
  leftLeg: [-0.5, 0.15],
  bend: 0.14,
  head: [-0.1, 0.55, 0],
};
/** How well she turns! She has not seen who is watching her. */
const SO_ELEGANT: DrawnPose = {
  ...WAITRESS,
  turn: -0.45,
  lean: 0.05,
  bend: -0.16,
  head: [-0.32, 0.2, 0.16],
};
/** She hums, from one hip to the other, her nose in the air. */
const HUMMING: DrawnPose = {
  ...SO_ELEGANT,
  turn: -0.3,
  lean: -0.05,
  leftArm: [0.15, 0.95],
  head: [-0.3, -0.35, -0.16],
};
/** The tray above their heads, on one foot. */
const PIROUETTE: DrawnPose = {
  ...WAITRESS,
  rightArm: [-2.2, -0.85],
  leftArm: [0, 1.1],
  leftLeg: [-0.75, 0.25],
  head: [-0.15, 0, 0],
  bend: 0,
  y: 0.6,
};
const GREY_HIT: DrawnPose = {
  ...WAITRESS,
  turn: -0.2,
  lean: -0.2,
  bend: 0.12,
  leftArm: [-0.2, 0.55],
  rightLeg: [-0.55, -0.35],
  leftLeg: [-0.75, 0.3],
  head: [0.05, 0.1, -0.2],
};
/** Who is that, on her shoulder? */
const SURPRISED: DrawnPose = {
  ...WAITRESS,
  turn: -0.2,
  lean: -0.04,
  leftArm: [-0.1, 0.8],
  head: [-0.05, 0.85, 0],
};
/** One cat on the shoulder, very well: it is a cat bar, after all. */
const FINE: DrawnPose = {
  ...WAITRESS,
  turn: -0.15,
  leftArm: [-0.55, 0.95],
  head: [0.02, 0, -0.24],
  bend: 0.04,
};
const BACK_TO_WORK: DrawnPose = {
  ...WAITRESS,
  turn: -0.2,
  head: [-0.24, 0.1, 0.06],
};
const BLACK_HIT: DrawnPose = {
  ...WAITRESS,
  turn: -0.15,
  bend: 0.25,
  rightLeg: [-1.05, -0.5],
  leftLeg: [-1.05, 0.5],
  leftArm: [-0.3, 1.1],
  head: [0.2, 0.1, 0],
};
const WOBBLE_RIGHT: DrawnPose = {
  ...WAITRESS,
  turn: -0.3,
  lean: 0.24,
  x: 3,
  bend: 0.05,
  leftArm: [-0.2, 1.35],
  leftLeg: [-0.3, 0.75],
  head: [-0.1, 0.15, -0.12],
};
const WOBBLE_LEFT: DrawnPose = {
  ...WAITRESS,
  turn: 0.3,
  lean: -0.24,
  x: -3,
  bend: 0.05,
  leftArm: [-0.4, 0.75],
  rightLeg: [-0.3, -0.75],
  head: [-0.1, -0.15, 0.12],
};
/** From one foot to the other: she hops, she does not slide. */
const HOP: DrawnPose = {
  ...WAITRESS,
  turn: 0,
  y: 2.2,
  leftArm: [-0.4, 1.5],
  rightLeg: [-0.25, -0.3],
  leftLeg: [-0.25, 0.3],
  head: [-0.05, 0, 0],
};
const STILL: DrawnPose = {
  ...WAITRESS,
  turn: -0.1,
  leftArm: [0, 0.12],
  rightLeg: [0, 0],
  leftLeg: [0, 0],
  head: [-0.05, 0.1, 0],
  bend: 0,
};
/** Both feet at last, and the last bit of the swing goes through her chest. */
const CAUGHT: DrawnPose = {
  ...STILL,
  lean: 0.09,
  bend: 0.12,
  leftArm: [-0.15, 1],
  head: [0.08, 0.1, -0.1],
};
/** She had been holding her breath. */
const BREATHING_IN: DrawnPose = {
  ...STILL,
  bend: -0.1,
  leftArm: [0.1, 0.4],
  head: [-0.18, 0.05, 0],
};
/** Nothing has fallen: she breathes out. */
const PHEW: DrawnPose = {
  ...STILL,
  bend: 0.16,
  leftArm: [-0.15, 0.2],
  head: [0.14, 0.05, 0.1],
};
/** « Here it is »: towards the visitor, her other hand shows the cup. */
const SERVING: DrawnPose = {
  turn: -0.12,
  rightArm: [-1.72, -0.72],
  leftArm: [-0.75, 0.95],
  rightLeg: [-0.3, -0.12],
  leftLeg: [0.25, 0.14],
  head: [-0.3, 0.05, 0],
  bend: 0.24,
};
/** Did something stir in the cup? */
const LOOKING_IN: DrawnPose = {
  ...SERVING,
  leftArm: [-0.4, 0.7],
  head: [0, -0.75, 0.08],
  bend: 0.14,
};
/** To the visitor: « Did you see that? » Behind her back, the foam rises. */
const DID_YOU_SEE: DrawnPose = {
  ...SERVING,
  lean: -0.05,
  leftArm: [-0.55, 1.05],
  head: [-0.12, 0.2, -0.2],
  bend: 0.08,
};
/** Closer. Too close. */
const PEERING: DrawnPose = {
  ...LOOKING_IN,
  lean: 0.14,
  leftArm: [-0.2, 0.75],
  leftLeg: [0.1, 0.34],
  head: [0.04, -0.7, -0.02],
  bend: 0.2,
};
const HERE_IT_IS: DrawnPose = {
  ...SERVING,
  bend: 0.12,
  head: [-0.18, 0, -0.2],
};

/** She sways with those who purr. */
const SWAY = 0.09;
const SWAY_SPEED = 15;
const HALF_SWAY = Math.PI / SWAY_SPEED;
const SWAYING: readonly DrawnPose[] = [1, -1].map((side) => ({
  ...HERE_IT_IS,
  lean: side * 0.05,
  head: [-0.18, 0, -0.1 + side * 0.12],
}));

/** She has turned once before the cats come: from there on, every pose keeps that turn. */
const WHOLE_TURN = 2 * Math.PI;
const AFTER_THE_TURN: readonly Keyframe[] = [
  { at: STOPPED, pose: WAITRESS, ease: 'snap' },
  { at: 1.04, pose: SO_ELEGANT },
  { at: 1.11, pose: HUMMING },
  { at: 1.18, pose: { ...SO_ELEGANT, lean: 0.06 } },
  { at: GREY_LANDS - 0.1, pose: { ...SO_ELEGANT, head: [-0.3, 0, 0.1] } },
  { at: GREY_LANDS - 0.02, pose: { ...SO_ELEGANT, head: [-0.3, 0, 0.1] } },
  { at: GREY_LANDS + 0.07, pose: GREY_HIT, ease: 'snap' },
  { at: GREY_SEEN, pose: SURPRISED },
  { at: EYE_TO_EYE, pose: { ...SURPRISED, lean: 0.03 } },
  { at: OH_WELL, pose: FINE },
  // Then nothing, for a while
  { at: BLACK_FALLS - 0.06, pose: BACK_TO_WORK },
  { at: BLACK_LANDS - 0.02, pose: BACK_TO_WORK },
  { at: SQUASHED, pose: BLACK_HIT, ease: 'snap' },
  { at: SQUASHED + 0.09, pose: { ...HOP, turn: -0.2 }, ease: 'drop' },
  { at: TIPPED_RIGHT, pose: WOBBLE_RIGHT, ease: 'snap' },
  { at: TIPPED_RIGHT + 0.1, pose: HOP, ease: 'drop' },
  { at: TIPPED_LEFT, pose: WOBBLE_LEFT, ease: 'snap' },
  // Off the ground first, then across
  {
    at: TIPPED_LEFT + 0.05,
    pose: { ...WOBBLE_LEFT, y: 1.4, lean: -0.2 },
    ease: 'drop',
  },
  {
    at: TIPPED_LEFT + 0.12,
    pose: {
      ...HOP,
      x: -0.3,
      y: 1.8,
      lean: 0,
      rightLeg: [-0.25, -0.1],
      leftLeg: [-0.25, 0.1],
    },
    ease: 'linear',
  },
  { at: BACK_ON_BOTH_FEET, pose: CAUGHT, ease: 'linear' },
  { at: STEADY, pose: STILL },
  { at: STEADY + 0.06, pose: BREATHING_IN },
  { at: RELIEVED, pose: PHEW },
  { at: RELIEVED + 0.07, pose: { ...PHEW, bend: 0.02 } },
  { at: RELIEVED + 0.09, pose: { ...PHEW, bend: 0, y: 0.6 }, ease: 'drop' },
  {
    at: SERVED - 0.1,
    pose: { ...SERVING, y: 1.2, bend: 0.08, leftArm: [-0.5, 1.1] },
  },
  {
    at: SERVED - 0.04,
    pose: { ...SERVING, bend: 0.32, head: [-0.24, 0.05, 0] },
    ease: 'drop',
  },
  { at: SERVED, pose: SERVING },
  { at: NOTICED, pose: LOOKING_IN },
  { at: PUZZLED, pose: DID_YOU_SEE },
  { at: CREAM_WAKES - 0.01, pose: PEERING },
  { at: CREAM_WAKES + 0.02, pose: PEERING },
  { at: CREAM_OUT, pose: { ...HERE_IT_IS, y: 2.5 }, ease: 'snap' },
  { at: PURRING, pose: HERE_IT_IS, ease: 'drop' },
  ...alternate(SWAYING, {
    from: PURRING + HALF_SWAY / 2,
    step: HALF_SWAY,
    count: 5,
  }),
  { at: LEAVES - 0.1, pose: HERE_IT_IS },
  { at: LEAVES, pose: HERE_IT_IS },
  { at: SECONDS, pose: { turn: -0.4 } },
];
const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...WAITRESS, y: 2.5 }, ease: 'snap' },
  { at: ARRIVED, pose: WAITRESS, ease: 'drop' },
  { at: WOUND_UP, pose: WINDING_UP },
  {
    at: 0.5,
    pose: { ...PIROUETTE, turn: 0.32 * WHOLE_TURN },
    ease: 'linear',
  },
  {
    at: TURNED,
    pose: { ...PIROUETTE, turn: 0.86 * WHOLE_TURN },
    ease: 'linear',
  },
  ...AFTER_THE_TURN.map((frame) => ({
    ...frame,
    pose: turned(frame.pose, 1),
  })),
];

/** Half the thickness of her arm: the tray lies on it. */
const ON_THE_FIST = 2.2;

/** Whatever she does, it stays level, or nearly: that is what makes a professional. */
function trayAt(seconds: number): PropPlace {
  const hand = rightHandOf(poseAt(FRAMES, seconds));
  const [x, y, z] = plus(hand, [0, ON_THE_FIST, 0]);
  return {
    x,
    y,
    z,
    spin: tipping(seconds),
    size: sizeBetween(seconds, 0.03, TRAY_GONE),
  };
}

/** The shocks shake it, then it follows her a little while she wobbles. */
function tipping(seconds: number): number {
  const shaken = (at: number) => {
    const since = seconds - at;
    return since < 0 ? 0 : Math.sin(since * 26) * Math.exp(-since * 9) * 0.2;
  };
  const wobbling =
    progress(seconds, SQUASHED, SQUASHED + 0.12) -
    progress(seconds, STEADY - 0.1, STEADY);
  const { lean } = poseAt(FRAMES, seconds);
  return shaken(GREY_LANDS) + shaken(BLACK_LANDS) + lean * 0.75 * wobbling;
}

function cupAt(seconds: number, own: Partial<PropPlace> = {}): PropPlace {
  // It slides down the slope, a little late
  return on(trayAt(seconds), [-tipping(seconds - 0.06) * 17, 1, 0], {
    turn: 0.1,
    ...own,
  });
}

/** How far the cream cat is out of the cup: from 0 to 1. */
function outOfCup(seconds: number): number {
  const peeping = progress(seconds, NOTICED, CREAM_WAKES - 0.04) * 0.32;
  const out = progress(seconds, CREAM_WAKES, CREAM_OUT, 'snap');
  const back = progress(seconds, LEAVES, LEAVES + 0.12);
  return (peeping + (1 - peeping) * out) * (1 - back);
}

/** All of them together, at the end: their eyes close, they sway. */
function purr(seconds: number): number {
  return (
    progress(seconds, PURRING, PURRING + 0.1) -
    progress(seconds, LEAVES - 0.05, LEAVES)
  );
}

function swaying(seconds: number): number {
  return Math.sin((seconds - PURRING) * SWAY_SPEED) * SWAY * purr(seconds);
}

/** The foam trembles as long as nobody knows why. */
function stirring(seconds: number, onScreen: number): number {
  const hidden =
    progress(seconds, SERVED, SERVED + 0.03) -
    progress(seconds, CREAM_WAKES, CREAM_WAKES + 0.04);
  return Math.sin(onScreen * 34) * 0.11 * hidden;
}

const CREAM_RISES = 7.2;

function creamAt(seconds: number): PropPlace {
  const out = outOfCup(seconds);
  return on(cupAt(seconds), [0, 0.1 + out * CREAM_RISES, 0], {
    size: 0.95,
    spin: swaying(seconds),
    shade: purr(seconds),
  });
}

interface Seat {
  holder: PropHolder;
  /** From what holds it. */
  spot: Spot;
  /** The same place, on the stage. */
  onStage: (seconds: number) => Spot;
  /** How far it leans to the side with her. */
  tilt: (pose: Pose) => number;
}

const SHOULDER_SPOT: Spot = [8.8, 12.2, -0.8];
const SHOULDER: Seat = {
  holder: 'chest',
  spot: SHOULDER_SPOT,
  onStage: (seconds) => fromChest(poseAt(FRAMES, seconds), SHOULDER_SPOT),
  tilt: ({ lean }) => lean,
};
/** Above her hair. */
const HEAD_TOP = 8.5;
const HEAD: Seat = {
  holder: 'head',
  spot: [0, HEAD_TOP - 8, -0.4],
  onStage: (seconds) => fromHead(poseAt(FRAMES, seconds), [0, HEAD_TOP, -0.4]),
  tilt: ({ lean, head }) => lean + head[2],
};

interface Visit {
  seat: Seat;
  size: number;
  /** Where it comes from, and where it goes. */
  from: Spot;
  to: Spot;
  shown: number;
  leaves: number;
  lands: number;
  /** Above the straight line. */
  height: { coming: number; leaving: number };
  /** How it comes: `drop` falls faster and faster. */
  ease: Ease;
  /** Which way it looks while it comes, and its nose: down when positive. */
  turn: number;
  nose: readonly [from: number, to: number];
  /** What catches its eye once it is sitting on her. */
  looks: (seconds: number) => Pick<PropPlace, 'turn' | 'roll'>;
}

/** The two others wonder about the cup too, until its cat comes out. */
function atTheCup(seconds: number): number {
  return (
    progress(seconds, SERVED + 0.04, CREAM_WAKES - 0.04) -
    progress(seconds, CREAM_OUT, PURRING)
  );
}

/** She looks at it; it looks at her. */
function atHer(seconds: number): number {
  return (
    progress(seconds, GREY_SEEN, EYE_TO_EYE) -
    progress(seconds, EYE_TO_EYE + 0.04, OH_WELL)
  );
}

/** The grey one hears the next one coming. She does not. */
function upwards(seconds: number): number {
  return (
    progress(seconds, OH_WELL, OH_WELL + 0.08) -
    progress(seconds, SQUASHED, SQUASHED + 0.1)
  );
}

/** What a cat does before it jumps: its behind wiggles. */
function wiggling(seconds: number, onScreen: number, jumps: number): number {
  return (
    Math.sin(onScreen * 24) *
    0.24 *
    progress(seconds, jumps - 0.1, jumps - 0.04)
  );
}

/** It jumps onto her, sits there as if nothing were the matter, then jumps down behind her. */
function visiting(cat: Cat, visit: Visit): PropTrack[] {
  const { seat, from, to, shown, leaves, lands, height, ease, turn, nose } =
    visit;
  const facing = (seconds: number) => poseAt(FRAMES, seconds).turn - WHOLE_TURN;

  const waiting = (seconds: number, onScreen: number): PropPlace | null => {
    if (seconds < shown || seconds >= leaves) {
      return null;
    }
    const [x, y, z] = from;
    const size = sizeBetween(seconds, shown - 0.06, SECONDS);
    return {
      x,
      y,
      z,
      turn: turn + wiggling(seconds, onScreen, leaves),
      size: visit.size * size * gathered(seconds, leaves),
    };
  };

  const coming = (seconds: number): PropPlace => {
    const part = progress(seconds, leaves, lands, ease);
    return {
      ...jumping(from, seat.onStage(seconds), part, height.coming),
      turn: mix(turn, facing(lands), part ** 3),
      roll: mix(nose[0], nose[1], part),
      size: visit.size,
    };
  };

  const leaving = (seconds: number): PropPlace => {
    const part = progress(seconds, LEAVES, CATS_GONE, 'linear');
    const start = seat.onStage(LEAVES);
    const turning = progress(part, 0, 0.3);
    const away = Math.atan2(to[0] - start[0], to[2] - start[2]);
    return {
      ...jumping(start, to, part, height.leaving),
      turn: mix(facing(LEAVES), away, turning),
      roll: mix(-0.5, 0.9, part) * turning,
      spin: seat.tilt(poseAt(FRAMES, LEAVES)) * (1 - turning),
      size: visit.size * (1 - progress(part, 0.75, 1)),
    };
  };

  const leaping = (seconds: number): PropPlace | null => {
    if (seconds >= leaves && seconds < lands) {
      return coming(seconds);
    }
    return seconds >= LEAVES && seconds < CATS_GONE ? leaving(seconds) : null;
  };

  const sitting = (seconds: number): PropPlace | null => {
    if (seconds < lands || seconds >= LEAVES) {
      return null;
    }
    const [x, y, z] = seat.spot;
    // It leans with her, a little late
    const late = poseAt(FRAMES, seconds - 0.08).lean;
    const { lean } = poseAt(FRAMES, seconds);
    return {
      x,
      y,
      z,
      spin: (late - lean) * 0.8 + swaying(seconds),
      ...visit.looks(seconds),
      size:
        visit.size *
        (1 + pulse(seconds, lands + 0.06, 0.08) * 0.12) *
        gathered(seconds, LEAVES),
      shade: purr(seconds),
    };
  };

  const wagging = (place: PropPlace | null, onScreen: number) =>
    place &&
    on(place, [1.6, 0.6, -3.6], {
      spin: Math.sin(onScreen * 9 + leaves) * 0.32,
    });
  const { holder } = seat;
  return [
    {
      model: cat.sitting,
      placeAt: (seconds, onScreen = seconds) => waiting(seconds, onScreen),
    },
    {
      model: cat.tail,
      placeAt: (seconds, onScreen = seconds) =>
        wagging(waiting(seconds, onScreen), onScreen),
    },
    { model: cat.leaping, placeAt: leaping },
    { model: cat.sitting, on: holder, placeAt: sitting },
    {
      model: cat.tail,
      on: holder,
      placeAt: (seconds, onScreen = seconds) =>
        wagging(sitting(seconds), onScreen),
    },
  ];
}

/** Smaller and smaller until it jumps. */
function gathered(seconds: number, jumps: number): number {
  return 1 - 0.14 * progress(seconds, jumps - GATHERING, jumps);
}

function jumping(a: Spot, b: Spot, part: number, height: number): PropPlace {
  return {
    x: mix(a[0], b[0], part),
    y: mix(a[1], b[1], part) + 4 * part * (1 - part) * height,
    z: mix(a[2], b[2], part),
  };
}

function heartsAt(at: number, [x, y, z]: Spot): Burst {
  return { at, kind: HEARTS, count: 6, from: [x, y + 6, z - 4], width: 12 };
}

/** The steam comes out of the cup, wherever the cup is. */
function steam(): Burst[] {
  const moments = Array.from({ length: 19 }, (_, rank) => 0.1 + rank * 0.18)
    // While the tray goes across, it would stay behind, in front of her face
    .filter((at) => at < WOUND_UP || at > STOPPED)
    .filter((at) => at < TIPPED_RIGHT || at > TIPPED_LEFT + 0.1);
  return moments.map((at) => {
    const [x, y, z] = spotOf(cupAt(at));
    return {
      at,
      until: at + 0.15,
      kind: STEAM,
      count: 2,
      from: [x, y + CUP_HEIGHT + 2, z],
      width: 5,
    };
  });
}

function spotOf({ x, y, z }: PropPlace): Spot {
  return [x, y, z];
}

const TIMING: StoryTiming = {
  beats: [
    { name: 'at-your-service', until: ARRIVED, hold: 0.28 },
    { name: 'winds-up', until: WOUND_UP, lasts: 0.2, hold: 0.1 },
    { name: 'pirouette', until: TURNED, lasts: 0.5 },
    { name: 'so-elegant', until: 1.04, lasts: 0.36 },
    { name: 'eyed-by-a-cat', until: GREY_LEAPS, lasts: 0.8 },
    { name: 'leaps', until: GREY_LANDS },
    { name: 'thump', until: GREY_LANDS + 0.07, lasts: 0.1, hold: 0.1 },
    { name: 'who-is-that', until: GREY_SEEN, lasts: 0.28, hold: 0.25 },
    { name: 'eye-to-eye', until: EYE_TO_EYE, lasts: 0.16, hold: 0.3 },
    { name: 'oh-well', until: OH_WELL, lasts: 0.3, hold: 0.2 },
    { name: 'silence', until: BLACK_FALLS, lasts: 0.4 },
    { name: 'falls', until: BLACK_LANDS },
    { name: 'squashed', until: SQUASHED, lasts: 0.1, hold: 0.35 },
    { name: 'tips-over', until: TIPPED_RIGHT, lasts: 0.3, hold: 0.12 },
    { name: 'tips-back', until: TIPPED_LEFT, lasts: 0.36, hold: 0.12 },
    { name: 'steadies', until: STEADY, lasts: 0.34 },
    { name: 'phew', until: RELIEVED, lasts: 0.36, hold: 0.25 },
    { name: 'serves', until: SERVED, lasts: 0.24, hold: 0.12 },
    { name: 'something-stirs', until: NOTICED, lasts: 0.26, hold: 0.28 },
    { name: 'did-you-see', until: PUZZLED, lasts: 0.28, hold: 0.3 },
    { name: 'peers', until: CREAM_WAKES, lasts: 0.44, hold: 0.4 },
    { name: 'pops-out', until: CREAM_OUT, lasts: 0.14 },
    { name: 'catpucchino', until: PURRING, lasts: 0.16, hold: 0.5 },
    { name: 'purrs', until: LEAVES },
    { name: 'cats-leave', until: CATS_GONE },
    { name: 'leaves', until: SECONDS, lasts: 0.3 },
  ],
};

/**
 * On 4 July 2024, she opens « La Ronronnerie », the first cat bar of Litopia, where « nos habitants félins seront
 * là pour vous apporter douceur et calme »; its menu has a « Catpucchino »: fiche c321, place s8-la-ronronnerie.
 * The three cats have the coats of those on her own picture of the counter.
 */
export const STORY: CharacterStory = {
  aura: AURA,
  animation: {
    caption: 'La Ronronnerie, premier bar à chats de Litopia, 2024',
    seconds: SECONDS,
    zoom: 1.05,
    timing: TIMING,
    frames: FRAMES,
    props: [
      { model: TRAY, placeAt: trayAt },
      { model: CUP, placeAt: (seconds) => cupAt(seconds) },
      { model: CREAM_HEAD, placeAt: creamAt },
      {
        // A hat of foam, once the cat is out
        model: FOAM,
        placeAt: (seconds, onScreen = seconds) => {
          const out = outOfCup(seconds);
          return on(
            cupAt(seconds),
            [0, CUP_HEIGHT + out * (CREAM_RISES - 1.6), -0.4 * out],
            {
              size: 1 - 0.5 * out,
              spin: -0.12 * out + stirring(seconds, onScreen),
            },
          );
        },
      },
      {
        model: CREAM_PAWS,
        placeAt: (seconds) =>
          on(cupAt(seconds), [0, CUP_HEIGHT, 5.3], {
            size:
              progress(seconds, CREAM_WAKES + 0.1, CREAM_WAKES + 0.2, 'snap') -
              progress(seconds, LEAVES, LEAVES + 0.08),
          }),
      },
      ...visiting(GREY_CAT, {
        seat: SHOULDER,
        size: 0.9,
        from: [33, 0, 5],
        to: [36, 0, -7],
        shown: GREY_SHOWN,
        leaves: GREY_LEAPS,
        lands: GREY_LANDS,
        height: { coming: 15, leaving: 18 },
        ease: 'linear',
        turn: -1.2,
        nose: [-0.9, -0.1],
        looks: (seconds) => ({
          turn:
            -0.55 * atTheCup(seconds) -
            0.35 * upwards(seconds) -
            0.55 * atHer(seconds),
          roll: -0.4 * upwards(seconds),
        }),
      }),
      ...visiting(BLACK_CAT, {
        seat: HEAD,
        size: 1.05,
        from: [2, 58, 0],
        to: [-24, 0, -14],
        shown: BLACK_FALLS,
        leaves: BLACK_FALLS,
        lands: BLACK_LANDS,
        height: { coming: 0, leaving: 21 },
        ease: 'drop',
        turn: 0.4,
        nose: [0.5, 0.1],
        // Her head already turns it towards the cup
        looks: (seconds) => ({ roll: 0.22 * atTheCup(seconds) }),
      }),
    ],
    bursts: [
      ...steam(),
      heartsAt(GREY_LANDS, SHOULDER.onStage(GREY_LANDS)),
      heartsAt(BLACK_LANDS, HEAD.onStage(BLACK_LANDS)),
      {
        at: PURRING - 0.1,
        until: LEAVES - 0.3,
        kind: PURRS,
        count: 26,
        from: [0, 24, -8],
        width: 44,
      },
      {
        at: CREAM_WAKES + 0.05,
        kind: HEARTS,
        count: 5,
        from: [-14, 34, -3],
        width: 14,
      },
    ],
    shocks: [BLACK_LANDS],
  },
};
