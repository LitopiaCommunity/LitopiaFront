import {
  alternate,
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  type Burst,
  PARTICLE_KINDS,
  type ParticleKind,
} from '../../../../characters/animation/particles';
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
import { laugh } from '../../../../characters/animation/toolbox/gestures';
import {
  LAUGHING,
  LIFTING,
} from '../../../../characters/animation/toolbox/poses';
import { arc } from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import {
  backInTheBook,
  BOOK,
  BOOK_TURN,
  fallOf,
  HEAP,
  LEANS,
  onBuilding,
  type Piece,
  TOPPLES,
  towerPiece,
} from './luanyu-collapse';
import {
  BACK_COVER,
  FRONT_COVER,
  HINGE,
  PAGES,
  ROOF,
  SHOP,
  SHOP_HEIGHT,
  STONE_DUST,
  STOREY,
  STOREY_HEIGHT,
  STREET_SIGN,
} from './luanyu-props';

const LIFTED = 0.13;
const WOUND_UP = 0.38;
export const SLAMMED = 0.54;
const OPENED = 0.92;
const SHOP_OUT = 1;
const SMILES = 1.56;
/** Behind his back, then in his face, then faster and faster. */
export const STOREYS_OUT = [1.58, 2.2, 2.54, 2.82, 3.04];
const BENDS_DOWN = 1.96;
/** How long he wonders where the storey comes from, on the screen. */
const WONDERS = 1.5;
/** After a storey comes out, his feet are on the ground again. */
const LANDS = 0.17;
const ROOF_OUT = 3.28;
export const ROOF_ON = 3.72;
/** The lights go on from the bottom to the top, one floor after the other. */
const LIGHTS_ON = ROOF_ON + 0.2;
const LIGHT_STEP = 0.1;
const ALL_LIT = LIGHTS_ON + STOREYS_OUT.length * LIGHT_STEP + 0.06;
const GLANCES = 4.66;
const VOILA = 4.8;
const SIGN_OUT = 4.94;
const RELIEVED = 6.16;

/** Where each floor stands once the tower is whole, then the roof. */
const PIECES: readonly Piece[] = HEAP.map((rest, rank) => ({
  rank,
  at: [0, SHOP_HEIGHT + rank * STOREY_HEIGHT, 0],
  rest,
}));
const LANDINGS = PIECES.map((piece) => fallOf(piece).lands);
/** The first floor hits the ground, then the roof lands on the heap. */
export const CRASHES = Math.min(...LANDINGS);
export const CRASHED = Math.max(...LANDINGS);
const SETTLED = CRASHED + 0.14;
const LOOKS_AT_NOTHING = SETTLED + 0.12;
const LOOKS_AT_US = LOOKS_AT_NOTHING + 0.12;
/** He feels it: he pulls himself back, for nothing. */
const LOSES_IT = LOOKS_AT_US + 0.08;
export const FLAT = LOSES_IT + 0.35;
const LIES = FLAT + 0.2;
/** The heap goes back into the book, the top first. */
const TIDIES = LIES + 0.02;
const TIDY_STEP = 0.045;
const TIDY = 0.26;
export const SHUT = TIDIES + (HEAP.length - 1) * TIDY_STEP + TIDY + 0.06;
/** His hands push the ground, he leaps, he lands on his feet. */
const PUSHES = SHUT + 0.07;
const LEAPS = SHUT + 0.2;
const ON_HIS_FEET = LEAPS + 0.14;
const COMPOSED_AT = ON_HIS_FEET + 0.07;
/** It does not last. */
const SNORTS = COMPOSED_AT + 0.3;
export const LAUGHS = SNORTS + 0.02;
const LAUGH_COUNT = 10;
const LAUGHED = LAUGHS + (LAUGH_COUNT - 1) * 0.12;
const SECONDS = LAUGHED + 0.34;

const TIMING: StoryTiming = {
  beats: [
    { name: 'lifts-the-book', until: 0.24, hold: 0.3 },
    { name: 'winds-up', until: WOUND_UP, hold: 0.1 },
    { name: 'slams-it', until: SLAMMED },
    { name: 'opens-it', until: OPENED },
    { name: 'small-shop', until: 1.4 },
    { name: 'just-as-planned', until: SMILES, hold: 0.4 },
    { name: 'one-more-floor', until: 1.9, hold: 0.3 },
    { name: 'looks-closer', until: BENDS_DOWN, lasts: 0.3 },
    { name: 'where-from', until: STOREYS_OUT[1], lasts: WONDERS },
    { name: 'and-another', until: STOREYS_OUT[1] + LANDS, hold: 0.16 },
    { name: 'it-does-not-stop', until: ROOF_OUT },
    { name: 'roof', until: ROOF_ON },
    { name: 'lights-up', until: ALL_LIT, hold: 0.35 },
    { name: 'someone-is-watching', until: GLANCES, hold: 0.28 },
    { name: 'voila', until: SIGN_OUT, hold: 0.3 },
    { name: 'street-sign', until: 5.4 },
    { name: 'leans', until: LEANS },
    { name: 'did-it-move', until: 6.06 },
    { name: 'it-holds', until: RELIEVED, hold: 0.4 },
    { name: 'tower-falls', until: CRASHED },
    { name: 'dust-settles', until: SETTLED },
    { name: 'leans-on-nothing', until: LOOKS_AT_NOTHING, hold: 0.1 },
    { name: 'looks-at-us', until: LOOKS_AT_US, hold: 0.4 },
    { name: 'falls-too', until: FLAT },
    { name: 'flat-out', until: LIES, hold: 0.4 },
    { name: 'back-in-the-book', until: SHUT },
    { name: 'nothing-happened', until: COMPOSED_AT, hold: 0.4 },
    { name: 'holds-it-in', until: SNORTS },
    { name: 'laughs', until: LAUGHED },
    { name: 'leaves', until: SECONDS },
  ],
};

/** Springs from 0 to 1, goes too far, and settles. */
function boing(seconds: number, at: number): number {
  const since = seconds - at;
  return since <= 0 ? 0 : 1 - Math.exp(-13 * since) * Math.cos(21 * since);
}

function storeyOut(seconds: number, rank: number): number {
  return boing(seconds, STOREYS_OUT[rank]);
}

/** The roof falls on it, and the whole building feels it. */
function squash(seconds: number): number {
  const since = Math.max(0, seconds - ROOF_ON);
  return 1 - 0.2 * Math.exp(-9 * since) * Math.sin(20 * since);
}

function shopSize(seconds: number): number {
  return (
    boing(seconds, SHOP_OUT) *
    (1 - progress(seconds, SHUT - 0.18, SHUT - 0.04, 'drop'))
  );
}

/** The floor of each storey: until it comes out, it waits inside the one below. */
function floorOf(seconds: number, rank: number): number {
  let floor = mix(0.6, SHOP_HEIGHT, storeyOut(seconds, 0));
  for (let below = 1; below <= rank; below++) {
    floor += mix(0.3, STOREY_HEIGHT, storeyOut(seconds, below));
  }
  return floor * squash(seconds);
}

/** Off, then on. */
function lightAt(seconds: number, floor: number): number {
  const at = LIGHTS_ON + floor * LIGHT_STEP;
  return progress(seconds, at, at + 0.06);
}

const falling = PIECES.map(towerPiece);

/** Whole, then in pieces, then back into the book. */
function fallenAt(seconds: number, rank: number): PropPlace {
  const from = TIDIES + (HEAP.length - 1 - rank) * TIDY_STEP;
  return backInTheBook(falling[rank](seconds), seconds, from, from + TIDY);
}

/** The lights of a floor go out when it hits the ground. */
function shadeAt(seconds: number, rank: number): number {
  const lands = LANDINGS[rank];
  return lightAt(seconds, rank) - progress(seconds, lands, lands + 0.05);
}

function storeyAt(seconds: number, rank: number): PropPlace {
  const shade = shadeAt(seconds, rank);
  if (seconds >= LEANS) {
    return { ...fallenAt(seconds, rank), shade };
  }
  const shop = shopSize(seconds);
  return {
    ...onBuilding([0, floorOf(seconds, rank) * shop, 0]),
    size: shop * mix(0.84, 1, storeyOut(seconds, rank)),
    shade,
  };
}

/** Always on the top floor, never through it: it grows there. */
function roofAt(seconds: number): PropPlace {
  const rank = STOREYS_OUT.length;
  const shade = shadeAt(seconds, rank);
  if (seconds >= LEANS) {
    return { ...fallenAt(seconds, rank), shade };
  }
  const shop = shopSize(seconds);
  const top =
    floorOf(seconds, rank - 1) +
    STOREY_HEIGHT * storeyOut(seconds, rank - 1) * squash(seconds);
  return {
    ...onBuilding([0, (top + arc(seconds, ROOF_OUT, ROOF_ON) * 8) * shop, 0]),
    size: shop * progress(seconds, ROOF_OUT, ROOF_OUT + 0.1),
    shade,
  };
}

/** On the wall of the second floor: it falls with it, and stays planted in front of the heap. */
const SIGN: Piece = {
  rank: 1,
  at: [7.6, SHOP_HEIGHT + 7, 6.6],
  rest: { x: 24.5, y: 5.5, z: 14, turn: -0.1, roll: -0.15, spin: 0.3 },
};
const signFalling = towerPiece(SIGN);

function signAt(seconds: number): PropPlace {
  const since = Math.max(0, seconds - SIGN_OUT);
  const place = signFalling(seconds);
  return backInTheBook(
    {
      ...place,
      spin: place.spin! + 0.7 * Math.exp(-5 * since) * Math.sin(26 * since),
      size: boing(seconds, SIGN_OUT),
    },
    seconds,
    TIDIES,
    TIDIES + TIDY,
  );
}

/** On tiptoe before the blow. */
const WIND_UP = 2;

/** Above his head, its cover towards the visitor, then down on the ground. */
function bookAt(seconds: number): PropPlace {
  const down = progress(seconds, WOUND_UP, SLAMMED, 'drop');
  const back = progress(seconds, 0.24, WOUND_UP) * WIND_UP;
  const up = progress(seconds, 0, LIFTED, 'snap');
  return {
    x: mix(5 - back, BOOK[0], down),
    y:
      mix(mix(28, 42.5, up) + back, HINGE, down) +
      arc(seconds, WOUND_UP, SLAMMED) * 5,
    z: mix(2, BOOK[2], down),
    roll: ((1 - down) * Math.PI) / 2,
    turn: mix(-0.15, BOOK_TURN, down),
    size:
      progress(seconds, 0, 0.1, 'snap') -
      progress(seconds, COMPOSED_AT, COMPOSED_AT + 0.2),
  };
}

/** Half a turn around the hinge: it rests on the other cover when the book is shut. */
function coverSpin(seconds: number): number {
  const open =
    progress(seconds, SLAMMED + 0.14, OPENED) -
    progress(seconds, SHUT - 0.14, SHUT, 'drop');
  return Math.PI * (1 - open);
}

const halfway = (from: DrawnPose, to: DrawnPose) =>
  mixPoses(complete(from), complete(to), 0.5);

const BRANDISHED: DrawnPose = {
  ...LIFTING,
  x: -1.5,
  turn: -0.15,
  bend: -0.12,
  head: [-0.25, 0, 0],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
};
const WINDING_UP: DrawnPose = {
  ...BRANDISHED,
  x: -3.5,
  turn: -0.4,
  y: WIND_UP,
  bend: -0.24,
  rightLeg: [-0.15, -0.2],
  leftLeg: [0.15, 0.2],
};
const SLAMMING: DrawnPose = {
  x: -6,
  turn: 0.75,
  bend: 0.85,
  rightArm: [-1.05, 0.1],
  leftArm: [-1.05, -0.1],
  rightLeg: [-0.8, -0.2],
  leftLeg: [0.45, 0.2],
  head: [-0.35, 0, 0],
};
const OPENING: DrawnPose = {
  ...SLAMMING,
  x: -9,
  bend: 0.15,
  turn: 0.45,
  rightArm: [0.4, -0.6],
  leftArm: [-1.1, 1.3],
  rightLeg: [0.2, -0.2],
  leftLeg: [-0.3, 0.2],
};
/** A small shop, just as planned. */
const PLEASED: DrawnPose = {
  x: -9,
  turn: 0.5,
  rightArm: [-0.95, 0.55],
  leftArm: [-0.95, -0.55],
  bend: 0.08,
  head: [0.1, 0.1, 0.14],
  rightLeg: [0, -0.06],
  leftLeg: [0, 0.06],
};

/** To the visitor: that is all he wanted. */
const SMILING: DrawnPose = {
  ...PLEASED,
  turn: 0.25,
  bend: -0.06,
  head: [-0.08, -0.4, -0.16],
};
/** His nose on the new floor: where does it come from? */
const CURIOUS: DrawnPose = {
  x: -11.5,
  turn: 0.8,
  bend: 0.42,
  head: [-0.3, 0.1, 0.2],
  rightArm: [0.3, -0.2],
  leftArm: [0.3, 0.2],
  rightLeg: [0.2, -0.1],
  leftLeg: [-0.25, 0.1],
};

/** Then from the other side, his head tilted the other way. */
const PEERING: DrawnPose = {
  ...CURIOUS,
  bend: 0.6,
  turn: 0.62,
  lean: -0.18,
  head: [-0.42, 0.42, -0.34],
  rightArm: [0.1, -0.35],
};

/** To the visitor, hands open: did you see that? */
const ASKING: DrawnPose = {
  ...CURIOUS,
  turn: 0.5,
  bend: 0.06,
  lean: 0.05,
  head: [-0.05, -0.55, 0.2],
  rightArm: [-0.7, -0.95],
  leftArm: [-0.7, 0.95],
};

/** What he does while he wonders, in seconds on the screen: he is never still for long. */
const WONDERING: readonly { after: number; pose: DrawnPose }[] = [
  // His nose goes down along the wall, then up
  { after: 0.16, pose: { ...CURIOUS, bend: 0.52, head: [-0.08, 0.1, 0.24] } },
  { after: 0.34, pose: { ...CURIOUS, bend: 0.38, head: [-0.45, 0.1, 0.16] } },
  { after: 0.56, pose: PEERING },
  { after: 0.7, pose: { ...PEERING, bend: 0.68, head: [-0.3, 0.42, -0.4] } },
  { after: 0.9, pose: ASKING },
  {
    after: 1.04,
    pose: { ...ASKING, bend: 0, head: [-0.14, -0.55, 0.26] },
  },
  { after: 1.18, pose: { ...ASKING, head: [0, -0.5, 0.14] } },
  // Closer than ever, for the next one
  { after: 1.38, pose: PEERING },
  {
    after: WONDERS,
    pose: { ...PEERING, bend: 0.7, head: [-0.5, 0.42, -0.3] },
  },
];
const wondering = WONDERING.map(({ after, pose }): Keyframe => ({
  at: mix(BENDS_DOWN, STOREYS_OUT[1], after / WONDERS),
  pose,
}));

/** Each storey startles him more than the one before, and he looks higher. */
const STARTLED: readonly { turn: number; up: number; x: number }[] = [
  { turn: 0.55, up: 0.1, x: -11.5 },
  { turn: 0.85, up: 0.3, x: -12.5 },
  { turn: 1.2, up: 0.45, x: -13.5 },
  { turn: 1.8, up: 0.58, x: -14 },
  { turn: 2.35, up: 0.7, x: -14 },
];

function watching({ turn, up, x }: (typeof STARTLED)[number]): DrawnPose {
  return {
    x,
    turn,
    head: [-up, 0, 0],
    bend: -up * 0.3,
    rightArm: [-0.25, -0.3],
    leftArm: [-0.25, 0.3],
    rightLeg: [0.12, -0.12],
    leftLeg: [-0.12, 0.12],
  };
}

function startle(step: (typeof STARTLED)[number], rank: number): Keyframe[] {
  const at = STOREYS_OUT[rank];
  return [
    {
      at: at + 0.08,
      pose: {
        ...watching(step),
        y: 3 + rank * 0.7,
        rightArm: [-0.5, -1.2 - rank * 0.25],
        leftArm: [-0.5, 1.2 + rank * 0.25],
        rightLeg: [0.3, -0.35],
        leftLeg: [-0.3, 0.35],
      },
      ease: 'snap',
    },
    { at: at + LANDS, pose: watching(step), ease: 'drop' },
  ];
}

/** Arms hanging, head right back: so high. */
const DWARFED: DrawnPose = {
  x: -14,
  turn: 2.35,
  head: [-0.85, 0, 0],
  bend: -0.24,
  rightArm: [0.3, -0.12],
  leftArm: [0.3, 0.12],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.1],
};
/** His eyes on the ground floor, before they climb with the lights. */
const LOOKING_DOWN: DrawnPose = {
  ...DWARFED,
  head: [0.1, 0, 0],
  bend: 0.05,
};
/** Someone has seen it all. */
const GLANCING: DrawnPose = {
  ...DWARFED,
  turn: 1.15,
  bend: 0.04,
  head: [0.05, -0.95, 0],
  rightArm: [-0.2, -0.2],
  leftArm: [-0.2, 0.2],
};
/** One foot off the ground: he does not turn like a statue. */
const TURNING_ROUND: DrawnPose = {
  ...halfway(DWARFED, GLANCING),
  y: 1.2,
  rightLeg: [-0.45, -0.15],
};
/** « Voilà »: one hand on the hip, the other one towards the building. */
const PRESENTING: DrawnPose = {
  x: -11,
  turn: -0.1,
  rightArm: [0.25, -0.8],
  leftArm: [-0.35, 1.75],
  rightLeg: [0, -0.12],
  leftLeg: [-0.1, 0.3],
  head: [-0.18, 0.1, -0.14],
  bend: -0.1,
  lean: 0.07,
};
/** All his weight on one hand against the building, one leg in front of the other. */
const LEANING: DrawnPose = {
  x: -9,
  z: 4,
  turn: -0.12,
  lean: -0.34,
  leftArm: [-0.1, 2.35],
  rightArm: [0.25, -0.8],
  leftLeg: [0, 0.1],
  rightLeg: [-0.3, 0.45],
  head: [-0.12, -0.1, 0.3],
};
const DOUBTING: DrawnPose = {
  ...LEANING,
  lean: -0.38,
  head: [-0.3, 0.7, 0],
};
/** Up there too? */
const DOUBTING_MORE: DrawnPose = {
  ...DOUBTING,
  lean: -0.34,
  head: [-0.52, 0.78, 0.08],
};
/** His hand has followed the wall. Behind it the tower goes, and he smiles at the visitor. */
const LEANING_MORE: DrawnPose = { ...LEANING, lean: -0.38 };
/** The ground shakes under him, and he does not see why. */
const SHAKEN: DrawnPose = {
  ...LEANING_MORE,
  y: 1,
  lean: -0.33,
  head: [0.05, -0.1, 0.2],
};
/** His hand is on nothing: only his eyes move. */
const LEANING_ON_NOTHING: DrawnPose = {
  ...LEANING_MORE,
  head: [-0.05, 0.95, 0.1],
};
/** Then to the visitor: oh no. */
const DOOMED: DrawnPose = {
  ...LEANING_MORE,
  lean: -0.4,
  head: [-0.02, 0.05, 0.36],
};
/** Not that way: his free hand goes up, his body goes back. */
const RECOILING: DrawnPose = {
  ...DOOMED,
  lean: -0.33,
  rightArm: [-0.2, -1.7],
  head: [-0.14, 0.05, 0.2],
};
/** Like a plank, and his feet slip away: on his stomach, his cheek on the edge of the book, his face to the visitor. */
const FLAT_OUT: DrawnPose = {
  x: -15,
  y: 2.2,
  z: 9,
  turn: Math.PI / 2,
  lean: -1.5,
  rightArm: [0.15, -0.3],
  leftArm: [-2.9, 0.3],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.15, -1.45, 0],
};
/** The arms still where they were, halfway down. */
const GOING_DOWN: DrawnPose = {
  ...halfway(DOOMED, FLAT_OUT),
  y: 1.5,
  lean: -0.85,
  leftArm: [-0.6, 2.35],
  rightArm: [-0.3, -1.4],
};
/** The book claps next to his ear: both hands on the ground, his knees under him. */
const PUSHING_UP: DrawnPose = {
  x: -13,
  y: 3,
  z: 9,
  turn: 1.25,
  lean: -1.05,
  rightArm: [-0.5, -0.7],
  leftArm: [-1.5, 1.1],
  rightLeg: [-0.9, -0.2],
  leftLeg: [-0.5, 0.3],
  head: [-0.3, -1.1, 0],
};
const SPRINGING_UP: DrawnPose = {
  x: -7,
  y: 7,
  z: 7,
  turn: 0.5,
  lean: -0.45,
  rightArm: [-0.4, -2],
  leftArm: [-0.4, 2],
  rightLeg: [-0.5, -0.3],
  leftLeg: [0.2, 0.3],
  head: [-0.2, -0.4, 0],
};
/** As if nothing had happened. */
const COMPOSED: DrawnPose = {
  x: -4,
  turn: -0.2,
  rightArm: [0.25, -0.8],
  leftArm: [0.25, 0.8],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
  head: [-0.22, 0, 0.12],
  bend: -0.08,
};

/** His lips are shut, his shoulders shake. */
const HOLDING_IT_IN: DrawnPose = {
  ...COMPOSED,
  y: 1.4,
  bend: 0.2,
  rightArm: [-0.1, -0.35],
  leftArm: [-0.1, 0.35],
  head: [0.22, 0, 0.12],
};
/** Bent double, both hands on his stomach. */
const LAUGHING_HARD: DrawnPose = { ...LAUGHING, x: -4, turn: -0.2 };

/** One « HA » at a time, on both sides of his head. Further left, a phone cuts them. */
const HAS: readonly Point[] = [
  [-13, 37, 4],
  [9, 32, 4],
  [-20, 28, 4],
  [18, 28, 4],
];

const FOOT: Point = [BOOK[0] - 1, 3, 9];

/** They fall around the roof: the ready ones leave through the top of the banner. */
const SPARKS: ParticleKind = {
  ...PARTICLE_KINDS.gold,
  life: [0.55, 0.95],
  speed: [14, 34],
};
const CORNICE = HINGE + SHOP_HEIGHT + STOREYS_OUT.length * STOREY_HEIGHT;

/** Each storey throws pages out, a little higher every time. */
const flyingPages: Burst[] = STOREYS_OUT.flatMap((at, rank) => [
  {
    at,
    kind: PAGES,
    count: 3,
    from: [BOOK[0], SHOP_HEIGHT + rank * STOREY_HEIGHT, 8] as const,
    width: 22,
  },
  // Most of them behind: the front must stay in sight
  {
    at,
    kind: PAGES,
    count: 4,
    from: [BOOK[0], SHOP_HEIGHT + rank * STOREY_HEIGHT, -12] as const,
    width: 26,
  },
]);

/**
 * On 30 June 2023, he shows his shop at the spawn of Season 7: L'Hausse Manient sells enchanted books, in a
 * Haussmann building of a hundred blocks high. NoeXWolf: « c'est pas un shop c'est un grate-ciel ». Fiches c296
 * and s7-l-hausse-manient; the blue sign is for the districts of the spawn, that he draws on the same day.
 * Invented for the gag: the tower that falls under his hand, his own fall, and his laugh. The real one still stands.
 */
export const STORY: CharacterStory = {
  aura: 'rune',
  animation: {
    caption:
      'Sa librairie de cent blocs\u00a0: «\u00a0un grate-ciel\u00a0», 2023',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: [
      { at: 0, pose: {} },
      { at: LIFTED, pose: { ...BRANDISHED, y: 2.5 }, ease: 'snap' },
      { at: 0.24, pose: BRANDISHED },
      { at: WOUND_UP, pose: WINDING_UP },
      { at: SLAMMED, pose: SLAMMING, ease: 'drop' },
      // The blow throws him back
      { at: SLAMMED + 0.06, pose: { ...SLAMMING, x: -7.5, y: 1.5 } },
      { at: SLAMMED + 0.14, pose: { ...SLAMMING, x: -9 }, ease: 'drop' },
      { at: OPENED - 0.06, pose: OPENING, ease: 'snap' },
      { at: SHOP_OUT, pose: OPENING },
      { at: SHOP_OUT + 0.14, pose: PLEASED },
      { at: 1.27, pose: { ...PLEASED, head: [0.38, 0.1, 0.14] } },
      { at: 1.4, pose: PLEASED },
      { at: SMILES, pose: SMILING },
      { at: STOREYS_OUT[0], pose: SMILING },
      ...startle(STARTLED[0], 0),
      { at: 1.9, pose: watching(STARTLED[0]) },
      { at: BENDS_DOWN, pose: CURIOUS },
      ...wondering,
      ...STARTLED.slice(1).flatMap((step, rank): Keyframe[] => [
        ...startle(step, rank + 1),
        // He never jumps before the next one is out
        { at: STOREYS_OUT[rank + 2] ?? ROOF_OUT, pose: watching(step) },
      ]),
      // His eyes follow the roof up
      { at: ROOF_OUT + 0.08, pose: { ...DWARFED, head: [-0.6, 0, 0] } },
      { at: ROOF_OUT + 0.26, pose: DWARFED },
      { at: ROOF_ON, pose: DWARFED },
      { at: ROOF_ON + 0.08, pose: { ...DWARFED, y: 2.5 } },
      { at: ROOF_ON + 0.18, pose: LOOKING_DOWN, ease: 'drop' },
      { at: ALL_LIT, pose: DWARFED },
      { at: mix(ALL_LIT, GLANCES, 0.5), pose: TURNING_ROUND },
      { at: GLANCES, pose: GLANCING, ease: 'drop' },
      { at: VOILA - 0.02, pose: { ...PRESENTING, y: 2 } },
      { at: VOILA + 0.08, pose: PRESENTING, ease: 'drop' },
      { at: SIGN_OUT, pose: PRESENTING },
      // What is that sign now? Voilà all the same
      {
        at: SIGN_OUT + 0.12,
        pose: { ...PRESENTING, head: [0, 0.75, 0] },
        ease: 'snap',
      },
      { at: 5.24, pose: { ...PRESENTING, head: [0, 0.75, 0] } },
      { at: 5.4, pose: PRESENTING },
      // One small step
      { at: 5.51, pose: { ...halfway(PRESENTING, LEANING), y: 1.2 } },
      { at: LEANS, pose: LEANING, ease: 'drop' },
      // It moves: one look, then nothing happened
      { at: LEANS + 0.12, pose: DOUBTING, ease: 'snap' },
      { at: LEANS + 0.2, pose: DOUBTING },
      { at: LEANS + 0.29, pose: DOUBTING_MORE, ease: 'snap' },
      { at: 6.06, pose: { ...DOUBTING, head: [-0.4, 0.6, 0.04] } },
      { at: RELIEVED, pose: LEANING },
      { at: TOPPLES, pose: LEANING },
      { at: TOPPLES + 0.3, pose: LEANING_MORE },
      { at: CRASHES, pose: LEANING_MORE },
      { at: CRASHES + 0.07, pose: SHAKEN },
      { at: CRASHES + 0.16, pose: LEANING_MORE, ease: 'drop' },
      { at: SETTLED, pose: LEANING_MORE },
      { at: LOOKS_AT_NOTHING, pose: LEANING_ON_NOTHING },
      { at: LOOKS_AT_US, pose: DOOMED },
      { at: LOSES_IT, pose: RECOILING },
      { at: mix(LOSES_IT, FLAT, 0.6), pose: GOING_DOWN, ease: 'drop' },
      { at: FLAT, pose: FLAT_OUT, ease: 'linear' },
      { at: FLAT + 0.08, pose: { ...FLAT_OUT, y: 4.4, lean: -1.42 } },
      { at: FLAT + 0.16, pose: FLAT_OUT, ease: 'drop' },
      { at: SHUT, pose: FLAT_OUT },
      { at: PUSHES, pose: PUSHING_UP },
      { at: LEAPS, pose: SPRINGING_UP },
      { at: ON_HIS_FEET, pose: COMPOSED, ease: 'drop' },
      { at: COMPOSED_AT, pose: COMPOSED },
      ...alternate([HOLDING_IT_IN, COMPOSED], {
        from: COMPOSED_AT + 0.075,
        step: 0.075,
        count: 4,
      }),
      ...laugh(LAUGHS, { count: LAUGH_COUNT, pose: LAUGHING_HARD }),
      { at: SECONDS, pose: COMPOSED },
    ],
    props: [
      { model: BACK_COVER, placeAt: bookAt },
      {
        model: FRONT_COVER,
        placeAt: (seconds) => ({
          ...bookAt(seconds),
          spin: coverSpin(seconds),
        }),
      },
      {
        model: SHOP,
        placeAt: (seconds) => ({
          ...onBuilding([0, 0, 0]),
          size: shopSize(seconds),
        }),
      },
      ...STOREYS_OUT.map((_, rank) => ({
        model: STOREY,
        placeAt: (seconds: number) => storeyAt(seconds, rank),
      })),
      { model: ROOF, placeAt: roofAt },
      { model: STREET_SIGN, placeAt: signAt },
    ],
    bursts: [
      { at: SLAMMED, kind: 'dust', count: 10, from: FOOT, width: 26 },
      {
        at: SLAMMED + 0.18,
        until: SHOP_OUT + 0.15,
        kind: 'rune',
        count: 14,
        from: [BOOK[0], 6, -9],
        width: 26,
      },
      ...flyingPages,
      {
        at: ROOF_ON,
        kind: SPARKS,
        count: 14,
        from: [BOOK[0], CORNICE, -9],
        width: 28,
      },
      {
        at: ROOF_ON,
        kind: SPARKS,
        count: 6,
        from: [BOOK[0], CORNICE, 8],
        width: 28,
      },
      // It is stone: it comes down in a cloud
      {
        at: CRASHES,
        until: CRASHED,
        kind: STONE_DUST,
        count: 16,
        from: [33, 3, 9],
        width: 26,
      },
      {
        at: CRASHED,
        kind: STONE_DUST,
        count: 5,
        from: [36, 2, 16],
        width: 18,
      },
      { at: FLAT, kind: 'dust', count: 6, from: [-5, 1, 13], width: 18 },
      { at: SHUT, kind: PAGES, count: 6, from: [12, 4, 6], width: 14 },
      { at: SHUT, kind: 'dust', count: 4, from: [10, 1, 9], width: 18 },
      ...HAS.map((from, rank) => ({
        at: LAUGHS + 0.05 + rank * 0.22,
        kind: 'laugh' as const,
        count: 1,
        from,
        width: 0,
      })),
    ],
    shocks: [SLAMMED, ROOF_ON, CRASHES, CRASHED, FLAT],
  },
};
