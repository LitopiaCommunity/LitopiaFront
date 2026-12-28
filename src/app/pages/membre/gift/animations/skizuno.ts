import {
  alternate,
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  AT_REST,
  type DrawnPose,
  mix,
} from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import {
  type Footfall,
  pivot,
  plantedWalk,
} from '../../../../characters/animation/toolbox/steps';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  afloat,
  ASKS,
  CATCH,
  CAUGHT,
  CLINK,
  DANIEL,
  DOCKED,
  DRINK,
  drunk,
  GUESTS_ON_BOARD,
  heldBy,
  HIDES,
  NO_HELP,
  PIERRICK,
  SERVED,
  TIPS,
  TOAST,
  TOSS,
} from './skizuno-guests';
import { EXCLAMATION, GLASS, GRENADINE_DROPS, TRAY } from './skizuno-props';

/** His hand is down again, and flat. */
const TRAY_COMES = 1.66;
export const PRESENTS = 1.9;
const CHEERS = CLINK + 0.02;
const STARES = CAUGHT + 0.14;
const GLANCES = STARES + 0.14;
const WEIGHED = ASKS - 0.16;
/** Two small moves of the chin. */
const NOD = 0.13;
const ASKED = ASKS + 4 * NOD;
/** These two will not help: back to the visitor, who is still there. Then he has it. */
const LOOKS_UP = NO_HELP + 0.14;
const STILL_THERE = LOOKS_UP + 0.18;
const HAS_IT = STILL_THERE + 0.14;
export const DENIED = HIDES + 1.34;
const PEEPS = DENIED + 0.4;
const FACES = PEEPS + 0.58;
const SHRUGS = FACES + 0.44;
export const STROLLS = SHRUGS + 0.62;
/** He has all his time: one step is slow enough for one to follow the foot. */
export const STEP = 0.46;
export const WALKS = STROLLS + 0.32;
export const ARRIVES = WALKS + 3 * STEP;
const FACES_AGAIN = ARRIVES + 0.32;
/** The stage blends the end of a story into his rest: he has turned round before that. */
const SECONDS = FACES_AGAIN + 0.28;

/** The host is on the left, his guests on the right. */
const X = -9;
const FAR = -13;

const HAILING: DrawnPose = {
  x: X,
  turn: 0.3,
  rightArm: [0, -2.75],
  leftArm: [-0.5, 0.75],
  lean: -0.12,
  head: [-0.15, 0.3, 0.1],
  leftLeg: [0, 0.2],
  rightLeg: [0, -0.2],
};
/** Bent like a butler, the tray under their noses. */
const SERVING: DrawnPose = {
  x: X,
  turn: 0.6,
  rightArm: [-1.4, 0.35],
  leftArm: [0.9, -0.2],
  bend: 0.42,
  head: [-0.3, -0.25, 0],
  rightLeg: [-0.25, 0],
  leftLeg: [0.25, 0],
};
const TOASTING: DrawnPose = {
  x: X + 5,
  turn: 0.6,
  rightArm: [-1.95, 0.6],
  leftArm: [0.3, 0.9],
  lean: -0.2,
  bend: 0.1,
  head: [-0.25, -0.25, 0],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
};
const DRINKING: DrawnPose = {
  x: X,
  turn: 0.6,
  rightArm: [-1.75, 0.35],
  leftArm: [0.2, 0.75],
  bend: -0.24,
  head: [-0.45, -0.25, 0],
};
/** His glass is still in the air: only his head has moved. */
const FROZEN: DrawnPose = {
  ...DRINKING,
  rightArm: [-1.45, 0.1],
  bend: 0,
  head: [0.05, -0.65, 0],
};
const HIDING: DrawnPose = {
  x: (X + FAR) / 2,
  y: 1.5,
  turn: 0,
  rightArm: [1.3, 0.3],
  leftArm: [0.3, 0.4],
  bend: 0.12,
  head: [0, 0, 0],
  rightLeg: [0, -0.45],
  leftLeg: [0, 0.2],
};
/** Not his doing: both hands open. */
const DENYING: DrawnPose = {
  x: FAR,
  turn: 0,
  rightArm: [-0.55, -1.1],
  leftArm: [-0.55, 1.1],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  bend: 0.06,
};
const no = (left: number): DrawnPose => ({
  ...DENYING,
  rightArm: [-0.6, -0.95 + left * 0.4],
  leftArm: [-0.6, 0.95 + left * 0.4],
  lean: left * 0.06,
  head: [-0.05, left, 0],
});

/** Three gulps: a little more thrown back each time. */
const GULPING: DrawnPose = {
  ...DRINKING,
  bend: -0.32,
  head: [-0.56, -0.25, 0],
};
/** The proof is in his hand. */
const GLANCING: DrawnPose = {
  ...FROZEN,
  rightArm: [-1.4, 0.1],
  bend: 0.12,
  head: [0.42, -0.05, 0.08],
};
/** He lifts it a little: how does one get rid of that? */
const WEIGHING: DrawnPose = {
  ...GLANCING,
  rightArm: [-1.68, 0.1],
  bend: 0.04,
  head: [0.3, -0.2, -0.1],
};
/** All of him turns to his two accomplices. */
const ASKING: DrawnPose = {
  ...FROZEN,
  turn: 0.72,
  rightArm: [-1.4, 0.1],
  lean: 0.06,
  bend: 0.06,
  head: [0.12, 0, 0.14],
};
/** The chin goes up: well, what do we do? */
const NODDING: DrawnPose = {
  ...ASKING,
  bend: 0,
  head: [-0.16, 0, 0.14],
};
/** He hangs on their lips. */
const WAITING: DrawnPose = {
  ...ASKING,
  rightArm: [-1.3, 0.1],
  lean: -0.04,
  bend: 0.2,
  head: [-0.06, 0.04, -0.08],
};
/** They are still there, and they drink to his health. */
const PEEPING: DrawnPose = {
  ...DENYING,
  turn: 0.35,
  lean: -0.06,
  bend: 0.1,
  head: [0.05, 0.42, 0.06],
};
/** Nothing in his face: let us hope that nobody has seen them. */
const BLANK: DrawnPose = {
  ...DENYING,
  rightArm: [-0.2, -0.4],
  leftArm: [-0.2, 0.4],
  head: [0.04, 0, 0],
};
const SHRUGGING: DrawnPose = {
  ...DENYING,
  rightArm: [-0.75, -1.15],
  leftArm: [-0.75, 1.15],
  bend: -0.06,
  head: [-0.08, 0, 0.3],
};
/** Everything falls back: the matter is closed. */
const CLOSED: DrawnPose = {
  ...DENYING,
  rightArm: [-0.2, -0.35],
  leftArm: [-0.2, 0.35],
  bend: 0,
  head: [-0.1, 0, 0.05],
};

/** Off he goes, as if nothing had happened, his nose in the air. */
const strolling = (side: -1 | 1, looks: number): DrawnPose => ({
  turn: 1.1,
  rightArm: [-0.4 * side, -0.05],
  leftArm: [0.4 * side, 0.05],
  bend: -0.06,
  head: [-0.18, looks, 0.05 * side],
});
const AWAY = -0.35;
/** Did they believe him? */
const AT_THE_VISITOR = -1;

const TURNS_AWAY = pivot({ ...CLOSED, x: FAR }, strolling(1, AWAY), {
  from: STROLLS,
  to: WALKS,
});
const LEAVES_FROM = TURNS_AWAY[TURNS_AWAY.length - 1].pose.x ?? 0;
/** To turn back moves him as much as to turn away, the other way: he ends in the middle. */
const COMES_TO = LEAVES_FROM - FAR;
const ARRIVED: DrawnPose = {
  ...strolling(-1, AWAY),
  rightArm: [0, -0.05],
  leftArm: [0, 0.05],
};
const STROLL: readonly Footfall[] = [
  strolling(1, AWAY),
  strolling(-1, AT_THE_VISITOR),
  strolling(1, AWAY),
  ARRIVED,
].map((pose, rank) => ({
  x: mix(LEAVES_FROM, COMES_TO, Math.min(rank / 2, 1)),
  pose,
}));

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...HAILING, x: -6, y: 3.5 }, ease: 'snap' },
  { at: 0.24, pose: HAILING, ease: 'drop' },
  ...alternate([{ ...HAILING, rightArm: [0, -2.05] }, HAILING], {
    from: 0.4,
    step: 0.16,
    count: 6,
  }),
  { at: DOCKED, pose: HAILING },
  // The boat has bumped into the shore
  { at: DOCKED + 0.1, pose: { ...HAILING, y: 1.6, bend: -0.12 }, ease: 'snap' },
  { at: DOCKED + 0.2, pose: HAILING, ease: 'drop' },
  { at: TRAY_COMES, pose: { ...SERVING, bend: 0, rightArm: [-1.3, 0.35] } },
  { at: PRESENTS, pose: SERVING, ease: 'snap' },
  {
    at: TOSS - 0.09,
    pose: { ...SERVING, rightArm: [-1.12, 0.35], bend: 0.5 },
  },
  {
    at: TOSS + 0.04,
    pose: { ...SERVING, rightArm: [-1.75, 0.35], bend: 0.2 },
    ease: 'snap',
  },
  { at: SERVED, pose: { ...SERVING, rightArm: [-1.4, 0.35], bend: 0.2 } },
  {
    at: 2.8,
    pose: {
      ...TOASTING,
      x: X,
      rightArm: [-1.5, 0],
      bend: 0.4,
      rightLeg: [-0.6, -0.2],
      leftLeg: [-0.6, 0.2],
    },
  },
  { at: 2.98, pose: { ...TOASTING, x: X + 3, y: 4 }, ease: 'snap' },
  { at: CHEERS, pose: TOASTING, ease: 'drop' },
  // One hop back, and bottoms up
  { at: TIPS, pose: { ...TOASTING, x: X + 2.5, y: 1.8, lean: -0.1 } },
  { at: 3.4, pose: { ...DRINKING, bend: -0.12, head: [-0.25, -0.25, 0] } },
  { at: DRINK, pose: DRINKING },
  ...alternate([GULPING, DRINKING], {
    from: DRINK + 0.14,
    step: 0.14,
    count: 5,
  }),
  { at: CAUGHT - 0.02, pose: GULPING },
  { at: CAUGHT + 0.07, pose: { ...FROZEN, y: 1.8, bend: 0.1 }, ease: 'snap' },
  { at: STARES, pose: FROZEN, ease: 'drop' },
  { at: GLANCES, pose: GLANCING, ease: 'snap' },
  { at: WEIGHED, pose: WEIGHING },
  { at: ASKS, pose: ASKING, ease: 'snap' },
  ...alternate([NODDING, ASKING], { from: ASKS + NOD, step: NOD, count: 4 }),
  { at: NO_HELP, pose: WAITING },
  { at: LOOKS_UP, pose: FROZEN, ease: 'snap' },
  { at: STILL_THERE, pose: { ...FROZEN, bend: -0.05 } },
  { at: HAS_IT, pose: GLANCING, ease: 'snap' },
  { at: HIDES - 0.08, pose: { ...FROZEN, rightArm: [-0.95, 0.1], bend: 0.16 } },
  { at: HIDES, pose: { ...FROZEN, rightArm: [-2.1, 0.1] } },
  { at: HIDES + 0.12, pose: HIDING, ease: 'snap' },
  { at: HIDES + 0.24, pose: { ...HIDING, x: FAR, y: 0 }, ease: 'drop' },
  { at: HIDES + 0.36, pose: { ...DENYING, y: 2 }, ease: 'snap' },
  ...alternate([no(0.5), no(-0.5)], {
    from: HIDES + 0.5,
    step: 0.14,
    count: 6,
  }),
  { at: DENIED, pose: DENYING },
  // He has heard them
  { at: DENIED + 0.18, pose: { ...DENYING, bend: 0.02 } },
  { at: PEEPS, pose: PEEPING },
  {
    at: PEEPS + 0.38,
    pose: { ...PEEPING, lean: -0.1, bend: 0.24, head: [-0.08, 0.47, 0] },
  },
  { at: FACES, pose: BLANK },
  { at: SHRUGS, pose: { ...BLANK, bend: 0.1 } },
  { at: SHRUGS + 0.1, pose: { ...SHRUGGING, y: 1.5 }, ease: 'snap' },
  { at: SHRUGS + 0.2, pose: SHRUGGING, ease: 'drop' },
  { at: SHRUGS + 0.36, pose: { ...SHRUGGING, head: [-0.08, 0, 0.22] } },
  { at: STROLLS, pose: CLOSED },
  ...TURNS_AWAY,
  ...plantedWalk(STROLL, { from: WALKS, step: STEP }),
  ...pivot({ ...ARRIVED, x: COMES_TO }, AT_REST, {
    from: ARRIVES,
    to: FACES_AGAIN,
  }),
];

/** What is on his right hand stays level, whatever his arm and his back do. */
function level(seconds: number): number {
  const { rightArm, bend } = poseAt(FRAMES, seconds);
  return -rightArm[0] - bend;
}

/** Where his right hand is, from the ground of the stage: what flies has to leave from there. */
function rightHand(seconds: number): PropPlace {
  const { rightArm, bend, turn, x, y, z } = poseAt(FRAMES, seconds);
  const [forward, sideways] = rightArm;
  const reach = 12;
  const side = -5 - Math.cos(sideways) + Math.sin(sideways) * reach;
  const down = 10 - Math.cos(sideways) * Math.cos(forward) * reach;
  const front = -Math.cos(sideways) * Math.sin(forward) * reach;
  const depth = down * Math.sin(bend) + front * Math.cos(bend);
  return {
    x: x + side * Math.cos(turn) + depth * Math.sin(turn),
    y: y + 12 + down * Math.cos(bend) - front * Math.sin(bend),
    z: z + depth * Math.cos(turn) - side * Math.sin(turn),
  };
}

/** From one hand to where the other one will be: it is not steered once it is in the air. */
function handedOver(
  seconds: number,
  flight: { leaves: number; lands: number; height: number; turns: number },
  from: PropPlace,
  to: PropPlace,
): PropPlace {
  const { leaves, lands, height, turns } = flight;
  const part = progress(seconds, leaves, lands, 'linear');
  return {
    x: mix(from.x, to.x, part),
    y: mix(from.y, to.y, part) + arc(seconds, leaves, lands) * height,
    z: mix(from.z, to.z, part),
    roll: to.roll,
    spin: -turns * 2 * Math.PI * part,
    size: mix(1, to.size ?? 1, part),
    shade: drunk(seconds),
  };
}

/** From the tray to a guest, who keeps it until the end. */
function servedTo(guest: typeof PIERRICK, onTray: number): PropTrack[] {
  const leaves = TOSS + guest.late;
  const lands = SERVED + guest.late;
  return [
    {
      model: GLASS,
      on: 'right-hand',
      placeAt: (seconds) =>
        seconds < leaves ? onTrayAt(seconds, onTray) : null,
    },
    {
      model: GLASS,
      placeAt: (seconds, onScreen = seconds) => {
        if (seconds < leaves) {
          return null;
        }
        const hand = rightHand(leaves);
        const { turn } = poseAt(FRAMES, leaves);
        const from = {
          x: hand.x + onTray * Math.cos(turn),
          y: hand.y + 1,
          z: hand.z - onTray * Math.sin(turn),
        };
        const flight = { leaves, lands, height: 9, turns: 0 };
        return handedOver(
          seconds,
          flight,
          from,
          afloat(heldBy(guest, Math.max(seconds, lands)), onScreen),
        );
      },
    },
  ];
}

/** Across the tray, upright. */
function onTrayAt(seconds: number, across: number): PropPlace {
  const roll = level(seconds);
  return {
    x: across,
    y: -3 + Math.cos(roll) * 1.4,
    z: Math.sin(roll) * 1.4,
    roll,
    size: sizeBetween(seconds, TRAY_COMES, SECONDS),
    shade: drunk(seconds),
  };
}

/** His own glass: he drinks it, then gets rid of it behind his back. Daniel has quick hands. */
const OWN_GLASS: PropTrack[] = [
  {
    model: GLASS,
    on: 'right-hand',
    placeAt: (seconds) => {
      if (seconds >= HIDES) {
        return null;
      }
      const tipped =
        progress(seconds, TIPS, DRINK) -
        progress(seconds, CAUGHT, CAUGHT + 0.1);
      const place = onTrayAt(seconds, 0);
      return { ...place, roll: level(seconds) - tipped * 0.9 };
    },
  },
  {
    model: GLASS,
    placeAt: (seconds, onScreen = seconds) => {
      if (seconds < HIDES) {
        return null;
      }
      const flight = { leaves: HIDES, lands: CATCH, height: 20, turns: 2 };
      const caught = afloat(
        heldBy(DANIEL, Math.max(seconds, CATCH), -1),
        onScreen,
      );
      return handedOver(seconds, flight, rightHand(HIDES), caught);
    },
  },
];

/** Everything is drawn at its own speed; what is held is what must be understood, and the silence of the culprit. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'hails', until: DOCKED },
    { name: 'docks', until: TRAY_COMES },
    { name: 'presents', until: PRESENTS, hold: 0.35 },
    { name: 'serves', until: SERVED },
    { name: 'cheers', until: CHEERS, hold: 0.2 },
    { name: 'drinks', until: CAUGHT },
    { name: 'caught', until: STARES, hold: 0.45 },
    { name: 'the-proof', until: WEIGHED },
    { name: 'asks-them', until: ASKED },
    { name: 'no-help', until: NO_HELP },
    { name: 'has-an-idea', until: HAS_IT, hold: 0.3 },
    { name: 'gets-rid-of-it', until: HIDES + 0.36 },
    { name: 'denies', until: DENIED },
    { name: 'peeps', until: PEEPS + 0.38 },
    { name: 'silence', until: SHRUGS },
    { name: 'shrugs', until: STROLLS },
    { name: 'strolls-off', until: SECONDS },
  ],
};

/**
 * On 17 July 2019, GingerSong finds two pillagers sat in a boat in front of her house and asks who did that.
 * Skizuno: « On les avait invités à l'apéro, Pierrick et Daniel », then at once « c'est pas a mwa »: fiche c082.
 */
export const STORY: CharacterStory = {
  aura: 'note',
  animation: {
    caption: 'Pierrick et Daniel à l’apéro, « c’est pas a mwa », 2019',
    seconds: SECONDS,
    zoom: 1,
    timing: TIMING,
    frames: FRAMES,
    props: [
      ...GUESTS_ON_BOARD,
      {
        model: TRAY,
        on: 'right-hand',
        placeAt: (seconds) => ({
          x: 0,
          y: -3,
          z: 0,
          roll: level(seconds),
          size: sizeBetween(seconds, TRAY_COMES, SERVED + 0.1),
        }),
      },
      ...servedTo(PIERRICK, 4.6),
      ...servedTo(DANIEL, -4.6),
      ...OWN_GLASS,
      {
        model: EXCLAMATION,
        placeAt: (seconds) => ({
          x: X,
          y: 37,
          z: 0,
          // Once he is looking for a way out, the surprise is over
          size: sizeBetween(seconds, CAUGHT, ASKS),
        }),
      },
    ],
    bursts: [
      { at: DOCKED, kind: 'sweat', count: 14, from: [11, 2, 8], width: 17 },
      { at: CLINK, kind: 'glint', count: 6, from: [9, 28, 6], width: 8 },
      {
        at: CLINK,
        kind: GRENADINE_DROPS,
        count: 10,
        from: [10, 27, 6],
        width: 8,
      },
      { at: HIDES, kind: 'sweat', count: 8, from: [FAR, 31, -4], width: 10 },
      {
        at: CATCH,
        kind: GRENADINE_DROPS,
        count: 6,
        from: [22, 24, -6],
        width: 4,
      },
      {
        at: TOAST,
        // No music on his silence
        until: PEEPS,
        kind: 'note',
        count: 5,
        from: [18, 24, -6],
        width: 18,
      },
    ],
    shocks: [DOCKED],
  },
};
