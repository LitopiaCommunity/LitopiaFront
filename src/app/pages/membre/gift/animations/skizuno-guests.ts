import {
  type Ease,
  progress,
} from '../../../../characters/animation/keyframes';
import { mix } from '../../../../characters/animation/pose';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { pulse } from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import {
  BOAT,
  GUEST_ARM,
  GUEST_ARM_LENGTH,
  GUEST_HEAD,
  guestBody,
  OAR,
  WATER,
} from './skizuno-props';

/** When the boat brakes, and when the guests do something: the host follows the same clock. */
export const DOCKED = 0.5;
export const SERVED = 1.22;
export const CLINK = 1.56;
export const DRINK = 1.72;
export const CAUGHT = 2.06;
export const CATCH = 2.86;
export const TOAST = 3.06;
export const BOAT_GOES = 3.5;
export const BOAT_GONE = 3.96;

/** Small enough to stay whole beside the host, where the window of a small computer ends. */
const BOAT_SIZE = 0.82;
/** Where the boat stops, and how it is turned: towards the visitor, and a little towards the host. */
const DOCK_X = 16;
const BOAT_TURN = -0.2;

type Stop = readonly [at: number, value: number, ease?: Ease];

/** A single value that goes from one moment to the next. */
export function follow(stops: readonly Stop[], seconds: number): number {
  const next = stops.findIndex(([at]) => at > seconds);
  if (next === -1) {
    return stops[stops.length - 1][1];
  }
  if (next === 0) {
    return stops[0][1];
  }
  const [from, start] = stops[next - 1];
  const [to, end, ease] = stops[next];
  return mix(start, end, progress(seconds, from, to, ease));
}

/** What a shock leaves behind it: it rocks less and less. */
function rocking(seconds: number, since: number, strength: number): number {
  const age = seconds - since;
  const tipping = progress(seconds, since, since + 0.08);
  return tipping * strength * Math.exp(-5 * age) * Math.cos(age * 15);
}

function boatSize(seconds: number): number {
  const shown =
    progress(seconds, 0.02, 0.2, 'snap') -
    progress(seconds, BOAT_GONE - 0.12, BOAT_GONE);
  const faraway = progress(seconds, BOAT_GOES, BOAT_GONE) * 0.35;
  return BOAT_SIZE * shown * (1 - faraway);
}

function boatX(seconds: number): number {
  return follow(
    [
      [0.02, 21],
      [DOCKED, DOCK_X, 'linear'],
      [BOAT_GOES, DOCK_X],
      [BOAT_GONE, 23],
    ],
    seconds,
  );
}

/** From a little further away, and back there at the end. */
function boatZ(seconds: number): number {
  return follow(
    [
      [0.02, -13],
      [DOCKED, -1, 'linear'],
      [BOAT_GOES, -1],
      [BOAT_GONE, -20],
    ],
    seconds,
  );
}

function boatAt(seconds: number): PropPlace {
  return {
    x: boatX(seconds),
    y: 0.6 + Math.sin(seconds * 5) * 0.25,
    z: boatZ(seconds),
    turn: BOAT_TURN,
    spin:
      rocking(seconds, DOCKED - 0.06, 0.24) +
      rocking(seconds, CLINK, 0.07) +
      rocking(seconds, CATCH, -0.1) -
      progress(seconds, BOAT_GOES, BOAT_GOES + 0.1) * 0.1,
    size: boatSize(seconds),
  };
}

/** Something on board: it rocks with the boat. */
function aboard(
  seconds: number,
  [x, y, z]: Point,
  { turn = 0, roll = 0, spin = 0, size: own = 1 }: Partial<PropPlace> = {},
): PropPlace {
  const boat = boatAt(seconds);
  const { spin: rock = 0, size = 1 } = boat;
  const along = x * Math.cos(rock) - y * Math.sin(rock);
  const up = x * Math.sin(rock) + y * Math.cos(rock);
  return {
    x: boat.x + size * (along * Math.cos(BOAT_TURN) + z * Math.sin(BOAT_TURN)),
    y: boat.y + size * up,
    z: boat.z + size * (z * Math.cos(BOAT_TURN) - along * Math.sin(BOAT_TURN)),
    turn: BOAT_TURN + turn,
    roll,
    spin: rock + spin,
    size: size * own,
  };
}

interface Guest {
  /** His place on the bench. */
  x: number;
  bowTie: number;
  /** Always a little after the other one. */
  late: number;
  /** The hand that drinks: -1, his right one, on the left of the screen. */
  hand: -1 | 1;
}

export const PIERRICK: Guest = { x: -6.6, bowTie: 0xe5291f, late: 0, hand: -1 };
export const DANIEL: Guest = {
  x: 6.6,
  bowTie: 0x2f7de0,
  late: 0.06,
  hand: 1,
};

/** Forwards like the arms of a character, then sideways, away from the other arm. */
interface ArmAngles {
  forward: number;
  open: number;
}

const HANGING: ArmAngles = { forward: -0.5, open: 0.05 };

function drinkingArm(seconds: number): ArmAngles {
  return {
    forward: follow(
      [
        [1, HANGING.forward],
        [1.12, -1.35, 'snap'],
        [SERVED + 0.06, -1.35],
        [1.4, -2.75, 'snap'],
        [1.6, -2.75],
        [DRINK, -1.85],
        [CAUGHT + 0.26, -1.85],
        [2.6, -1.35],
        [TOAST - 0.2, -1.35],
        [TOAST, -2.8, 'snap'],
        [TOAST + 0.14, -2.35],
        [TOAST + 0.28, -2.8],
        [TOAST + 0.42, -2.35],
        [TOAST + 0.56, -2.8],
      ],
      seconds,
    ),
    open: follow(
      [
        [1, HANGING.open],
        [1.3, 0.1],
        [1.6, 0.1],
        [DRINK, -0.42],
        [CAUGHT + 0.26, -0.42],
        [2.6, 0.1],
        [TOAST - 0.2, 0.1],
        [TOAST, 0.35],
      ],
      seconds,
    ),
  };
}

/** Only Daniel uses it: he catches what the host gets rid of. */
function catchingArm(seconds: number): ArmAngles {
  return {
    forward: follow(
      [
        [2.55, HANGING.forward],
        [2.72, -2.7, 'snap'],
        [CATCH, -2.7],
        [CATCH + 0.08, -2.2, 'drop'],
        [TOAST, -2.85, 'snap'],
        [TOAST + 0.14, -2.4],
        [TOAST + 0.28, -2.85],
        [TOAST + 0.42, -2.4],
        [TOAST + 0.56, -2.85],
      ],
      seconds,
    ),
    open: HANGING.open,
  };
}

function hop(seconds: number): number {
  const arrival = pulse(seconds, DOCKED + 0.12, 0.09) * 1.6;
  const clink = pulse(seconds, CLINK - 0.06, 0.13) * 3;
  const toast = pulse(seconds, TOAST + 0.02, 0.1) * 2;
  return arrival + clink + toast + pulse(seconds, TOAST + 0.3, 0.1) * 1.6;
}

const BENCH = 3.4;
const SHOULDER = 8;

function shoulderOf(guest: Guest, seconds: number, side: -1 | 1): Point {
  const up = BENCH + SHOULDER + hop(seconds - guest.late);
  return [guest.x + side * 4.5, up, 0.4];
}

function armOf(guest: Guest, seconds: number, side: -1 | 1): ArmAngles {
  const own = seconds - guest.late;
  if (side === guest.hand) {
    return drinkingArm(own);
  }
  // The catch cannot be late
  return guest === DANIEL ? catchingArm(seconds) : HANGING;
}

/** How much of the grenadine is gone, in every glass: they all drink together. */
export function drunk(seconds: number): number {
  return progress(seconds, DRINK, CAUGHT, 'linear');
}

/** What he holds, upright in his hand, whatever his arm does. */
export function heldBy(
  guest: Guest,
  seconds: number,
  side: -1 | 1 = guest.hand,
): PropPlace {
  const { forward, open } = armOf(guest, seconds, side);
  const [x, y, z] = shoulderOf(guest, seconds, side);
  const reach = GUEST_ARM_LENGTH + 0.6;
  const own = seconds - guest.late;
  const tipped =
    side === guest.hand
      ? progress(own, 1.62, DRINK) - progress(own, CAUGHT, CAUGHT + 0.06)
      : 0;
  return aboard(
    seconds,
    [
      x + side * Math.sin(open) * reach,
      y - Math.cos(open) * Math.cos(forward) * reach,
      z - Math.cos(open) * Math.sin(forward) * reach,
    ],
    { roll: -0.9 * tipped },
  );
}

function headAt(guest: Guest, seconds: number): PropPlace {
  const own = seconds - guest.late;
  const nod = pulse(own, DOCKED + 0.1, 0.13) * 0.55;
  const turn = follow(
    [
      [DOCKED + 0.2, 0],
      [0.78, -0.55, 'snap'],
      [1.6, -0.55],
      [DRINK, 0],
      [CAUGHT + 0.02, 0],
      // As one man, to the visitor
      [CAUGHT + 0.09, 0.3, 'snap'],
      [2.5, 0.3],
      [2.64, -0.5, 'snap'],
      [3.4, -0.75],
    ],
    own,
  );
  const back = follow(
    [
      [1.6, 0],
      [DRINK, -0.5],
      [CAUGHT, -0.5],
      [CAUGHT + 0.07, 0, 'snap'],
      [2.55, 0],
      [2.7, guest === DANIEL ? -0.35 : 0],
      [CATCH + 0.1, 0],
    ],
    own,
  );
  const [x, y] = [guest.x, BENCH + 8.7 + hop(own)];
  return aboard(seconds, [x, y, 0.2], { turn, roll: back + nod });
}

function guestTracks(guest: Guest): PropTrack[] {
  const arm = (side: -1 | 1): PropTrack => ({
    model: GUEST_ARM,
    placeAt: (seconds) => {
      const { forward, open } = armOf(guest, seconds, side);
      return aboard(seconds, shoulderOf(guest, seconds, side), {
        roll: forward,
        spin: side * open,
      });
    },
  });
  return [
    {
      model: guestBody(guest.bowTie),
      placeAt: (seconds) =>
        aboard(seconds, [guest.x, BENCH + hop(seconds - guest.late), 0]),
    },
    { model: GUEST_HEAD, placeAt: (seconds) => headAt(guest, seconds) },
    arm(-1),
    arm(1),
  ];
}

/** The time spent rowing: to come, then to go. */
function rowing(seconds: number): number {
  return Math.min(seconds, DOCKED) + Math.max(0, seconds - BOAT_GOES);
}

/** The boat, its puddle and its two passengers. */
export const GUESTS_ON_BOARD: readonly PropTrack[] = [
  {
    model: WATER,
    placeAt: (seconds) => ({
      x: boatX(seconds),
      y: 0,
      z: boatZ(seconds),
      turn: BOAT_TURN,
      size: boatSize(seconds),
    }),
  },
  { model: BOAT, placeAt: boatAt },
  {
    model: OAR,
    placeAt: (seconds) =>
      aboard(seconds, [1, 8, 6.4], {
        roll: -0.35,
        spin: 0.7 + Math.sin(rowing(seconds) * 16) * 0.35,
      }),
  },
  ...guestTracks(PIERRICK),
  ...guestTracks(DANIEL),
];
