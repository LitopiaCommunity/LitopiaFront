import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import type { Burst } from '../../../../characters/animation/particles';
import {
  type DrawnPose,
  mirrored,
  mix,
} from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  CHEERING,
  CROUCHED,
} from '../../../../characters/animation/toolbox/poses';
import {
  arc,
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { type BirdPose, chicken } from './rehark-bird';
import {
  DRIFTING_FEATHERS,
  EGG,
  FEATHERS,
  PARTY,
  PO,
  TROPHY,
  YO,
} from './rehark-props';

/** He sulks: the visitor has the time to see whom it falls on. */
const SULKS = 0.2;
const FALLING_TIME = 0.24;
/** The first chicken lands on his hood. */
export const POF = SULKS + FALLING_TIME;
const SQUASHED_AT = POF + 0.07;
/** Something is sitting on his head. */
const UPRIGHT = POF + 0.3;
/** It bends down to look at him; then only, he looks up. */
const LEANT_OVER = UPRIGHT + 0.26;
const FACE_TO_FACE = LEANT_OVER + 0.18;
/** It tilts its head, and he tilts his. */
const IT_TILTS = FACE_TO_FACE + 0.14;
const HE_TILTS = IT_TILTS + 0.16;
/** The three others, one after the other: each one falls once he has looked at the one before. */
const GLANCE = 0.1;
export const LANDINGS = [0, 1, 2].map(
  (rank) => HE_TILTS + FALLING_TIME + rank * (FALLING_TIME + GLANCE),
);
const glancedAt = (guest: number) => LANDINGS[guest] + GLANCE;
/** All of them look at him, and he looks at the visitor. */
const SURROUNDED = glancedAt(2) + 0.18;
export const READY = SURROUNDED + 0.18;
const TOP = READY + 0.22;
export const LANDED = TOP + 0.2;
const BEAT = 0.27;
/** Five steps, then all of them peck. */
const STEPS = 5;
const PECK = LANDED + STEPS * BEAT;
const PECKED = PECK + 0.2;
/** All of them are gone, in a cloud of feathers. */
const PARTY_OVER = PECKED + 0.24;
/** Did anybody see that? */
const LEFT_CHECKED = PARTY_OVER + 0.16;
const RIGHT_CHECKED = LEFT_CHECKED + 0.2;
const NOTHING_HAPPENED = RIGHT_CHECKED + 0.16;
/** On his head, it squats and pushes: once for nothing, then for good. */
const FIRST_PUSH = NOTHING_HAPPENED + 0.15;
const BREATHES_IN = FIRST_PUSH + 0.13;
export const LAID = NOTHING_HAPPENED + 0.62;
/** On the edge of his hood, it hesitates: twice towards the void, further each time. */
export const ON_THE_EDGE = LAID + 0.14;
const SWING = 0.26;
export const TIPPED = ON_THE_EDGE + 2 * SWING;
export const CAUGHT = TIPPED + 0.2;
const WEIGHED = CAUGHT + 0.16;
/** It bends over to see what it has done. */
const ADMIRED = WEIGHED + 0.26;
const SECONDS = ADMIRED + 0.3;

const SIDEWAYS = -0.62;

/** Arms crossed, chin down: nothing amuses him. */
const GRUMPY: DrawnPose = {
  rightArm: [-1.2, 0.85],
  leftArm: [-0.85, -0.85],
  rightLeg: [0, -0.14],
  leftLeg: [0, 0.14],
  head: [0.16, 0.1, 0],
  turn: SIDEWAYS,
};
/** Hmph: chin up, away from the visitor. */
const SULKING: DrawnPose = {
  ...GRUMPY,
  head: [-0.12, 0.42, 0.06],
  bend: -0.05,
};
const SQUASHED: DrawnPose = {
  ...GRUMPY,
  rightLeg: [-0.62, -0.34],
  leftLeg: [0.5, 0.34],
  bend: 0.2,
  head: [0.36, 0, 0.1],
};
/** His nose against its beak. Not quite from the side: from there, a tilted head looks like a raised one. */
const LOOKING_UP: DrawnPose = {
  ...GRUMPY,
  turn: -0.7,
  head: [-0.4, 0, 0],
  bend: -0.05,
};
/** As the chicken does: who are you? To the same side, and turned towards the visitor, who must see it. */
const TILTING: DrawnPose = {
  ...LOOKING_UP,
  turn: -0.45,
  head: [-0.25, 0, 0.42],
  lean: 0.05,
};
const GLANCE_LEFT: DrawnPose = {
  ...GRUMPY,
  turn: 0,
  head: [0.2, -0.8, 0.08],
  y: 0.8,
};
const GLANCE_RIGHT: DrawnPose = {
  ...GRUMPY,
  turn: 0,
  head: [0.2, 0.8, -0.08],
  y: 0.8,
};
const GLANCE_DOWN: DrawnPose = {
  ...GRUMPY,
  turn: 0,
  bend: 0.14,
  head: [0.5, 0.1, 0],
};
/** Four chickens, and no way out: a long look at the visitor. */
const DEADPAN: DrawnPose = {
  ...GRUMPY,
  turn: 0,
  bend: -0.04,
  head: [0.02, 0, 0],
};
const WOUND_UP: DrawnPose = { ...CROUCHED, head: [0.3, 0, 0] };
const POYO: DrawnPose = {
  ...CHEERING,
  rightLeg: [0, -0.62],
  leftLeg: [0, 0.62],
  y: 9,
};
const TOUCHDOWN: DrawnPose = {
  rightArm: [0.3, -0.45],
  leftArm: [0.3, 0.45],
  rightLeg: [0, -0.4],
  leftLeg: [0, 0.4],
  bend: 0.25,
};
/** From one foot to the other, elbows up. */
const WINGS_UP: DrawnPose = {
  rightArm: [0.25, -1.75],
  leftArm: [0.25, 1.75],
  rightLeg: [-0.75, -0.35],
  leftLeg: [0, 0.12],
  head: [-0.1, 0.25, 0.22],
  lean: -0.16,
  bend: -0.05,
  y: 2,
};
const WINGS_DOWN: DrawnPose = {
  rightArm: [0.3, -0.5],
  leftArm: [0.3, 0.5],
  rightLeg: [0, -0.28],
  leftLeg: [0, 0.28],
  head: [0.1, 0, 0],
  bend: 0.16,
};
const DRAWN_BACK: DrawnPose = {
  ...WINGS_UP,
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
  lean: 0,
  turn: -0.75,
  bend: -0.2,
  head: [-0.35, 0, 0],
};
const PECKING: DrawnPose = {
  rightArm: [1, -0.7],
  leftArm: [1, 0.7],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.3],
  turn: -0.75,
  bend: 0.62,
  head: [0.45, 0, 0],
};
/** As if nothing had happened, eyes on the visitor. */
const INNOCENT: DrawnPose = { ...GRUMPY, turn: -0.2, head: [0.12, 0, 0] };
/** Only his head moves: to the left of the screen, then to the right. */
const CHECKING_LEFT: DrawnPose = { ...INNOCENT, head: [0.12, -0.75, 0] };
const CHECKING_RIGHT: DrawnPose = { ...INNOCENT, head: [0.12, 0.85, 0] };
/** It pushes, right above him: his head sinks into his shoulders, then comes back when the egg is out. */
const STRAINING: DrawnPose = { ...INNOCENT, bend: 0.1, head: [0.28, 0, 0] };
const PRESSED: DrawnPose = { ...INNOCENT, bend: 0.15, head: [0.36, 0, 0] };
const RELIEVED: DrawnPose = {
  ...INNOCENT,
  y: 0.8,
  bend: -0.03,
  head: [0.02, 0, 0],
};
/** He does not even look. */
const CATCHING: DrawnPose = {
  ...INNOCENT,
  rightArm: [-0.75, -1.05],
};

function danced(beat: number): Keyframe[] {
  const from = LANDED + beat * BEAT;
  const up = beat % 2 === 0 ? WINGS_UP : mirrored(WINGS_UP);
  return [
    { at: from + 0.13, pose: up, ease: 'snap' },
    { at: from + BEAT, pose: WINGS_DOWN },
  ];
}

const FRAMES: Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.11, pose: GRUMPY, ease: 'snap' },
  { at: SULKS, pose: SULKING },
  { at: POF, pose: SULKING },
  { at: SQUASHED_AT, pose: SQUASHED, ease: 'snap' },
  { at: POF + 0.2, pose: { ...GRUMPY, y: 1.2 } },
  { at: UPRIGHT, pose: GRUMPY },
  { at: LEANT_OVER, pose: GRUMPY },
  { at: FACE_TO_FACE, pose: LOOKING_UP },
  { at: IT_TILTS, pose: LOOKING_UP },
  { at: HE_TILTS, pose: TILTING },
  { at: LANDINGS[0], pose: TILTING },
  { at: glancedAt(0), pose: GLANCE_LEFT, ease: 'snap' },
  { at: LANDINGS[1], pose: GLANCE_LEFT },
  { at: glancedAt(1), pose: GLANCE_RIGHT, ease: 'snap' },
  { at: LANDINGS[2], pose: GLANCE_RIGHT },
  { at: glancedAt(2), pose: GLANCE_DOWN, ease: 'snap' },
  { at: SURROUNDED, pose: DEADPAN },
  { at: READY, pose: WOUND_UP },
  { at: TOP, pose: POYO, ease: 'snap' },
  { at: LANDED, pose: TOUCHDOWN, ease: 'drop' },
  ...Array.from({ length: STEPS }, (_, step) => danced(step)).flat(),
  { at: PECK + 0.09, pose: DRAWN_BACK, ease: 'snap' },
  { at: PECK + 0.18, pose: PECKING, ease: 'drop' },
  { at: PECKED + 0.06, pose: PECKING },
  { at: PECKED + 0.2, pose: INNOCENT, ease: 'snap' },
  { at: PARTY_OVER, pose: INNOCENT },
  { at: LEFT_CHECKED, pose: CHECKING_LEFT },
  { at: RIGHT_CHECKED, pose: CHECKING_RIGHT },
  { at: NOTHING_HAPPENED, pose: INNOCENT },
  { at: FIRST_PUSH, pose: STRAINING },
  { at: BREATHES_IN, pose: INNOCENT },
  { at: LAID - 0.06, pose: PRESSED },
  { at: LAID + 0.06, pose: RELIEVED, ease: 'snap' },
  { at: ON_THE_EDGE + 0.04, pose: INNOCENT },
  { at: CAUGHT - 0.22, pose: INNOCENT },
  { at: CAUGHT - 0.08, pose: CATCHING, ease: 'snap' },
  { at: CAUGHT, pose: CATCHING },
  {
    at: CAUGHT + 0.06,
    pose: { ...CATCHING, rightArm: [-0.72, -0.88], lean: 0.035 },
  },
  { at: WEIGHED, pose: CATCHING },
  { at: SECONDS, pose: CATCHING },
];

/** What all the chickens do together, from the crouch to the last peck. */
function partying(seconds: number): Omit<BirdPose, 'x' | 'z'> {
  const crouched = pulse(seconds, READY, 0.16);
  const jumping = arc(seconds, READY, LANDED);
  const pecking = pulse(seconds, PECKED, 0.13);
  const isDancing = seconds > LANDED && seconds < PECK;
  const beat = (seconds - LANDED) / BEAT;
  const step = isDancing ? Math.abs(Math.sin(beat * Math.PI)) : 0;
  return {
    y: jumping * 9 + step * 2,
    lean: crouched * 0.3 + pecking * 0.45 - jumping * 0.15,
    nod: crouched * 0.3 + pecking * 0.75,
    sway: step * (Math.floor(beat) % 2 === 0 ? -0.2 : 0.2),
    flap: jumping * 1.9 + step * 1.5 + pecking * 0.5,
  };
}

/**
 * How a chicken looks around: its head stays, then jerks to the other side. Not while it stares at him, nor during
 * the silence and the party.
 */
function fidgeting(seconds: number, onScreen: number, phase = 0): number {
  const isQuiet =
    progress(seconds, UPRIGHT, UPRIGHT + 0.06) -
    progress(seconds, glancedAt(0) - 0.06, glancedAt(0)) +
    progress(seconds, LANDINGS[2], glancedAt(2)) -
    progress(seconds, PARTY_OVER - 0.06, PARTY_OVER);
  return (1 - isQuiet) * Math.tanh(5 * Math.sin(onScreen * 6.5 + phase));
}

/** Out of the picture, above him. */
const SKY = 40;

/** On his hood until the very end. */
function perched(seconds: number, onScreen = seconds): BirdPose | null {
  const { y, lean = 0, nod = 0, sway, flap = 0 } = partying(seconds);
  const falling = 1 - progress(seconds, SULKS, POF, 'drop');
  const curious =
    progress(seconds, UPRIGHT, LEANT_OVER) -
    progress(seconds, LANDINGS[0], LANDINGS[0] + 0.12);
  const wondering =
    progress(seconds, FACE_TO_FACE, IT_TILTS, 'snap') -
    progress(seconds, LANDINGS[0], LANDINGS[0] + 0.12);
  const pushing =
    0.7 * pulse(seconds, FIRST_PUSH, 0.14) +
    progress(seconds, BREATHES_IN, LAID - 0.1) -
    progress(seconds, LAID - 0.06, LAID);
  const laying = pulse(seconds, LAID + 0.04, 0.13);
  // The second time that the egg leans out, it sees it
  const worried = progress(
    seconds,
    ON_THE_EDGE + SWING,
    ON_THE_EDGE + SWING + 0.08,
    'snap',
  );
  const admiring = progress(seconds, WEIGHED, ADMIRED);
  const bounce = pulse(seconds, POF + 0.17, 0.1);
  return {
    x: 0,
    // He already carries it up: it only flies a little higher
    y:
      -1 +
      falling * SKY +
      bounce * 1.6 +
      y * 0.3 +
      laying * 3 +
      pushing * (0.5 * Math.sin(onScreen * 45) - 1.3),
    z: -0.5 + curious * 2.6,
    lean: lean * 0.6 + curious * 0.5 - pushing * 0.18,
    nod: nod + curious * 1.2 + pushing * 0.35 + admiring * 0.55,
    tilt: wondering * 0.6 + fidgeting(seconds, onScreen) * 0.14,
    turn: worried * -0.4 - admiring * 0.35,
    sway: (sway ?? 0) + pushing * 0.17 * Math.sin(onScreen * 38),
    flap:
      flap +
      falling * (1.3 + 0.5 * Math.sin(onScreen * 55)) +
      bounce * 1.2 +
      pushing * 0.65 +
      laying * 1.3,
    size: sizeBetween(seconds, SULKS - 0.06, SECONDS - 0.06),
  };
}

/** Next to him, from its landing until the end of the party. */
function invited(
  lands: number,
  {
    x,
    z,
    turn,
    height,
  }: { x: number; z: number; turn: number; height: number },
) {
  return (seconds: number, onScreen = seconds): BirdPose | null => {
    const { y, flap = 0, ...dance } = partying(seconds);
    const falling = 1 - progress(seconds, lands - FALLING_TIME, lands, 'drop');
    const bounce = pulse(seconds, lands + 0.1, 0.09);
    return {
      ...dance,
      x,
      y: y + falling * height + bounce * 1.5,
      z,
      turn: turn * (1 - progress(seconds, READY - 0.1, READY)),
      flap: flap + falling * (1.4 + 0.5 * Math.sin(onScreen * 55)) + bounce,
      size: 1.08 * sizeBetween(seconds, lands - FALLING_TIME, PARTY_OVER),
    };
  };
}

const LEFT_GUEST = { x: -16, z: 4, turn: 0.7, height: 26 };
const RIGHT_GUEST = { x: 17, z: 3, turn: -0.7, height: 26 };
/** From lower than the others: it must not hide his face. */
const FRONT_GUEST = { x: 5, z: 11, turn: -2.6, height: 11 };

/** mathemathique, who led the fight, on both sides as on the walls of the room: he nods in time. */
function trophy(side: -1 | 1): PropTrack {
  return {
    model: TROPHY,
    placeAt: (seconds) => {
      const { y, sway = 0 } = partying(seconds);
      const rising = progress(seconds, READY + 0.06, TOP, 'snap');
      return {
        x: side * mix(8, 20.5, rising),
        y: mix(18, 27, rising) + y * 0.15,
        z: -7,
        turn: side * -0.22,
        spin: side * Math.abs(sway) * 1.1,
        size: sizeBetween(seconds, READY + 0.04, PARTY_OVER),
      };
    },
  };
}

/** From under the chicken to the edge of the hood, then into his hand. */
const UNDER_IT = { x: -2, y: 34.5, z: 2 };
const EDGE = { x: -5.6, y: 34.2, z: 3.6 };
const HIS_HAND = { x: -13.5, y: 22.5, z: 5 };

function eggAt(seconds: number) {
  const rolled = progress(seconds, LAID, ON_THE_EDGE);
  const flown = progress(seconds, TIPPED, CAUGHT, 'linear');
  const teetering =
    progress(seconds, ON_THE_EDGE - 0.04, ON_THE_EDGE) *
    (1 - progress(seconds, TIPPED - 0.04, TIPPED));
  const rocking =
    teetering *
    mix(0.6, 1.3, progress(seconds, ON_THE_EDGE, TIPPED, 'linear')) *
    Math.sin(((seconds - ON_THE_EDGE) / SWING) * 2 * Math.PI);
  const bounce = pulse(seconds, CAUGHT + 0.08, 0.08);
  return {
    x: mix(mix(UNDER_IT.x, EDGE.x, rolled), HIS_HAND.x, flown) - rocking * 1.4,
    y:
      mix(mix(UNDER_IT.y, EDGE.y, rolled), HIS_HAND.y, flown * flown) +
      bounce * 1.6,
    z: mix(mix(UNDER_IT.z, EDGE.z, rolled), HIS_HAND.z, flown),
    spin: rolled * 2 * Math.PI + rocking * 0.6 + flown * 2 * Math.PI,
    size: sizeBetween(seconds, LAID - 0.06, SECONDS - 0.06),
  };
}

const puff = (at: number, from: Burst['from'], count: number): Burst => ({
  at,
  kind: FEATHERS,
  count,
  from,
  width: 7,
});
/**
 * The two heads sing the whole word in turn. The left one starts: on a phone, the label covers what is above the
 * other one.
 */
const sung = (at: number, side: -1 | 1): Burst[] =>
  [PO, YO].map((kind, rank) => ({
    at: at + rank * 0.08,
    kind,
    count: 1,
    from: [side * 18 + (rank - 0.5) * 10, 44, 0],
    width: 0,
  }));

/** All that is still is the joke: he sulks, they stare, nobody moves. All that moves is quick. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'sulks', until: SULKS, hold: 0.25 },
    { name: 'chicken-falls', until: SQUASHED_AT, hold: 0.1 },
    { name: 'something-up-there', until: UPRIGHT, hold: 0.25 },
    { name: 'it-leans-over', until: LEANT_OVER },
    { name: 'nose-to-beak', until: FACE_TO_FACE, hold: 0.2 },
    { name: 'it-tilts', until: IT_TILTS, hold: 0.15 },
    { name: 'he-tilts', until: HE_TILTS, hold: 0.35 },
    { name: 'a-second-one', until: glancedAt(0), hold: 0.25 },
    { name: 'a-third-one', until: glancedAt(1), hold: 0.1 },
    { name: 'a-fourth-one', until: glancedAt(2), hold: 0.12 },
    { name: 'silence', until: SURROUNDED, hold: 0.4 },
    { name: 'crouches', until: READY, hold: 0.1 },
    { name: 'poyo', until: LANDED },
    { name: 'party', until: PECK },
    { name: 'pecks', until: PECKED, hold: 0.1 },
    { name: 'as-if-nothing', until: PARTY_OVER, hold: 0.25 },
    { name: 'checks-left', until: LEFT_CHECKED, hold: 0.32 },
    { name: 'checks-right', until: RIGHT_CHECKED, hold: 0.25 },
    { name: 'nobody-saw', until: NOTHING_HAPPENED, hold: 0.35 },
    { name: 'pushes', until: LAID - 0.06, lasts: 1 },
    { name: 'lays', until: ON_THE_EDGE },
    { name: 'egg-teeters', until: TIPPED, lasts: 0.8 },
    { name: 'catches', until: CAUGHT },
    { name: 'did-not-look', until: WEIGHED, hold: 0.4 },
    { name: 'it-admires', until: ADMIRED, hold: 0.35 },
    { name: 'leaves', until: SECONDS },
  ],
};

/**
 * On 9 July 2019, the evening when thirteen players beat the Ender Dragon, SuperNovaad throws « la méga fête de
 * RehArk après le dragon »: a room of stone full of chickens. The day after, RehArk gives it its name:
 * « POYO PARTY !!! », fiche c080. The darkest hood of Litopia, and chickens.
 *
 * The heads on the walls are those of mathemathique, who had called everyone to the fight (fiche j19): both photos
 * of the room show them. The fiche says « têtes de RehArk », which is wrong.
 */
export const STORY: CharacterStory = {
  aura: DRIFTING_FEATHERS,
  animation: {
    caption: 'La « POYO PARTY !!! » de RehArk, juillet 2019',
    seconds: SECONDS,
    zoom: 1,
    frames: FRAMES,
    timing: TIMING,
    props: [
      ...chicken(perched, 'head'),
      ...chicken(invited(LANDINGS[0], LEFT_GUEST)),
      ...chicken(invited(LANDINGS[1], RIGHT_GUEST)),
      ...chicken(invited(LANDINGS[2], FRONT_GUEST)),
      trophy(-1),
      trophy(1),
      { model: EGG, placeAt: eggAt },
    ],
    bursts: [
      puff(POF, [0, 35, 4], 6),
      puff(LANDINGS[0], [LEFT_GUEST.x, 4, 8], 4),
      puff(LANDINGS[1], [RIGHT_GUEST.x, 4, 8], 4),
      puff(LANDINGS[2], [FRONT_GUEST.x, 3, 14], 4),
      {
        at: TOP - 0.08,
        kind: FEATHERS,
        count: 16,
        from: [0, 18, -8],
        width: 34,
      },
      { at: TOP - 0.08, kind: PARTY, count: 12, from: [0, 16, -8], width: 20 },
      ...sung(TOP, -1),
      ...sung(LANDED + BEAT * 1.4, 1),
      ...sung(LANDED + BEAT * 3.2, -1),
      puff(PECKED + 0.08, [LEFT_GUEST.x, 5, 6], 5),
      puff(PECKED + 0.08, [RIGHT_GUEST.x, 5, 6], 5),
      puff(PECKED + 0.08, [FRONT_GUEST.x, 4, 12], 4),
      puff(PECKED + 0.08, [-20.5, 27, -4], 3),
      puff(PECKED + 0.08, [20.5, 27, -4], 3),
      puff(LAID, [-2, 35, 2], 3),
      puff(SECONDS - 0.28, [0, 37, 2], 4),
    ],
    shocks: [POF, LANDED],
  },
};
