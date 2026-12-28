import {
  alternate,
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  arc,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import {
  BOAT_GONE,
  CATCH,
  CAUGHT,
  CLINK,
  DANIEL,
  DOCKED,
  DRINK,
  drunk,
  GUESTS_ON_BOARD,
  heldBy,
  PIERRICK,
  SERVED,
  TOAST,
} from './skizuno-guests';
import { EXCLAMATION, GLASS, GRENADINE_DROPS, TRAY } from './skizuno-props';

const TRAY_COMES = 0.62;
const TOSS = 1;
const HIDES = 2.42;
const DENIES = 2.66;
const SECONDS = 4;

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
  y: 0.8,
  head: [-0.05, left, 0],
});

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.12, pose: { ...HAILING, y: 3 }, ease: 'snap' },
  { at: 0.21, pose: HAILING, ease: 'drop' },
  ...alternate([{ ...HAILING, rightArm: [0, -2.2] }, HAILING], {
    from: 0.3,
    step: 0.09,
    count: 4,
  }),
  { at: 0.72, pose: { ...SERVING, bend: 0.1, rightArm: [-1.2, 0.35] } },
  { at: 0.86, pose: SERVING, ease: 'snap' },
  { at: TOSS - 0.05, pose: { ...SERVING, rightArm: [-1.2, 0.35] } },
  {
    at: TOSS + 0.03,
    pose: { ...SERVING, rightArm: [-1.75, 0.35], bend: 0.25 },
  },
  { at: SERVED, pose: { ...SERVING, rightArm: [-1.4, 0.35], bend: 0.2 } },
  {
    at: 1.32,
    pose: {
      ...TOASTING,
      x: X,
      rightArm: [-1.5, 0],
      bend: 0.4,
      rightLeg: [-0.6, -0.2],
      leftLeg: [-0.6, 0.2],
    },
  },
  { at: 1.45, pose: { ...TOASTING, y: 4 } },
  { at: 1.58, pose: TOASTING, ease: 'drop' },
  { at: DRINK, pose: DRINKING },
  { at: CAUGHT - 0.03, pose: DRINKING },
  { at: CAUGHT + 0.05, pose: FROZEN, ease: 'snap' },
  { at: HIDES - 0.08, pose: FROZEN },
  { at: HIDES + 0.02, pose: HIDING, ease: 'snap' },
  { at: 2.54, pose: { ...HIDING, x: FAR, y: 0 }, ease: 'drop' },
  { at: DENIES, pose: { ...DENYING, y: 2 }, ease: 'snap' },
  ...alternate([no(0.45), no(-0.45)], { from: 2.76, step: 0.09, count: 6 }),
  { at: 3.32, pose: DENYING },
  // Are they gone?
  { at: 3.42, pose: { ...DENYING, head: [0, 0.8, 0] } },
  { at: 3.58, pose: { ...DENYING, head: [0, 0.8, 0] } },
  { at: 3.7, pose: { ...DENYING, y: 1, head: [-0.08, 0, 0.24] }, ease: 'snap' },
  { at: SECONDS, pose: { ...DENYING, head: [-0.08, 0, 0.24] } },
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

/** From one hand to another, which both keep moving. */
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
      placeAt: (seconds) => {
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
        return handedOver(seconds, flight, from, heldBy(guest, seconds));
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
        progress(seconds, 1.62, DRINK) -
        progress(seconds, CAUGHT, CAUGHT + 0.06);
      const place = onTrayAt(seconds, 0);
      return { ...place, roll: level(seconds) - tipped * 0.9 };
    },
  },
  {
    model: GLASS,
    placeAt: (seconds) => {
      if (seconds < HIDES) {
        return null;
      }
      const flight = { leaves: HIDES, lands: CATCH, height: 20, turns: 2 };
      const caught = heldBy(DANIEL, seconds, -1);
      return handedOver(seconds, flight, rightHand(HIDES), caught);
    },
  },
];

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
          size: sizeBetween(seconds, TRAY_COMES, 1.3),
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
          size: sizeBetween(seconds, CAUGHT, HIDES + 0.1),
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
        until: BOAT_GONE - 0.2,
        kind: 'note',
        count: 6,
        from: [18, 24, -6],
        width: 18,
      },
    ],
    shocks: [DOCKED],
  },
};
