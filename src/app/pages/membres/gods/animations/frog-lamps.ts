import {
  CharacterAnimation,
  PropTrack,
} from '../../../../characters/animation/story';
import { Keyframe, progress } from '../../../../characters/animation/keyframes';
import { DrawnPose, mix } from '../../../../characters/animation/pose';
import { PropModel } from '../../../../characters/animation/prop-model';
import { FROG, OCHRE_LAMP, GREEN_LAMP, VIOLET_LAMP } from './frog-lamps-props';

const CROUCHED: DrawnPose = {
  rightLeg: [-0.75, -0.85],
  leftLeg: [-0.75, 0.85],
  rightArm: [-0.75, 0.25],
  leftArm: [-0.75, -0.25],
  bend: 0.55,
  head: [-0.5, 0, 0],
};
const LEAPING: DrawnPose = {
  y: 13,
  rightLeg: [0.35, -0.75],
  leftLeg: [0.35, 0.75],
  rightArm: [-1.2, -2.1],
  leftArm: [-1.2, 2.1],
  head: [-0.3, 0, 0],
};
const OFFERING: DrawnPose = {
  rightArm: [-1.5, -0.75],
  leftArm: [-1.5, 0.75],
  bend: 0.6,
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [-0.35, 0, 0],
};

const FIRST_THROW = 1.15;
const LAST_CATCH = 2.75;
/** From one hand to the other, and the part of it that a lamp spends in the first one. */
const FLIGHT = 0.54;
const HOLD = 0.3;
const LAMPS = 3;
/** A hand is given a lamp every two thirds of a flight: the other one has its turn in between. */
const HAND_CYCLE = (FLIGHT * 2) / LAMPS;
const HAND_HOLD = (FLIGHT * HOLD) / HAND_CYCLE;
/** Over his head, and beside his face: it stays in sight. */
const PEAK = 44;
const LAMP_SIZE = 0.7;
const SHOULDER = { x: 5, y: 22 };
const ARM = 10;
const ELBOWS_OUT = 0.62;

const FRAME = 0.04;
const FRAMES = Math.floor((LAST_CATCH - FIRST_THROW) / FRAME) + 1;

/** Of the screen: his right hand is on the left. */
type Side = -1 | 1;

/** How far forward an arm is: high when it catches and when it throws, low in between. */
function armAt(seconds: number, side: Side): number {
  const since = seconds - FIRST_THROW - (side === 1 ? HAND_CYCLE / 2 : 0);
  const part = (((since / HAND_CYCLE) % 1) + 1) % 1;
  const dip =
    part < HAND_HOLD
      ? Math.sin((part / HAND_HOLD) * Math.PI)
      : 0.4 * Math.sin(((part - HAND_HOLD) / (1 - HAND_HOLD)) * Math.PI);
  return mix(-1.6, -0.9, dip);
}

/** Where this arm brings the lamp that it holds. */
function handAt(seconds: number, side: Side) {
  const forward = armAt(seconds, side);
  const reach = ARM * Math.cos(ELBOWS_OUT);
  return {
    x: side * (SHOULDER.x + 1 + ARM * Math.sin(ELBOWS_OUT)),
    y: SHOULDER.y + 1 - reach * Math.cos(forward),
    z: -reach * Math.sin(forward),
  };
}

function juggling(seconds: number): Keyframe {
  return {
    at: seconds,
    pose: {
      rightArm: [armAt(seconds, -1), -ELBOWS_OUT],
      leftArm: [armAt(seconds, 1), ELBOWS_OUT],
      rightLeg: [0, -0.15],
      leftLeg: [0, 0.15],
      head: [-0.3, Math.sin((seconds * 2 * Math.PI) / HAND_CYCLE) * 0.2, 0],
    },
    ease: 'linear',
  };
}

/** Held, then thrown over his head to the other hand. */
function flown(seconds: number, rank: number) {
  const flights = (seconds - FIRST_THROW) / FLIGHT + rank / LAMPS;
  const part = flights - Math.floor(flights);
  const from: Side = (Math.floor(flights) + rank) % 2 === 0 ? -1 : 1;
  if (part < HOLD) {
    return handAt(seconds, from);
  }
  const flying = (part - HOLD) / (1 - HOLD);
  const hand = handAt(FIRST_THROW + (from === 1 ? HAND_CYCLE / 2 : 0), from);
  const height = 4 * flying * (1 - flying);
  return {
    x: mix(hand.x, -hand.x, flying),
    y: mix(hand.y, PEAK, height),
    z: mix(hand.z, 1, height),
  };
}

/** The three lamps come from above, cross in the air, then stop in front of the visitor. */
function juggled(model: PropModel, rank: number): PropTrack {
  const shownAt = 0.82 + rank * 0.06;
  return {
    model,
    placeAt: (seconds) => {
      if (seconds < shownAt) {
        return null;
      }
      const flight = flown(Math.max(seconds, FIRST_THROW), rank);
      const start = progress(seconds, shownAt, FIRST_THROW);
      const stop = progress(seconds, LAST_CATCH, LAST_CATCH + 0.25, 'snap');
      const row = rank - 1;
      const offered = rank === 1 ? 11 : 16;
      return {
        x: mix(mix(row * 9, flight.x, start), row * 10, stop),
        y:
          mix(mix(PEAK, flight.y, start), offered, stop) +
          Math.sin(seconds * 6 + rank) * 0.6 * stop,
        z: mix(mix(1, flight.z, start), 14, stop),
        turn: seconds * 3 + rank,
        size:
          LAMP_SIZE *
          (progress(seconds, shownAt, shownAt + 0.18, 'snap') -
            progress(seconds, 3.6, 3.85)),
      };
    },
  };
}

/** On 15 July 2024, he opens a shop shaped like a frog, that sells froglights: fiche c324. */
export const FROG_LAMPS: CharacterAnimation = {
  caption: 'Gremouille & Luciole, la boutique-grenouille, 2024',
  seconds: 3.9,
  zoom: 1.08,
  frames: [
    { at: 0, pose: {} },
    { at: 0.16, pose: CROUCHED },
    { at: 0.28, pose: CROUCHED },
    { at: 0.56, pose: LEAPING },
    { at: 0.82, pose: CROUCHED, ease: 'drop' },
    { at: 0.92, pose: CROUCHED },
    ...Array.from({ length: FRAMES }, (_, rank) =>
      juggling(FIRST_THROW + rank * FRAME),
    ),
    { at: 3.0, pose: { ...OFFERING, bend: 0.1 }, ease: 'snap' },
    { at: 3.25, pose: OFFERING },
    { at: 3.9, pose: OFFERING },
  ],
  props: [
    {
      model: FROG,
      placeAt: (seconds) => {
        const hop = (from: number) => {
          const part = (seconds - from) / 0.42;
          return part > 0 && part < 1 ? part * (1 - part) * 4 : 0;
        };
        return {
          x: 13.5,
          y: hop(0.35) * 9 + hop(1.4) * 4 + hop(2) * 4 + hop(3) * 7,
          z: 0,
          turn: -0.35,
          size:
            progress(seconds, 0.02, 0.22, 'snap') -
            progress(seconds, 3.6, 3.85),
        };
      },
    },
    juggled(OCHRE_LAMP, 0),
    juggled(GREEN_LAMP, 1),
    juggled(VIOLET_LAMP, 2),
  ],
  bursts: [
    { at: 0.8, kind: 'dust', count: 8, from: [0, 1, 5], width: 14 },
    {
      at: 1,
      until: 2.8,
      kind: 'firefly',
      count: 26,
      from: [0, 14, -5],
      width: 34,
    },
    {
      at: 3,
      until: 3.4,
      kind: 'firefly',
      count: 22,
      from: [0, 14, 14],
      width: 28,
    },
  ],
};
