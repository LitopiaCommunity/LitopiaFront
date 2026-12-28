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

/** The first chicken lands on his hood. */
const POF = 0.27;
/** It bends down to look at him, and he looks up. */
const FACE_TO_FACE = 0.8;
/** The three others, one after the other. */
const LANDINGS = [1.2, 1.33, 1.46] as const;
const READY = 1.72;
const TOP = 1.94;
const LANDED = 2.14;
const BEAT = 0.27;
const BEATS = 4;
const PECK = LANDED + (BEATS - 1) * BEAT;
const PARTY_OVER = LANDED + BEATS * BEAT + 0.06;
const LAID = 3.56;
const CAUGHT = 3.9;
const SECONDS = 4.4;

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
const SQUASHED: DrawnPose = {
  ...GRUMPY,
  rightLeg: [-0.62, -0.34],
  leftLeg: [0.5, 0.34],
  bend: 0.2,
  head: [0.36, 0, 0.1],
};
/** From the side: his nose against its beak. */
const LOOKING_UP: DrawnPose = {
  ...GRUMPY,
  turn: -0.98,
  head: [-0.4, 0, 0],
  bend: -0.05,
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
  { at: POF, pose: GRUMPY },
  { at: POF + 0.07, pose: SQUASHED, ease: 'snap' },
  { at: POF + 0.2, pose: { ...GRUMPY, y: 1.2 } },
  { at: POF + 0.3, pose: GRUMPY },
  { at: FACE_TO_FACE, pose: LOOKING_UP },
  { at: LANDINGS[0], pose: LOOKING_UP },
  { at: LANDINGS[0] + 0.09, pose: GLANCE_LEFT, ease: 'snap' },
  { at: LANDINGS[1] + 0.01, pose: GLANCE_LEFT },
  { at: LANDINGS[1] + 0.1, pose: GLANCE_RIGHT, ease: 'snap' },
  { at: LANDINGS[2] + 0.01, pose: GLANCE_RIGHT },
  { at: LANDINGS[2] + 0.1, pose: GLANCE_DOWN, ease: 'snap' },
  { at: READY, pose: WOUND_UP },
  { at: TOP, pose: POYO, ease: 'snap' },
  { at: LANDED, pose: TOUCHDOWN, ease: 'drop' },
  ...danced(0),
  ...danced(1),
  ...danced(2),
  { at: PECK + 0.09, pose: DRAWN_BACK, ease: 'snap' },
  { at: PECK + 0.18, pose: PECKING, ease: 'drop' },
  { at: PECK + BEAT, pose: PECKING },
  { at: PARTY_OVER, pose: INNOCENT, ease: 'snap' },
  { at: CAUGHT - 0.22, pose: INNOCENT },
  { at: CAUGHT - 0.08, pose: CATCHING, ease: 'snap' },
  { at: CAUGHT, pose: CATCHING },
  { at: CAUGHT + 0.06, pose: { ...CATCHING, rightArm: [-0.72, -0.88] } },
  { at: CAUGHT + 0.16, pose: CATCHING },
  { at: SECONDS, pose: CATCHING },
];

/** What all the chickens do together, from the crouch to the last peck. */
function partying(seconds: number): Omit<BirdPose, 'x' | 'z'> {
  const crouched = pulse(seconds, READY, 0.16);
  const jumping = arc(seconds, READY, LANDED);
  const pecking = pulse(seconds, PECK + 0.21, 0.13);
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

/** On his hood until the very end. */
function perched(seconds: number): BirdPose | null {
  const { y, lean = 0, nod = 0, sway, flap = 0 } = partying(seconds);
  const falling = 1 - progress(seconds, 0.02, POF, 'drop');
  const curious =
    progress(seconds, POF + 0.22, FACE_TO_FACE) -
    progress(seconds, LANDINGS[0], LANDINGS[0] + 0.12);
  const laying = pulse(seconds, LAID, 0.13);
  const bounce = pulse(seconds, POF + 0.17, 0.1);
  return {
    x: 0,
    // He already carries it up: it only flies a little higher
    y: -1 + falling * 15 + bounce * 1.6 + y * 0.3 + laying * 1.8,
    z: -0.5 + curious * 2.6,
    lean: lean * 0.6 + curious * 0.5,
    nod: nod + curious * 1.2,
    sway: (sway ?? 0) + Math.sin(seconds * 60) * laying * 0.12,
    flap: flap + falling * 1.7 + bounce * 1.2 + laying * 1.1,
    size: sizeBetween(seconds, -0.08, SECONDS - 0.06),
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
  return (seconds: number): BirdPose | null => {
    const { y, flap = 0, ...dance } = partying(seconds);
    const falling = 1 - progress(seconds, lands - 0.24, lands, 'drop');
    const bounce = pulse(seconds, lands + 0.1, 0.09);
    return {
      ...dance,
      x,
      y: y + falling * height + bounce * 1.5,
      z,
      turn: turn * (1 - progress(seconds, READY - 0.1, READY)),
      flap: flap + falling * 1.8 + bounce,
      size: 1.08 * sizeBetween(seconds, lands - 0.3, PARTY_OVER + 0.12),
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
        size: sizeBetween(seconds, READY + 0.04, PARTY_OVER + 0.1),
      };
    },
  };
}

/** From under the chicken, over the edge of the hood, into his hand. */
const EGG_PATH = [
  { at: LAID, x: -2, y: 34.5, z: 1 },
  { at: LAID + 0.14, x: -6.4, y: 34, z: 2 },
  { at: CAUGHT, x: -13.5, y: 22.5, z: 5 },
] as const;

function eggAt(seconds: number) {
  const [laid, edge, hand] = EGG_PATH;
  const rolled = progress(seconds, laid.at, edge.at, 'drop');
  const flown = progress(seconds, edge.at, hand.at, 'linear');
  const bounce = pulse(seconds, CAUGHT + 0.08, 0.08);
  return {
    x: mix(mix(laid.x, edge.x, rolled), hand.x, flown),
    y: mix(mix(laid.y, edge.y, rolled), hand.y, flown * flown) + bounce * 1.6,
    z: mix(mix(laid.z, edge.z, rolled), hand.z, flown),
    spin: (rolled + flown) * Math.PI,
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
      ...sung(LANDED + BEAT, 1),
      ...sung(LANDED + BEAT * 2.4, -1),
      puff(PARTY_OVER, [LEFT_GUEST.x, 5, 6], 5),
      puff(PARTY_OVER, [RIGHT_GUEST.x, 5, 6], 5),
      puff(PARTY_OVER, [FRONT_GUEST.x, 4, 12], 4),
      puff(PARTY_OVER, [-20.5, 27, -4], 3),
      puff(PARTY_OVER, [20.5, 27, -4], 3),
      puff(LAID, [-2, 35, 2], 3),
      puff(SECONDS - 0.28, [0, 37, 2], 4),
    ],
    shocks: [POF, LANDED],
  },
};
