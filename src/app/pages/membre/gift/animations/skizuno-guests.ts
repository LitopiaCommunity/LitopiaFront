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
export const DOCKED = 1.3;
export const TOSS = 2.2;
export const SERVED = 2.54;
export const CLINK = 3.12;
/** The glasses start to tip, then the first gulp. */
export const TIPS = 3.28;
export const DRINK = 3.5;
export const CAUGHT = 4.38;
/** He has asked them with his chin; they ask each other, and have no idea either. */
export const ASKS = CAUGHT + 0.84;
const WONDER = ASKS + 0.3;
export const NO_HELP = WONDER + 0.66;
export const HIDES = NO_HELP + 0.72;
export const CATCH = HIDES + 0.75;
export const TOAST = HIDES + 1.12;
export const BOAT_GOES = HIDES + 2.88;
export const BOAT_GONE = BOAT_GOES + 1.04;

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
  return tipping * strength * Math.exp(-4 * age) * Math.cos(age * 13);
}

/** The water never stops, even while everybody holds his breath. */
function swell(onScreen: number): number {
  return Math.sin(onScreen * 3.2) * 0.35;
}

/** What is on the water goes up and down with it. */
export function afloat(place: PropPlace, onScreen: number): PropPlace {
  return { ...place, y: place.y + swell(onScreen) };
}

function boatSize(seconds: number): number {
  const shown =
    progress(seconds, 0.02, 0.28, 'snap') -
    progress(seconds, BOAT_GONE - 0.2, BOAT_GONE);
  const faraway = progress(seconds, BOAT_GOES, BOAT_GONE) * 0.35;
  return BOAT_SIZE * shown * (1 - faraway);
}

function boatX(seconds: number): number {
  return follow(
    [
      [0.02, 23],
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
      [0.02, -20],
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
    y: 0.6,
    z: boatZ(seconds),
    turn: BOAT_TURN,
    spin:
      rocking(seconds, DOCKED - 0.06, 0.24) +
      rocking(seconds, CLINK, 0.07) +
      rocking(seconds, CATCH, -0.1) +
      Math.sin(rowing(seconds) * ROWING) * 0.03 * atSea(seconds) -
      progress(seconds, BOAT_GOES, BOAT_GOES + 0.16) * 0.1,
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
  late: 0.08,
  hand: 1,
};

/** Forwards like the arms of a character, then sideways, away from the other arm. */
interface ArmAngles {
  forward: number;
  open: number;
}

const HANGING: ArmAngles = { forward: -0.5, open: 0.05 };

/** One more time, and again: they are still at it when the boat goes away. */
function cheers(low: number, high: number): Stop[] {
  const step = 0.2;
  const count = Math.floor((BOAT_GONE - TOAST) / step);
  return Array.from({ length: count }, (_, rank): Stop => [
    TOAST + (rank + 1) * step,
    rank % 2 === 0 ? low : high,
  ]);
}

function drinkingArm(seconds: number): ArmAngles {
  return {
    forward: follow(
      [
        [TOSS, HANGING.forward],
        [TOSS + 0.18, -1.35, 'snap'],
        [SERVED + 0.16, -1.35],
        [SERVED + 0.36, -2.75, 'snap'],
        [TIPS - 0.02, -2.75],
        [DRINK, -1.85],
        [HIDES + 0.14, -1.85],
        [HIDES + 0.34, -1.35],
        [TOAST - 0.2, -1.35],
        [TOAST, -2.8, 'snap'],
        ...cheers(-2.35, -2.8),
      ],
      seconds,
    ),
    open: follow(
      [
        [TOSS, HANGING.open],
        [SERVED, 0.1],
        [TIPS - 0.02, 0.1],
        [DRINK, -0.42],
        [HIDES + 0.14, -0.42],
        [HIDES + 0.34, 0.1],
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
        [HIDES + 0.24, HANGING.forward],
        [HIDES + 0.46, -2.7, 'snap'],
        [CATCH, -2.7],
        [CATCH + 0.08, -2.2, 'drop'],
        [TOAST - 0.14, -2.2],
        [TOAST, -2.85, 'snap'],
        ...cheers(-2.4, -2.85),
      ],
      seconds,
    ),
    open: HANGING.open,
  };
}

function hop(seconds: number): number {
  const arrival = pulse(seconds, DOCKED + 0.14, 0.12) * 1.6;
  const clink = pulse(seconds, CLINK - 0.06, 0.16) * 3;
  const toast = pulse(seconds, TOAST + 0.02, 0.14) * 2;
  return arrival + clink + toast + pulse(seconds, TOAST + 0.42, 0.14) * 1.6;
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
      ? progress(own, TIPS, DRINK) - progress(own, CAUGHT, CAUGHT + 0.06)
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
  const nod = pulse(own, DOCKED + 0.1, 0.16) * 0.55;
  const turn = follow(
    [
      [DOCKED + 0.3, 0],
      [DOCKED + 0.46, -0.55, 'snap'],
      [TIPS, -0.55],
      [DRINK, 0],
      [CAUGHT + 0.02, 0],
      // As one man, to the visitor
      [CAUGHT + 0.09, 0.3, 'snap'],
      // Then to their host: what now?
      [CAUGHT + 0.27, 0.3],
      [CAUGHT + 0.36, -0.5, 'snap'],
      [WONDER, -0.5],
      // Each one hopes that the other knows
      [WONDER + 0.12, guest === DANIEL ? -1 : 1, 'snap'],
      [WONDER + 0.42, guest === DANIEL ? -0.9 : 0.9],
      [WONDER + 0.54, -0.5, 'snap'],
      [TOAST, -0.5],
      [TOAST + 0.4, -0.75],
    ],
    own,
  );
  const back = follow(
    [
      [TIPS, 0],
      [DRINK, -0.42],
      [CAUGHT, -0.6],
      [CAUGHT + 0.07, 0, 'snap'],
      [HIDES + 0.14, 0],
      [HIDES + 0.34, guest === DANIEL ? -0.35 : 0],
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

/** How fast the oar goes. */
const ROWING = 9;

/** The time spent rowing: to come, then to go. */
function rowing(seconds: number): number {
  return Math.min(seconds, DOCKED) + Math.max(0, seconds - BOAT_GOES);
}

/** 1 while the boat moves, 0 once it is there. */
function atSea(seconds: number): number {
  return (
    1 -
    progress(seconds, DOCKED - 0.1, DOCKED) +
    progress(seconds, BOAT_GOES, BOAT_GOES + 0.2)
  );
}

const PUDDLE: PropTrack = {
  model: WATER,
  placeAt: (seconds) => ({
    x: boatX(seconds),
    y: 0,
    z: boatZ(seconds),
    turn: BOAT_TURN,
    size: boatSize(seconds),
  }),
};

const ON_BOARD: readonly PropTrack[] = [
  { model: BOAT, placeAt: boatAt },
  {
    model: OAR,
    placeAt: (seconds) =>
      aboard(seconds, [1, 8, 6.4], {
        roll: -0.35,
        spin: 0.7 + Math.sin(rowing(seconds) * ROWING) * 0.35,
      }),
  },
  ...guestTracks(PIERRICK),
  ...guestTracks(DANIEL),
];

/** The boat, its puddle and its two passengers. */
export const GUESTS_ON_BOARD: readonly PropTrack[] = [
  PUDDLE,
  ...ON_BOARD.map(({ model, placeAt }): PropTrack => ({
    model,
    placeAt: (seconds, onScreen = seconds) => {
      const place = placeAt(seconds, onScreen);
      return place && afloat(place, onScreen);
    },
  })),
];
