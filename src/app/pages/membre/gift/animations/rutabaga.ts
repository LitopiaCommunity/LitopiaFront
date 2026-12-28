import {
  alternate,
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  pulse,
  sizeBetween,
} from '../../../../characters/animation/toolbox/timing';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import {
  ANTENNA,
  ANTENNA_LENGTH,
  EYE,
  FINISH_LINE,
  LEON,
  SPEED_LINE,
  TRAIL,
} from './rutabaga-props';

const EYES_OUT = 0.03;
const LEON_COMES = 0.62;
const SEATED = 1.28;
const REVS = [1.45, 1.67] as const;
const START = 1.86;
/** The front of Léon falls back on the ground: he goes on at his own speed. */
const FLAT = 2.14;
const STOP = 3;
const GLANCE = 3.08;
const VICTORY = 3.56;
const LEAVES = 4.02;
const SECONDS = 4.4;

// --- Léon: he looks to the right of the screen, a little towards the visitor

const LEON_TURN = -0.4;
const LEON_X = -3.5;
const LEON_Z = -5;
/** All that he covers, at full throttle. */
const DISTANCE = 9.5;
/** Where the race ends: under his chin when he stops, well before his nose when he starts. */
const LINE_X = 26.5;
/** He rears up around the end of his foot. */
const TAIL = -15;
const SADDLE: Point = [7, 13.4, 0];

/** Around the tail: how far he is up on it. */
function wheelie(seconds: number): number {
  const revs = Math.max(...REVS.map((at) => pulse(seconds, at, 0.1)));
  const rearing =
    progress(seconds, START, START + 0.12, 'snap') -
    progress(seconds, FLAT - 0.12, FLAT, 'drop');
  const joy = hop(seconds) * 0.02;
  return revs * 0.07 + rearing * 0.3 + joy;
}

function hop(seconds: number): number {
  return (
    3.5 *
    Math.max(
      pulse(seconds, VICTORY + 0.06, 0.13),
      pulse(seconds, VICTORY + 0.32, 0.13),
    )
  );
}

function driven(seconds: number): number {
  return DISTANCE * progress(seconds, FLAT, STOP, 'linear');
}

/** From Léon to the feet of the player: what is on him follows him. */
function onLeon(seconds: number, [x, y, z]: Point): Point {
  const angle = wheelie(seconds);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const along = TAIL + (x - TAIL) * cos - y * sin;
  const up = (x - TAIL) * sin + y * cos;
  const shiver =
    0.35 * Math.sin(seconds * 95) * progress(seconds, SEATED, REVS[0]);
  const trembling = seconds < FLAT ? shiver : 0;
  const forwards = along + driven(seconds) + trembling;
  return [
    LEON_X + forwards * Math.cos(LEON_TURN) + z * Math.sin(LEON_TURN),
    up + hop(seconds) - pulse(seconds, SEATED + 0.05, 0.1) * 0.8,
    LEON_Z - forwards * Math.sin(LEON_TURN) + z * Math.cos(LEON_TURN),
  ];
}

const leonSize = (seconds: number) =>
  sizeBetween(seconds, LEON_COMES, LEAVES + 0.2);

function placedOnLeon(seconds: number, point: Point): PropPlace {
  const [x, y, z] = onLeon(seconds, point);
  return { x, y, z, turn: LEON_TURN, spin: wheelie(seconds) };
}

// --- His eyes: they come first, behind the shoulders of the player, then sit on Léon's head

type Side = 1 | -1;

function antennaAt(
  seconds: number,
  side: Side,
): Required<Omit<PropPlace, 'shade'>> {
  const there = progress(seconds, LEON_COMES - 0.04, LEON_COMES + 0.2);
  const size = leonSize(seconds);
  // The near one makes way for the face of the rider
  const aside =
    side === 1
      ? progress(seconds, SEATED - 0.12, SEATED) -
        progress(seconds, LEAVES, LEAVES + 0.12)
      : 0;
  const [x, y, z] = onLeon(seconds, [
    (19.5 + 3 * aside) * size,
    (12.6 - 3 * aside) * size,
    side * 3 * size,
  ]);
  const bounce =
    Math.sin((seconds - SEATED) * 30) * pulse(seconds, SEATED + 0.12, 0.25);
  const pulled = Math.max(...REVS.map((at) => pulse(seconds, at, 0.12)));
  const lying =
    progress(seconds, START, START + 0.1) - progress(seconds, STOP, GLANCE);
  return {
    x: mix(-side * 3, x, there),
    y: mix(20, y, there),
    z: mix(-6, z, there),
    turn: LEON_TURN * there,
    roll:
      side *
      0.42 *
      there *
      (1 - 0.6 * progress(seconds, VICTORY - 0.1, VICTORY)),
    spin: mix(
      side * 0.72,
      wheelie(seconds) + 0.12 * bounce - 0.16 - 0.3 * pulled - 0.24 * lying,
      there,
    ),
    size:
      progress(seconds, EYES_OUT, EYES_OUT + 0.1, 'snap') -
      progress(seconds, LEAVES, LEAVES + 0.18),
  };
}

/** The top of the antenna: the same turns as the prop itself. */
function tipOf({
  x,
  y,
  z,
  turn,
  roll,
  spin,
  size,
}: ReturnType<typeof antennaAt>): Point {
  const length = ANTENNA_LENGTH * size;
  const along = -length * Math.sin(spin);
  const up = length * Math.cos(spin) * Math.cos(roll);
  const aside = length * Math.cos(spin) * Math.sin(roll);
  return [
    x + along * Math.cos(turn) + aside * Math.sin(turn),
    y + up - 1,
    z - along * Math.sin(turn) + aside * Math.cos(turn),
  ];
}

/** Where an eye looks: 0 at the visitor, positive to the right of the screen. */
const LOOKS: readonly (readonly [at: number, near: number, far: number])[] = [
  [0, 0, 0],
  [0.18, -0.5, -0.5],
  [0.3, 0.5, 0.5],
  [0.42, -0.5, -0.5],
  [0.54, 0.5, 0.5],
  [0.66, 0, 0],
  [START, 0, 0],
  [START + 0.1, 0.8, 0.8],
  [2.42, 0.8, 0.8],
  // Léon has all his time: he looks at the visitor
  [2.56, 0, 0],
  [GLANCE, 0, 0],
  [GLANCE + 0.08, -0.95, -0.7],
  [VICTORY - 0.06, -0.95, -0.7],
  [VICTORY, 0, 0],
];

function lookAt(seconds: number, side: Side): number {
  const next = LOOKS.findIndex(([at]) => at > seconds);
  const from = LOOKS[next === -1 ? LOOKS.length - 1 : next - 1];
  const to = next === -1 ? from : LOOKS[next];
  const eye = side === 1 ? 1 : 2;
  const part = next === -1 ? 1 : progress(seconds, from[0], to[0]);
  return mix(from[eye], to[eye], part);
}

const BLINKS = [2.68, 3.82];

/** His eyelids: 0 up, 1 half-way, 2 down. */
function eyelids(seconds: number): number {
  const closest = Math.min(...BLINKS.map((at) => Math.abs(seconds - at)));
  if (closest < 0.05) {
    return 2;
  }
  return closest < 0.09 ? 1 : 0;
}

function eyeAndAntenna(side: Side): PropTrack[] {
  return [
    { model: ANTENNA, placeAt: (seconds) => antennaAt(seconds, side) },
    {
      model: EYE,
      placeAt: (seconds) => {
        const antenna = antennaAt(seconds, side);
        const [x, y, z] = tipOf(antenna);
        const wide = Math.max(...REVS.map((at) => pulse(seconds, at, 0.12)));
        return {
          x,
          y,
          z,
          turn: lookAt(seconds, side),
          size: antenna.size * (1 + 0.08 * wide),
          shade: eyelids(seconds),
        };
      },
    },
  ];
}

// --- The player

/** No knees: he straddles the neck, his legs forwards. */
const RIDING: DrawnPose = {
  turn: LEON_TURN + Math.PI / 2,
  rightLeg: [-0.8, -0.6],
  leftLeg: [-0.8, 0.6],
};
const HIPS = 12 * Math.cos(0.8) * Math.cos(0.6);

/** On the saddle, wherever Léon is at that second. */
function riding(
  at: number,
  pose: DrawnPose,
  ease?: Keyframe['ease'],
): Keyframe {
  const [x, y, z] = onLeon(at, SADDLE);
  const lean = wheelie(at) + (pose.lean ?? 0);
  return {
    at,
    ease,
    pose: {
      ...RIDING,
      ...pose,
      lean,
      x: x + Math.sin(lean) * HIPS + (pose.x ?? 0),
      y: y - Math.cos(lean) * HIPS + (pose.y ?? 0),
      z,
    },
  };
}

/** Both hands on the antennas: as straight as before when the chest leans. */
function holding(bend: number, head: DrawnPose['head']): DrawnPose {
  return {
    bend,
    rightArm: [-1.45 - bend, 0.1],
    leftArm: [-1.45 - bend, -0.1],
    head,
  };
}

const NO: DrawnPose = {
  rightArm: [-2.35, -0.15],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  head: [-0.12, 0.5, 0],
  bend: -0.06,
};
const NO_AGAIN: DrawnPose = {
  ...NO,
  rightArm: [-2.35, -0.75],
  head: [-0.12, -0.5, 0],
};
const SHOWING: DrawnPose = {
  x: -13,
  z: 2,
  turn: 0.2,
  rightArm: [0.2, -0.7],
  leftArm: [-0.5, 1.75],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.2],
  head: [-0.15, 0.3, -0.1],
  lean: 0.12,
};
const READY = holding(0.12, [0, -0.8, 0]);
const THROTTLE = holding(0.42, [-0.3, -0.7, 0]);
const RACING = holding(0.36, [-0.36, -0.7, 0]);
const RACING_ON: DrawnPose = {
  ...holding(0.46, [-0.44, -0.7, 0.08]),
  y: 0.7,
};
const REARING: DrawnPose = {
  ...holding(0.05, [-0.3, -0.8, 0]),
  rightLeg: [-1.2, -0.7],
  leftLeg: [-1.2, 0.7],
};
const PUZZLED = holding(0.2, [0.15, -0.65, 0]);
const FACE_TO_FACE = holding(0, [0.08, -0.6, 0.14]);
const WINNER: DrawnPose = {
  turn: 0.8,
  rightArm: [-0.2, -2.7],
  leftArm: [-0.2, 2.5],
  head: [-0.3, -0.6, 0],
  bend: -0.12,
};
const WINNER_AGAIN: DrawnPose = {
  ...WINNER,
  rightArm: [-0.2, -2.2],
  leftArm: [-0.2, 2],
};

const WIND = [
  { y: 30, z: -10, from: 0 },
  { y: 17, z: 13, from: 0.09 },
  { y: 36, z: 4, from: 0.17 },
  { y: 9, z: -12, from: 0.23 },
];

/** From the right to the left of the screen, again and again. */
function windLine({ y, z, from }: (typeof WIND)[number]): PropTrack {
  return {
    model: SPEED_LINE,
    placeAt: (seconds) => {
      const since = seconds - START - from;
      const isBlowing = since > 0 && seconds < 2.95;
      const part = (since / 0.3) % 1;
      return isBlowing
        ? { x: mix(38, -24, part), y, z, size: Math.sin(part * Math.PI) }
        : null;
    },
  };
}

/**
 * On 5 January 2022, while the houses of the spawn are argued about, he says « ah nan moi j'ai un escargot »:
 * his own is Léon, a huge snail of pale planks whose eyes hang from antennas made of fences. In May, the chat still
 * makes a pun on it. He never rode it: that is our joke. Fiches rutabaga, c256, s5-escargot-de-rutabaga and
 * crea-2021-2023-leon-l-escargot-la-maison-de-rutabaga.
 */
export const STORY: CharacterStory = {
  aura: 'glint',
  animation: {
    caption: '« moi j’ai un escargot » : Léon, sa maison, 2022',
    seconds: SECONDS,
    zoom: 1,
    frames: [
      { at: 0, pose: {} },
      { at: 0.12, pose: { ...NO, y: 1.5 }, ease: 'snap' },
      ...alternate([NO_AGAIN, NO], { from: 0.26, step: 0.12, count: 3 }),
      { at: 0.76, pose: SHOWING, ease: 'snap' },
      { at: 0.94, pose: SHOWING },
      {
        at: 1.04,
        pose: {
          ...SHOWING,
          bend: 0.45,
          rightArm: [0.9, -0.3],
          leftArm: [0.9, 0.3],
          rightLeg: [-0.6, -0.3],
          leftLeg: [-0.6, 0.3],
          lean: 0,
        },
      },
      {
        at: 1.17,
        pose: {
          ...RIDING,
          x: -2,
          y: 16,
          z: 11,
          rightArm: [0, -2.2],
          leftArm: [0, 2.2],
          head: [-0.1, -0.5, 0],
        },
      },
      riding(SEATED, { ...READY, bend: 0.35 }, 'drop'),
      riding(REVS[0] - 0.09, READY),
      ...REVS.flatMap((at) => [
        riding(at, THROTTLE, 'snap'),
        riding(at + 0.11, READY),
      ]),
      riding(START + 0.12, REARING, 'snap'),
      riding(FLAT - 0.12, REARING),
      riding(FLAT, RACING, 'drop'),
      ...Array.from({ length: 12 }, (_, rank) =>
        riding(FLAT + 0.065 * (rank + 1), rank % 2 ? RACING : RACING_ON),
      ),
      riding(STOP, RACING),
      riding(GLANCE, PUZZLED),
      riding(GLANCE + 0.1, FACE_TO_FACE),
      riding(VICTORY - 0.1, { ...FACE_TO_FACE, bend: 0.15 }),
      riding(VICTORY + 0.05, { ...WINNER, y: 1 }, 'snap'),
      riding(VICTORY + 0.18, WINNER_AGAIN),
      riding(VICTORY + 0.31, { ...WINNER, y: 1 }),
      riding(LEAVES - 0.06, WINNER_AGAIN),
      {
        at: LEAVES + 0.12,
        pose: { ...WINNER, head: [-0.2, 0, 0], x: 5, y: 11, z: 6, turn: 0.3 },
      },
      {
        at: LEAVES + 0.28,
        pose: {
          bend: 0.3,
          rightArm: [0.3, -0.4],
          leftArm: [0.3, 0.4],
          rightLeg: [-0.4, -0.2],
          leftLeg: [-0.4, 0.2],
        },
        ease: 'drop',
      },
      { at: SECONDS, pose: {} },
    ],
    props: [
      {
        model: LEON,
        placeAt: (seconds) => ({
          ...placedOnLeon(seconds, [0, 0, 0]),
          size: leonSize(seconds),
        }),
      },
      ...eyeAndAntenna(1),
      ...eyeAndAntenna(-1),
      {
        model: TRAIL,
        placeAt: (seconds) => ({
          x: LEON_X - 1,
          y: 0,
          z: LEON_Z + 0.5,
          turn: LEON_TURN,
          size:
            seconds > SEATED ? sizeBetween(seconds, SEATED, LEAVES + 0.2) : 0,
        }),
      },
      {
        model: FINISH_LINE,
        placeAt: (seconds) => ({
          x: LINE_X * Math.cos(LEON_TURN),
          y: 0,
          z: LEON_Z - LINE_X * Math.sin(LEON_TURN),
          turn: LEON_TURN,
          size: sizeBetween(seconds, SEATED + 0.05, LEAVES + 0.2),
        }),
      },
      ...WIND.map(windLine),
    ],
    bursts: [
      { at: 0.08, kind: 'glint', count: 6, from: [0, 32, -4], width: 26 },
      {
        at: LEON_COMES + 0.05,
        kind: 'cloud',
        count: 6,
        from: [4, 3, 8],
        width: 26,
      },
      { at: SEATED, kind: 'dust', count: 10, from: [6, 1, 12], width: 26 },
      ...REVS.map((at) => ({
        at,
        kind: 'smoke' as const,
        count: 5,
        from: [-18, 6, 2] as const,
        width: 3,
      })),
      { at: START, kind: 'smoke', count: 12, from: [-18, 5, 2], width: 7 },
      { at: FLAT, kind: 'dust', count: 8, from: [-5, 1, 10], width: 10 },
      {
        at: FLAT + 0.1,
        until: STOP - 0.1,
        kind: 'sweat',
        count: 6,
        from: [6, 32, 4],
        width: 6,
      },
      { at: VICTORY, kind: 'gold', count: 16, from: [10, 30, -6], width: 20 },
      {
        at: VICTORY,
        kind: 'confetti',
        count: 20,
        from: [12, 26, -8],
        width: 30,
      },
      { at: LEAVES + 0.1, kind: 'cloud', count: 8, from: [6, 6, 4], width: 26 },
    ],
    shocks: [SEATED, FLAT],
  },
};
