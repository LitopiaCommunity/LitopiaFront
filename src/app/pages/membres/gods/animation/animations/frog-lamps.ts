import { GodAnimation, PropKind, PropTrack } from '../god-animation';
import { alternate, progress } from '../keyframes';
import { DrawnPose, mix } from '../pose';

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
const THROW: DrawnPose = {
  rightArm: [-1.75, -0.1],
  leftArm: [-1.05, 0.15],
  rightLeg: [0, -0.15],
  leftLeg: [0, 0.15],
  head: [-0.35, -0.25, 0.08],
  lean: -0.05,
  y: 0.8,
};
const THROW_AGAIN: DrawnPose = {
  ...THROW,
  rightArm: [-1.05, -0.15],
  leftArm: [-1.75, 0.1],
  head: [-0.35, 0.25, -0.08],
  lean: 0.05,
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
/** From one hand to the other. */
const FLIGHT = 0.5;
const HANDS = 7;

/** The three lamps cross in the air; at the end, they stop in front of the visitor. */
function juggled(kind: PropKind, rank: number): PropTrack {
  const shownAt = 0.5 + rank * 0.08;
  return {
    kind,
    placeAt: (seconds) => {
      if (seconds < shownAt) {
        return null;
      }
      const flights = Math.max(0, seconds - FIRST_THROW) / FLIGHT + rank / 3;
      const part = flights % 1;
      const side = Math.floor(flights + rank) % 2 === 0 ? 1 : -1;
      const start = progress(seconds, shownAt, FIRST_THROW);
      const stop = progress(seconds, LAST_CATCH, LAST_CATCH + 0.25, 'snap');
      const x = mix((rank - 1) * 9, mix(-HANDS, HANDS, part) * side, start);
      const y = mix(34, 17 + part * (1 - part) * 84, start);
      return {
        x: mix(x, (rank - 1) * 10, stop),
        y:
          mix(y, rank === 1 ? 11 : 16, stop) +
          Math.sin(seconds * 6 + rank) * 0.6,
        z: mix(9, 14, stop),
        turn: seconds * 3 + rank,
        size:
          progress(seconds, shownAt, shownAt + 0.18, 'snap') -
          progress(seconds, 3.6, 3.85),
      };
    },
  };
}

/** On 15 July 2024, he opens a shop shaped like a frog, that sells froglights: fiche c324. */
export const FROG_LAMPS: GodAnimation = {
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
    ...alternate([THROW, THROW_AGAIN], { from: 1.15, step: 0.25, count: 7 }),
    { at: 3.0, pose: { ...OFFERING, bend: 0.1 }, ease: 'snap' },
    { at: 3.25, pose: OFFERING },
    { at: 3.9, pose: OFFERING },
  ],
  props: [
    {
      kind: 'frog',
      placeAt: (seconds) => {
        const hop = (from: number) => {
          const part = (seconds - from) / 0.42;
          return part > 0 && part < 1 ? part * (1 - part) * 4 : 0;
        };
        return {
          x: 13,
          y: hop(0.35) * 9 + hop(1.4) * 4 + hop(2) * 4 + hop(3) * 7,
          z: 6,
          turn: -0.35,
          size:
            progress(seconds, 0.02, 0.22, 'snap') -
            progress(seconds, 3.6, 3.85),
        };
      },
    },
    juggled('ochre-lamp', 0),
    juggled('green-lamp', 1),
    juggled('violet-lamp', 2),
  ],
  bursts: [
    { at: 0.8, kind: 'dust', count: 8, from: [0, 1, 5], width: 14 },
    {
      at: 1,
      until: 2.8,
      kind: 'firefly',
      count: 26,
      from: [0, 18, 8],
      width: 26,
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
