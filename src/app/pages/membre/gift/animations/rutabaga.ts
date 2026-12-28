import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import {
  arc,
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

/** He says no three times, on his own first: then something behind him says it too. */
const SAYS_NO = [0.12, 0.26, 0.38, 0.5] as const;
const EYES_OUT = 0.2;
const ME = 0.58;
const LEON_COMES = 0.62;
/** « Look at him », then « well? » to the visitor. */
const PRESENTED = 0.82;
const SHOWN = 0.94;
const SEATED = 1.28;
const SEES_THE_LINE = 1.5;
const REVS = [1.6, 1.82] as const;
const HUSH = 1.94;
const START = 2.01;
/** Léon is up on his tail: everybody expects a rocket. */
const REARED = 2.17;
/** The front of Léon falls back on the ground: he goes on at his own speed. */
export const FLAT = 2.29;
/** At that speed, he must have left everybody behind: he checks. */
const LOOKS_BEHIND = FLAT + 0.9;
const NOBODY = LOOKS_BEHIND + 0.7;
/** The rider gallops, Léon has all his time: he looks at the visitor, then at the line again. */
const BORED = NOBODY + 0.15;
const BACK_TO_IT = BORED + 1.35;
export const STOP = BACK_TO_IT + 0.8;
const LOOKED_DOWN = STOP + 0.2;
const GLANCE = STOP + 0.36;
export const FACING = GLANCE + 0.26;
const BLINKED = FACING + 0.24;
export const VICTORY = BLINKED + 0.12;
const HOP = 0.26;
const SETTLED = VICTORY + 2 * HOP + 0.14;
const LEAVES = SETTLED + 0.02;
const SECONDS = LEAVES + 0.4;

// --- Léon: he looks to the right of the screen, a little towards the visitor

const LEON_TURN = -0.4;
const LEON_X = -3.5;
const LEON_Z = -5;
/** All that he covers, at full throttle. */
const DISTANCE = 9.5;
/** Where the race ends: under his chin when he stops, well before his nose when he starts. */
const LINE_X = 27.8;
/** He rears up around the end of his foot. */
const TAIL = -15;
const SADDLE: Point = [7, 13.4, 0];

/** As `pulse`, but round: a rev swells and falls back, it does not click. */
function swell(seconds: number, at: number, width: number): number {
  const part = pulse(seconds, at, width);
  return part * part * (3 - 2 * part);
}

/** Around the tail: how far he is up on it. */
function wheelie(seconds: number): number {
  const [first, second] = REVS.map((at) => swell(seconds, at, 0.1));
  const rearing =
    progress(seconds, START, START + 0.12, 'snap') -
    progress(seconds, REARED, FLAT, 'drop');
  const joy = hop(seconds) * 0.02;
  return first * 0.1 + second * 0.17 + rearing * 0.3 + joy;
}

function hop(seconds: number): number {
  return (
    3.5 *
    Math.max(
      arc(seconds, VICTORY, VICTORY + HOP),
      arc(seconds, VICTORY + HOP, VICTORY + 2 * HOP),
    )
  );
}

export function driven(seconds: number): number {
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
  [0, -0.5, -0.5],
  // « No », as he does, a little late
  [SAYS_NO[1] + 0.03, -0.5, -0.5],
  [SAYS_NO[2] + 0.03, 0.5, 0.5],
  [SAYS_NO[3] + 0.03, -0.5, -0.5],
  [ME + 0.03, 0, 0],
  [SEATED + 0.08, 0, 0],
  [SEATED + 0.18, 0.8, 0.8],
  [SEES_THE_LINE, 0.8, 0.8],
  [SEES_THE_LINE + 0.07, 0, 0],
  [START, 0, 0],
  [START + 0.1, 0.8, 0.8],
  [BORED, 0.8, 0.8],
  [BORED + 0.14, 0, 0],
  [BACK_TO_IT, 0, 0],
  [BACK_TO_IT + 0.14, 0.8, 0.8],
  [GLANCE, 0.8, 0.8],
  [GLANCE + 0.12, -0.95, -0.7],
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

/** When his eyelids are down, and for how long: a wink of an eye, or the sigh of somebody who has seen worse. */
const BLINKS = [
  { at: 0.88, shut: 0.025 },
  { at: BORED + 0.85, shut: 0.17 },
  { at: FACING + 0.12, shut: 0.05 },
  { at: VICTORY + 0.4, shut: 0.05 },
];

/** His eyelids: 0 up, 1 half-way, 2 down. */
function eyelids(seconds: number): number {
  return Math.max(
    ...BLINKS.map(({ at, shut }) => {
      const away = Math.abs(seconds - at);
      if (away < shut) {
        return 2;
      }
      return away < shut * 1.9 ? 1 : 0;
    }),
  );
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
  rightArm: [-2.35, 0.1],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  head: [-0.12, 0.5, 0],
  bend: -0.06,
  lean: -0.07,
};
const NO_AGAIN: DrawnPose = {
  ...NO,
  rightArm: [-2.35, -0.95],
  head: [-0.12, -0.5, 0],
  lean: 0.07,
};
/** « Me… »: his hand on his chest. */
const ME_I_HAVE: DrawnPose = {
  rightArm: [-1.15, 0.75],
  leftArm: [0.1, 0.35],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  head: [-0.2, 0, 0.14],
  bend: -0.14,
};
/** Then to the visitor: « well? ». */
const SO_PROUD: DrawnPose = {
  x: -13,
  z: 2,
  turn: 0.2,
  rightArm: [0.2, -0.7],
  leftArm: [-0.5, 1.75],
  rightLeg: [0, -0.3],
  leftLeg: [0, 0.2],
  head: [-0.15, 0.1, 0.16],
  lean: 0.12,
};
/** His whole arm towards Léon, and his eyes too. */
const PRESENTING: DrawnPose = {
  ...SO_PROUD,
  head: [-0.1, 0.95, -0.1],
  lean: 0.04,
};
/** Nose towards the line: there is a race. */
const EYEING = holding(0.26, [-0.12, -0.35, 0]);
const READY = holding(0.12, [0, -0.8, 0]);
/** Before the leap: everything goes down, chin on the antennas. */
const CROUCHING = holding(0.5, [-0.25, -0.6, 0]);
const THROTTLE = holding(0.66, [-0.3, -0.7, 0]);
/** His heels in the ribs of Léon, who has none: it lifts him off the saddle. */
const SPURRING: DrawnPose = {
  rightLeg: [-0.3, -0.7],
  leftLeg: [-0.3, 0.7],
  y: 0.4,
};
const RACING = holding(0.36, [-0.36, -0.7, 0]);
const RACING_ON: DrawnPose = {
  ...SPURRING,
  ...holding(0.52, [-0.5, -0.7, 0.1]),
};
/** Over his shoulder, one hand still on an antenna. */
const LOOKING_BEHIND: DrawnPose = {
  ...holding(0.12, [-0.05, -1.5, 0]),
  turn: 0.4,
  rightArm: [0.35, -0.8],
};
const LOOKING_BEHIND_ON: DrawnPose = {
  ...LOOKING_BEHIND,
  ...SPURRING,
  bend: 0.22,
};
/** Even lower: it must be a matter of drag. */
const FASTER = holding(0.6, [-0.6, -0.6, 0]);
const FASTER_ON: DrawnPose = {
  ...SPURRING,
  ...holding(0.78, [-0.74, -0.6, -0.1]),
};
const REARING: DrawnPose = {
  ...holding(0.05, [-0.3, -0.8, 0]),
  rightLeg: [-1.2, -0.7],
  leftLeg: [-1.2, 0.7],
};
/** He sits up and leans over the flank of Léon: is that the line, down there? */
const LOOKING_DOWN: DrawnPose = {
  turn: 0.45,
  bend: 0.22,
  head: [0.1, 0.35, 0.1],
  rightArm: [0.3, -0.9],
  leftArm: [-1.3, 0.3],
  y: 1.5,
};
/** A second look, from closer: it is. */
const LOOKING_CLOSER: DrawnPose = {
  ...LOOKING_DOWN,
  bend: 0.5,
  head: [0.05, 0.45, -0.25],
  rightArm: [0.7, -1.1],
};
const FACE_TO_FACE = holding(-0.1, [0.02, -0.42, 0.2]);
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
    placeAt: (seconds, onScreen = seconds) => {
      const isBlowing = seconds > START + from && seconds < STOP - 0.2 - from;
      const part = ((onScreen + from) / 0.3) % 1;
      return isBlowing
        ? { x: mix(38, -24, part), y, z, size: Math.sin(part * Math.PI) }
        : null;
    },
  };
}

const GALLOP_STEP = 0.085;

/** The two poses between which he goes up and down, by then. */
function gallopAt(seconds: number): [low: DrawnPose, high: DrawnPose] {
  if (seconds > LOOKS_BEHIND && seconds < NOBODY) {
    return [LOOKING_BEHIND, LOOKING_BEHIND_ON];
  }
  return seconds < BACK_TO_IT ? [RACING, RACING_ON] : [FASTER, FASTER_ON];
}

/** Up and down, much faster than anything around him. */
const GALLOP: Keyframe[] = Array.from(
  { length: Math.floor((STOP - FLAT) / GALLOP_STEP - 0.5) },
  (_, rank) => {
    const at = FLAT + GALLOP_STEP * (rank + 1);
    return riding(at, gallopAt(at)[rank % 2 ? 0 : 1]);
  },
);

/** What moves is quick, what is looked at is held; only the race takes its time, since it is one of a snail. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'oh-no', until: SAYS_NO[0], lasts: 0.14 },
    { name: 'says-no', until: SAYS_NO[3], lasts: 0.72 },
    { name: 'me', until: ME, lasts: 0.16, hold: 0.3 },
    { name: 'shows-leon', until: PRESENTED, lasts: 0.3, hold: 0.25 },
    { name: 'so-proud', until: SHOWN, lasts: 0.2, hold: 0.3 },
    { name: 'gathers', until: 1.04, lasts: 0.2, hold: 0.1 },
    { name: 'leaps-on', until: SEATED, lasts: 0.28 },
    { name: 'sees-the-line', until: SEES_THE_LINE, lasts: 0.36, hold: 0.28 },
    { name: 'revs', until: 1.71, lasts: 0.36 },
    { name: 'revs-again', until: HUSH, lasts: 0.4, hold: 0.25 },
    { name: 'rears-up', until: REARED, lasts: 0.26, hold: 0.22 },
    { name: 'falls-flat', until: FLAT, lasts: 0.13 },
    { name: 'flat-out', until: LOOKS_BEHIND },
    { name: 'nobody-behind', until: BORED },
    { name: 'bored', until: BACK_TO_IT },
    { name: 'even-faster', until: STOP },
    { name: 'looks-down', until: LOOKED_DOWN, hold: 0.15 },
    { name: 'looks-closer', until: GLANCE, hold: 0.12 },
    { name: 'face-to-face', until: FACING, hold: 0.3 },
    { name: 'blinks', until: BLINKED },
    { name: 'did-we-win', until: VICTORY },
    { name: 'winners', until: SETTLED, hold: 0.35 },
    { name: 'leaves', until: SECONDS },
  ],
};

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
    timing: TIMING,
    frames: [
      { at: 0, pose: {} },
      { at: SAYS_NO[0], pose: { ...NO, y: 1.5 }, ease: 'snap' },
      { at: SAYS_NO[1], pose: NO_AGAIN },
      { at: SAYS_NO[2], pose: NO },
      { at: SAYS_NO[3], pose: NO_AGAIN },
      { at: ME, pose: ME_I_HAVE, ease: 'snap' },
      { at: 0.76, pose: PRESENTING, ease: 'snap' },
      { at: PRESENTED, pose: PRESENTING },
      { at: SHOWN, pose: SO_PROUD, ease: 'snap' },
      {
        at: 1.04,
        pose: {
          ...SO_PROUD,
          bend: 0.45,
          rightArm: [0.9, -0.3],
          leftArm: [0.9, 0.3],
          rightLeg: [-0.6, -0.3],
          leftLeg: [-0.6, 0.3],
          lean: 0,
        },
      },
      {
        at: 1.14,
        pose: {
          ...RIDING,
          x: -2,
          y: 16,
          z: 11,
          rightArm: [0, -2.2],
          leftArm: [0, 2.2],
          head: [-0.1, -0.5, 0],
        },
        ease: 'linear',
      },
      riding(SEATED, { ...READY, bend: 0.35 }, 'drop'),
      riding(SEATED + 0.09, READY),
      riding(SEES_THE_LINE - 0.05, EYEING),
      riding(SEES_THE_LINE, EYEING),
      ...REVS.flatMap((at) => [
        riding(at, THROTTLE, 'snap'),
        riding(at + 0.11, READY),
      ]),
      riding(HUSH, READY),
      riding(START, CROUCHING),
      riding(START + 0.12, REARING, 'snap'),
      riding(REARED, REARING),
      riding(FLAT, RACING, 'drop'),
      ...GALLOP,
      riding(STOP, FASTER),
      riding(LOOKED_DOWN, LOOKING_DOWN, 'snap'),
      riding(GLANCE, LOOKING_CLOSER),
      riding(FACING, FACE_TO_FACE, 'snap'),
      riding(BLINKED, FACE_TO_FACE),
      riding(VICTORY, { ...FACE_TO_FACE, bend: 0.4 }),
      riding(VICTORY + HOP / 2, { ...WINNER, y: 1 }, 'snap'),
      riding(VICTORY + HOP, WINNER_AGAIN, 'drop'),
      riding(VICTORY + 1.5 * HOP, { ...WINNER, y: 1 }, 'snap'),
      riding(VICTORY + 2 * HOP, WINNER_AGAIN, 'drop'),
      riding(SETTLED, WINNER, 'snap'),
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
          size: sizeBetween(seconds, SEATED, LEAVES + 0.2),
        }),
      },
      ...WIND.map(windLine),
    ],
    bursts: [
      {
        at: EYES_OUT + 0.02,
        kind: 'glint',
        count: 6,
        from: [0, 32, -4],
        width: 26,
      },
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
        count: 6,
        from: [-18, 6, 2] as const,
        width: 3,
      })),
      { at: START, kind: 'smoke', count: 12, from: [-18, 5, 2], width: 7 },
      { at: FLAT, kind: 'dust', count: 8, from: [-5, 1, 10], width: 10 },
      {
        at: FLAT + 0.1,
        until: STOP - 0.1,
        kind: 'sweat',
        count: 12,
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
