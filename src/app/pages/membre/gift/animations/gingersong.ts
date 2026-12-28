import {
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

const GREY_LEAPS = 0.66;
const GREY_LANDS = 0.95;
const BLACK_FALLS = 1.3;
const BLACK_LANDS = 1.5;
const SERVES = 2.4;
const CREAM_WAKES = 2.57;
const PURRING = 2.88;
const LEAVES = 3.5;
const TRAY_GONE = 3.76;
const CATS_GONE = 3.86;
/** A cat gathers itself before it jumps. */
const GATHERING = 0.1;
const SECONDS = 4;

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
/** The tray above their heads, on one foot. */
const PIROUETTE: DrawnPose = {
  ...WAITRESS,
  rightArm: [-2.2, -0.85],
  leftArm: [0, 1.1],
  leftLeg: [-0.75, 0.25],
  head: [-0.15, 0, 0],
  bend: 0,
  y: 2,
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
const STILL: DrawnPose = {
  ...WAITRESS,
  turn: -0.1,
  leftArm: [0, 0.12],
  rightLeg: [0, 0],
  leftLeg: [0, 0],
  head: [-0.05, 0.1, 0],
  bend: 0,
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
const HERE_IT_IS: DrawnPose = {
  ...SERVING,
  bend: 0.12,
  head: [-0.18, 0, -0.2],
};

/** She has turned once before the cats come: from there on, every pose keeps that turn. */
const WHOLE_TURN = 2 * Math.PI;
const AFTER_THE_TURN: readonly Keyframe[] = [
  { at: 0.78, pose: WAITRESS, ease: 'drop' },
  { at: GREY_LANDS - 0.04, pose: WAITRESS },
  { at: GREY_LANDS + 0.07, pose: GREY_HIT, ease: 'snap' },
  { at: 1.18, pose: SURPRISED },
  { at: BLACK_LANDS - 0.02, pose: SURPRISED },
  { at: BLACK_LANDS + 0.07, pose: BLACK_HIT, ease: 'snap' },
  { at: 1.63, pose: BLACK_HIT },
  { at: 1.84, pose: WOBBLE_RIGHT },
  { at: 2.08, pose: WOBBLE_LEFT },
  { at: 2.27, pose: STILL, ease: 'snap' },
  { at: SERVES - 0.06, pose: STILL },
  { at: SERVES + 0.12, pose: SERVING, ease: 'snap' },
  { at: CREAM_WAKES + 0.04, pose: SERVING },
  { at: CREAM_WAKES + 0.2, pose: { ...HERE_IT_IS, y: 1.5 } },
  { at: PURRING, pose: HERE_IT_IS, ease: 'drop' },
  { at: LEAVES, pose: HERE_IT_IS },
  { at: SECONDS, pose: { turn: -0.4 } },
];
const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...WAITRESS, y: 2.5 }, ease: 'snap' },
  { at: 0.22, pose: WAITRESS, ease: 'drop' },
  { at: 0.4, pose: { ...PIROUETTE, turn: 0.3 * WHOLE_TURN }, ease: 'drop' },
  { at: 0.62, pose: { ...PIROUETTE, turn: 0.86 * WHOLE_TURN }, ease: 'linear' },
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
  const wobbling = progress(seconds, 1.6, 1.75) - progress(seconds, 2.12, 2.27);
  const { lean } = poseAt(FRAMES, seconds);
  return shaken(GREY_LANDS) + shaken(BLACK_LANDS) + lean * 0.6 * wobbling;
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
  const peeping = progress(seconds, SERVES + 0.08, CREAM_WAKES - 0.04) * 0.22;
  const out = progress(seconds, CREAM_WAKES, CREAM_WAKES + 0.16, 'snap');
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

const CREAM_RISES = 7.2;

function creamAt(seconds: number): PropPlace {
  const out = outOfCup(seconds);
  return on(cupAt(seconds), [0, 0.1 + out * CREAM_RISES, 0], {
    size: 0.95,
    spin: Math.sin(seconds * 15) * 0.09 * purr(seconds),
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
  /** Which way it looks while it comes, and its nose: down when positive. */
  turn: number;
  nose: readonly [from: number, to: number];
}

/** It jumps onto her, sits there as if nothing were the matter, then jumps down behind her. */
function visiting(cat: Cat, visit: Visit): PropTrack[] {
  const { seat, from, to, shown, leaves, lands, height, turn, nose } = visit;
  const facing = (seconds: number) => poseAt(FRAMES, seconds).turn - WHOLE_TURN;

  const waiting = (seconds: number): PropPlace | null => {
    if (seconds < shown || seconds >= leaves) {
      return null;
    }
    const [x, y, z] = from;
    const size = sizeBetween(seconds, shown - 0.06, SECONDS);
    return {
      x,
      y,
      z,
      turn,
      size: visit.size * size * gathered(seconds, leaves),
    };
  };

  const coming = (seconds: number): PropPlace => {
    const part = progress(seconds, leaves, lands, 'linear');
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
      spin: (late - lean) * 0.8 + Math.sin(seconds * 15) * 0.09 * purr(seconds),
      size:
        visit.size *
        (1 + pulse(seconds, lands + 0.06, 0.08) * 0.12) *
        gathered(seconds, LEAVES),
      shade: purr(seconds),
    };
  };

  const wagging = (place: PropPlace | null, seconds: number) =>
    place &&
    on(place, [1.6, 0.6, -3.6], {
      spin: Math.sin(seconds * 9 + leaves) * 0.32,
    });
  const { holder } = seat;
  return [
    { model: cat.sitting, placeAt: waiting },
    {
      model: cat.tail,
      placeAt: (seconds) => wagging(waiting(seconds), seconds),
    },
    { model: cat.leaping, placeAt: leaping },
    { model: cat.sitting, on: holder, placeAt: sitting },
    {
      model: cat.tail,
      on: holder,
      placeAt: (seconds) => wagging(sitting(seconds), seconds),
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
  return Array.from({ length: 12 }, (_, rank) => {
    const at = 0.1 + rank * 0.19;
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
    frames: FRAMES,
    props: [
      { model: TRAY, placeAt: trayAt },
      { model: CUP, placeAt: (seconds) => cupAt(seconds) },
      { model: CREAM_HEAD, placeAt: creamAt },
      {
        // A hat of foam, once the cat is out
        model: FOAM,
        placeAt: (seconds) => {
          const out = outOfCup(seconds);
          return on(
            cupAt(seconds),
            [0, CUP_HEIGHT + out * (CREAM_RISES - 1.6), -0.4 * out],
            { size: 1 - 0.5 * out, spin: -0.12 * out },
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
        shown: 0.46,
        leaves: GREY_LEAPS,
        lands: GREY_LANDS,
        height: { coming: 15, leaving: 18 },
        turn: -1.2,
        nose: [-0.9, -0.1],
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
        turn: 0.4,
        nose: [0.5, 0.1],
      }),
    ],
    bursts: [
      ...steam(),
      heartsAt(GREY_LANDS, SHOULDER.onStage(GREY_LANDS)),
      heartsAt(BLACK_LANDS, HEAD.onStage(BLACK_LANDS)),
      {
        at: PURRING - 0.2,
        until: 3.35,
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
