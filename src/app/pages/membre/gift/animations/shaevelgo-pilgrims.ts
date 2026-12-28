import { progress } from '../../../../characters/animation/keyframes';
import {
  complete,
  mix,
  type Pose,
} from '../../../../characters/animation/pose';
import type {
  Guest,
  GuestColors,
  PropTrack,
} from '../../../../characters/animation/story';
import { arc } from '../../../../characters/animation/toolbox/timing';
import { GROUND, onRoad, roadLeft, scenePlace } from './shaevelgo-journey';
import { SNORE } from './shaevelgo-props';

/** From the ground: smaller than him, they are a little further away. */
const SIZE = 0.75;
/** Seated, his legs are flat on the ground: he is as high as they are thick. */
const SEAT = 2;

interface Pilgrim {
  mcUuid: string;
  colors: GuestColors;
  x: number;
  /** Asleep, he leans on the other one; awake, he faces the visitor. */
  turn: number;
  /** Asleep, his head falls on this side: positive to the left of the screen. */
  nod: number;
  /** Between their two heads, there is only room for one arm: his goes straight up, or stays down. */
  inside: { side: 1 | -1; raised: number; open: number };
  /** After the other one. */
  late: number;
  /** Whole turns as he leaps to his feet: his cape flies. */
  turns: number;
}

const CHATON: Pilgrim = {
  mcUuid: 'ff6016e6-1ceb-4f99-b437-a55653b46c38',
  colors: { skin: 0xffd9a0, hair: 0xf5a055, clothes: 0x8a4a2a },
  x: 24.2,
  turn: -0.35,
  nod: -0.32,
  inside: { side: 1, raised: -2.95, open: 0.12 },
  late: 0,
  turns: 1,
};
const DREIDRO: Pilgrim = {
  mcUuid: '0d3c0aa5-cdef-42fc-8f1a-64cdd692ac7c',
  colors: { skin: 0x9a9068, hair: 0xc4c0b2, clothes: 0x6e6748 },
  x: 34.7,
  turn: -0.5,
  nod: 0.34,
  inside: { side: -1, raised: -0.25, open: 0.1 },
  late: 0.07,
  turns: 0,
};

/** Raised by the front: they stay in the frame. */
const OUTSIDE = { raised: -2.95, open: 0.45 };

const JUMP = 0.3;
const SPIN = 0.34;
/** Before they shout, they look at each other. */
const GLANCE = 0.16;
/** Per second of the screen, in radians: they neither freeze nor slow down with the story. */
const HOPS = 7;
const WAVES = 11;

interface Moments {
  /** The monument falls into place: they open their eyes. */
  thud: number;
  /** They understand, and leap to their feet. */
  up: number;
  /** The whole scene has gone away. */
  gone: number;
}

function poseOf(
  { x: home, turn, nod, inside, late, turns }: Pilgrim,
  { thud, up: first }: Moments,
  seconds: number,
  onScreen: number,
): Pose | null {
  const x = home + roadLeft(seconds);
  const size = onRoad(x) * SIZE;
  if (size <= 0) {
    return null;
  }
  const up = first + late;
  const cheers = up + JUMP;
  const rising = progress(seconds, up, up + 0.14, 'snap');
  /** His head goes up long before he does. */
  const waking = progress(seconds, thud + late, thud + late + 0.12, 'snap');
  const sleeping = 1 - waking;
  const glance =
    progress(seconds, first - GLANCE, first - GLANCE + 0.05) -
    progress(seconds, first - 0.04, first);
  const hop =
    // The shock of the monument lifts them off the ground
    arc(seconds, thud, thud + 0.1) * 1.8 +
    arc(seconds, up, cheers) * 2 +
    progress(seconds, cheers, cheers + 0.06) *
      Math.abs(Math.sin(onScreen * HOPS + late * 9)) *
      2.2;
  const breath = Math.sin(onScreen * 2.6 + home) * 0.05;
  const leg = (side: number) =>
    [
      mix(-Math.PI / 2, 0, rising),
      side * mix(0.12, 0.1 + arc(seconds, up, cheers) * 0.4, rising),
    ] as const;
  const arm = (side: number) => {
    const isInside = side === inside.side;
    const waving =
      Math.sin(onScreen * WAVES + side + late * 30) * (isInside ? 0.08 : 0.26);
    const { raised, open } = isInside ? inside : OUTSIDE;
    return [
      mix(-0.55, raised, rising),
      side * mix(-0.12, open + waving, rising),
    ] as const;
  };
  return complete({
    x,
    y: GROUND + hop + mix(SEAT, 0, rising) * size,
    z: 1,
    size,
    turn:
      turn * sleeping +
      turns * 2 * Math.PI * progress(seconds, up + 0.04, up + SPIN),
    // Asleep, he hides the eyes of his skin, that never shut
    head: [
      sleeping * (0.95 + breath) - waking * 0.1,
      inside.side * 0.75 * glance,
      nod * sleeping + waking * Math.sin(onScreen * 5 + home) * 0.12,
    ],
    rightArm: arm(-1),
    leftArm: arm(1),
    rightLeg: leg(-1),
    leftLeg: leg(1),
  });
}

/** In seconds of the screen: they sleep through the holds. */
const SNORE_LIFE = 1.5;
const SNORES = 2;

/** One « Z » after the other, two at a time, up to the thud. */
export function snores(from: number, thud: number): PropTrack[] {
  return Array.from({ length: SNORES }, (_, rank) => {
    return {
      model: SNORE,
      placeAt: (seconds, onScreen = seconds) => {
        const part = (onScreen / SNORE_LIFE + rank / SNORES) % 1;
        if (seconds <= from || seconds >= thud) {
          return null;
        }
        return {
          x: 33 + 7 * part,
          y: 22 + 17 * part,
          z: 4,
          spin: 0.12 * Math.sin(part * 9),
          size:
            progress(seconds, from, from + 0.1) *
            Math.min(1, part * 6, (1 - part) * 6) *
            mix(0.6, 1.05, part),
        };
      },
    };
  });
}

/** LeChatonSousCoke and Dreidro: already there when he arrives, and tired of waiting. */
export function pilgrims(moments: Moments): Guest[] {
  return [CHATON, DREIDRO].map((who) => ({
    mcUuid: who.mcUuid,
    colors: who.colors,
    poseAt: (seconds, onScreen = seconds) => {
      const pose = poseOf(who, moments, seconds, onScreen);
      return pose && scenePlace(pose, seconds, moments.gone);
    },
  }));
}
