import {
  alternate,
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import {
  clamp,
  type DrawnPose,
  mix,
} from '../../../../characters/animation/pose';
import type {
  CharacterAnimation,
  PropPlace,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import { arc } from '../../../../characters/animation/toolbox/timing';
import { CAPTAIN_CAP, PLANE, PROPELLER } from './captain-props';

/** In pixels of a skin. */
const LEG = 12;
/** His runway mostly comes from afar: the last of the row, he has no room on his side on a phone. */
const TURN = -0.45;
/** Towards the visitor, or nearly. */
const FACING = -0.25;
/** He leaves with a whole circle: he does not undo it. */
const WHOLE_TURN = 2 * Math.PI;
const FACING_AGAIN = FACING - WHOLE_TURN;

/** In the seconds of the drawing. */
const SALUTES = 0.24;
const PLANE_COMES = SALUTES + 0.18;
const ON_HIS_FEET = PLANE_COMES + 0.24;
const CHECKS = ON_HIS_FEET + 0.3;
const ALL_IS_WELL = CHECKS + 1.2;
export const BACKS_UP = ALL_IS_WELL + 0.3;
const BACK_STEP = 0.45;
/** An odd number: he then stands on his left foot. */
const BACK_STEPS = 3;
export const AT_THE_END = BACKS_UP + BACK_STEP * BACK_STEPS;
const RUNS = AT_THE_END + 0.52;
/** Longer and longer steps: how far, in pixels of a skin, and for how long. */
const STRIDES = [
  [1.5, 0.15],
  [1.9, 0.13],
  [2.2, 0.12],
  [2.5, 0.11],
  [2.9, 0.11],
] as const;
const RUNWAY = STRIDES.reduce((sum, [length]) => sum + length, 0);
/** He takes off a little further than where he put his plane on. */
const PAST_THE_START = 4;
const BACKED = RUNWAY - PAST_THE_START;
const TAKES_OFF = STRIDES.reduce((sum, [, lasts]) => sum + lasts, RUNS);
const CIRCLED = TAKES_OFF + 1.9;
const GREETS = CIRCLED + 0.2;
/** The engine stops. */
const CUT = GREETS + 0.8;
export const PROPELLER_STOPS = CUT + 0.45;
const LOOKS_DOWN = PROPELLER_STOPS + 0.08;
export const UNDERSTANDS = LOOKS_DOWN + 0.24;
const FLAPS = UNDERSTANDS + 0.09;
export const FALLS = FLAPS + 0.42;
export const CRASH = FALLS + 0.17;
const DAZED = CRASH + 0.2;
export const CAP_LANDS = CRASH + 0.98;
const STUNNED = CAP_LANDS + 0.2;
const SPRINGS_UP = STUNNED + 0.12;
const STANDS = SPRINGS_UP + 0.34;
const GLANCES = STANDS + 0.1;
const SECONDS = GLANCES + 0.56;

const TIMING: StoryTiming = {
  beats: [
    { name: 'captain', until: SALUTES, hold: 0.45 },
    { name: 'puts-on-the-plane', until: CHECKS },
    { name: 'checks-the-wings', until: BACKS_UP },
    { name: 'backs-up', until: AT_THE_END },
    { name: 'revs-up', until: RUNS },
    { name: 'runs', until: TAKES_OFF },
    { name: 'flies', until: CIRCLED },
    { name: 'your-captain-speaking', until: CUT },
    { name: 'engine-stops', until: LOOKS_DOWN, hold: 0.15 },
    { name: 'understands', until: UNDERSTANDS, hold: 0.42 },
    { name: 'flaps', until: FALLS },
    { name: 'falls', until: CRASH },
    { name: 'waits-for-his-cap', until: CAP_LANDS },
    { name: 'stunned', until: STUNNED, hold: 0.45 },
    { name: 'springs-up', until: STANDS },
    { name: 'as-if-nothing', until: GLANCES, hold: 0.45 },
    { name: 'did-anyone-see', until: SECONDS },
  ],
};

const SALUTE: DrawnPose = {
  turn: FACING,
  rightArm: [-2.35, -0.1],
  leftArm: [0, 0.06],
  head: [-0.12, 0, 0],
  bend: -0.08,
};
const SALUTE_CUT: DrawnPose = {
  ...SALUTE,
  rightArm: [-1.5, -0.7],
  bend: 0.05,
  head: [0.05, 0, 0],
};
/** How far each leg is opened on his side, with his plane on. */
const APART = 0.12;
/** Both arms are the wings. */
const WEARING: DrawnPose = {
  turn: FACING,
  rightArm: [0.1, -1.35],
  leftArm: [0.1, 1.35],
  rightLeg: [0, -APART],
  leftLeg: [0, APART],
};
const LANDED_IN_IT: DrawnPose = {
  ...WEARING,
  rightArm: [0.1, -1.1],
  leftArm: [0.1, 1.1],
  rightLeg: [-0.4, -0.2],
  leftLeg: [-0.4, 0.2],
  bend: 0.22,
  head: [0.45, 0, 0],
};
/** One wing goes up, and he looks at it; his whole body goes with it. */
const RIGHT_WING: DrawnPose = {
  ...WEARING,
  rightArm: [0.1, -1.75],
  leftArm: [0.1, 1.05],
  lean: -0.1,
  head: [-0.05, -0.8, 0],
};
const LEFT_WING: DrawnPose = {
  ...WEARING,
  rightArm: [0.1, -1.05],
  leftArm: [0.1, 1.75],
  lean: 0.1,
  head: [-0.05, 0.8, 0],
};
/** All clear: chin down, once. */
const ALL_CLEAR: DrawnPose = {
  ...WEARING,
  bend: 0.12,
  head: [0.3, 0, 0],
};
/** How far each foot lands behind the place where he starts, in turns: he ends up halfway between the last two. */
const FOOTFALLS = Array.from(
  { length: BACK_STEPS + 1 },
  (_, step) => (BACKED * step) / (BACK_STEPS - 0.5),
);
/** At the end of the runway, all his weight on the back foot. */
const REVVING: DrawnPose = {
  ...standingOn(BACKED + 1, FOOTFALLS.slice(-2)),
  rightArm: [0.5, -1.2],
  leftArm: [0.5, 1.2],
  bend: 0.42,
  head: [-0.3, 0, 0],
};
const SHAKING: DrawnPose = {
  ...REVVING,
  y: 0.5,
  bend: 0.36,
  rightArm: [0.45, -1.32],
  leftArm: [0.45, 1.32],
};
const FLYING: DrawnPose = {
  rightArm: [0.1, -1.57],
  leftArm: [0.1, 1.57],
  // His legs trail behind
  rightLeg: [0.75, -0.08],
  leftLeg: [0.6, 0.08],
  head: [-0.2, 0, 0],
};
const ALTITUDE = 11;
/** Up there, he greets his passengers. */
const GREETING: DrawnPose = {
  ...SALUTE,
  turn: FACING_AGAIN,
  y: ALTITUDE,
  leftArm: [0.1, 1.5],
  rightLeg: [0.35, -0.1],
  leftLeg: [0.2, 0.1],
};
/** To those on one side of the cabin, then to the others. */
const TO_ONE_SIDE: DrawnPose = {
  ...GREETING,
  y: ALTITUDE + 0.5,
  lean: -0.06,
  head: [-0.05, -0.45, 0],
};
const TO_THE_OTHER_SIDE: DrawnPose = {
  ...GREETING,
  y: ALTITUDE + 0.8,
  lean: 0.06,
  head: [-0.05, 0.5, 0],
};
/** He still salutes: only his plane knows. */
const JOLTED: DrawnPose = {
  ...GREETING,
  y: ALTITUDE - 1.6,
  bend: 0.08,
  rightLeg: [0.1, -0.1],
  leftLeg: [0, 0.1],
};
const LOOKING_DOWN: DrawnPose = {
  ...JOLTED,
  y: ALTITUDE - 1,
  rightArm: [-1.5, -0.6],
  leftArm: [0, 1.2],
  bend: 0.25,
  head: [0.6, 0, 0],
};
/** He understands before he falls. */
const HANGING: DrawnPose = {
  turn: FACING_AGAIN,
  y: ALTITUDE - 1,
  rightArm: [-0.2, -0.75],
  leftArm: [-0.2, 0.75],
  rightLeg: [0, -0.1],
  leftLeg: [0, 0.1],
  bend: -0.06,
  head: [-0.08, 0.25, 0.12],
};
const WINGS_UP: DrawnPose = {
  ...HANGING,
  y: ALTITUDE - 0.4,
  rightArm: [0, -2.2],
  leftArm: [0, 2.2],
  rightLeg: [-0.6, -0.1],
  leftLeg: [0.6, 0.1],
  head: [-0.25, 0, 0],
};
const WINGS_DOWN: DrawnPose = {
  ...WINGS_UP,
  y: ALTITUDE + 0.4,
  rightArm: [0, -0.8],
  leftArm: [0, 0.8],
  rightLeg: [0.6, -0.1],
  leftLeg: [-0.6, 0.1],
};
/** On his bottom. */
const SEATED: DrawnPose = {
  turn: FACING_AGAIN,
  y: 1.5,
  rightArm: [-0.5, -0.9],
  leftArm: [-0.5, 0.9],
  rightLeg: [-1.5, -0.25],
  leftLeg: [-1.5, 0.25],
  bend: 0.3,
  head: [0.3, 0.2, 0],
};
/** He looks at the visitor: nobody saw anything. */
const STUNNED_POSE: DrawnPose = {
  ...SEATED,
  bend: 0.12,
  head: [-0.38, 0.12, 0],
};
const PROUD: DrawnPose = { ...SALUTE, turn: FACING_AGAIN };
/** Without letting go of his salute: did anyone see that? */
const GLANCING: DrawnPose = {
  ...PROUD,
  lean: 0.05,
  bend: 0.02,
  head: [0.02, 0.65, 0],
};

/** That far from where he starts, behind him: he moves where he looks. */
function onRunway(distance: number): DrawnPose {
  return {
    turn: TURN,
    x: -Math.sin(TURN) * distance,
    z: -Math.cos(TURN) * distance,
  };
}

/** The feet are where they are: the legs follow. The first one is the right one, after an odd number of steps. */
function standingOn(
  distance: number,
  [right, left]: readonly number[],
  [rightSide, leftSide]: readonly number[] = [0, 0],
): DrawnPose {
  const legTo = (foot: number) => Math.asin((foot - distance) / LEG);
  return {
    ...onRunway(distance),
    rightLeg: [legTo(right), -rightSide],
    leftLeg: [legTo(left), leftSide],
  };
}

/** Small steps, that never slide: a plane goes backwards with care, an eye behind it. */
function backingUp(): Keyframe[] {
  const images = 9;
  return FOOTFALLS.slice(1).flatMap((lands, step) => {
    const planted = FOOTFALLS[step];
    const lifted = FOOTFALLS[Math.max(0, step - 1)];
    const side = step % 2 === 0 ? 1 : -1;
    return Array.from({ length: images }, (_, image): Keyframe => {
      const part = (image + 1) / images;
      const moved = progress(part, 0.05, 0.85);
      const feet = [planted, mix(lifted, lands, moved)];
      // His feet are apart: each one comes back under him the first time that it is lifted
      const apart = [
        step === 0 ? APART : 0,
        step < 2 ? mix(APART, 0, moved) : 0,
      ];
      const distance = mix(
        (lifted + planted) / 2,
        (planted + lands) / 2,
        mix(part, progress(part, 0, 1), 0.5),
      );
      const start = step === 0 ? progress(part, 0, 1) : 1;
      return {
        at: BACKS_UP + (step + part) * BACK_STEP,
        ease: 'linear',
        pose: {
          ...WEARING,
          ...(side > 0
            ? standingOn(distance, feet, apart)
            : standingOn(distance, feet.reverse(), apart.reverse())),
          turn: mix(FACING, TURN, start),
          lean: 0.05 * side * Math.sin(part * Math.PI),
          y: 0.7 * arc(part, 0, 1),
          bend: 0.06,
          head: [-0.12 * start, 0.85 * start, 0],
        },
      };
    });
  });
}

function running(): Keyframe[] {
  let at = RUNS;
  let left = BACKED;
  return STRIDES.map(([length, lasts], step) => {
    at += lasts;
    left -= length;
    const side = step % 2 === 0 ? -1 : 1;
    const swing = (0.25 + step * 0.15) * side;
    return {
      at,
      ease: 'linear',
      pose: {
        ...onRunway(left),
        y: step * 0.5,
        // He throws himself forward, then the plane straightens him up
        bend: 0.42 - step * 0.08,
        rightArm: [0.2, -1.35],
        leftArm: [0.2, 1.35],
        rightLeg: [swing, 0],
        leftLeg: [-swing, 0],
        head: [-0.2, 0, 0],
      },
    };
  });
}

const CIRCLE = 5.5;
const CIRCLE_STEPS = 16;

/** Around his pedestal, his nose always in front, fast at first; leaning into the turn. */
function circling(): Keyframe[] {
  const { x = 0, z = 0 } = onRunway(-PAST_THE_START);
  return Array.from({ length: CIRCLE_STEPS }, (_, step) => {
    const part = (step + 1) / CIRCLE_STEPS;
    const isBack = progress(part, 0, 1);
    const turn = mix(TURN, FACING_AGAIN, part * (1.4 - 0.4 * part));
    return {
      at: mix(TAKES_OFF, CIRCLED, part),
      ease: 'linear',
      pose: {
        ...FLYING,
        turn,
        x: mix(x, 0, isBack) + CIRCLE * (Math.cos(turn) - Math.cos(TURN)),
        z: mix(z, 0, isBack) + CIRCLE * (Math.sin(TURN) - Math.sin(turn)),
        y:
          mix(2, ALTITUDE, Math.sin((part * Math.PI) / 2)) +
          Math.sin(part * WHOLE_TURN) * 0.9,
        lean: Math.sin(part * Math.PI) * 0.28,
        bend: 0.1 * (1 - part),
      },
    };
  });
}

/** He looks at a wing, it answers with a flap, and he looks a little longer. */
function checking(wing: DrawnPose, from: number): Keyframe[] {
  const lowered: DrawnPose = {
    ...wing,
    lean: 0,
    rightArm: [0.1, -1.35],
    leftArm: [0.1, 1.35],
  };
  return [
    { at: from + 0.14, pose: wing, ease: 'snap' },
    { at: from + 0.26, pose: lowered },
    { at: from + 0.36, pose: wing, ease: 'snap' },
    { at: from + 0.6, pose: { ...wing, bend: 0.06 } },
  ];
}

/** Without his cap, his head goes round. */
function dazed(): Keyframe[] {
  const heads: DrawnPose['head'][] = [
    [0.1, -0.4, 0],
    [0, 0.4, 0],
    [0.08, -0.25, 0],
  ];
  return heads.map((head, rank) => ({
    at: DAZED + (rank + 1) * 0.24,
    pose: {
      ...SEATED,
      bend: 0.32 - (rank % 2) * 0.14,
      lean: (rank % 2 ? 1 : -1) * 0.05,
      head,
    },
  }));
}

const FRAMES: readonly Keyframe[] = [
  { at: 0, pose: {} },
  { at: 0.13, pose: { ...SALUTE, y: 2.5 } },
  { at: SALUTES, pose: SALUTE, ease: 'drop' },
  { at: SALUTES + 0.08, pose: SALUTE_CUT },
  { at: PLANE_COMES, pose: { ...LANDED_IN_IT, y: 0, head: [0.1, 0, 0] } },
  { at: PLANE_COMES + 0.13, pose: { ...WEARING, y: 4 } },
  { at: ON_HIS_FEET, pose: LANDED_IN_IT, ease: 'drop' },
  { at: CHECKS, pose: { ...LANDED_IN_IT, bend: 0.15 } },
  ...checking(RIGHT_WING, CHECKS),
  ...checking(LEFT_WING, CHECKS + 0.6),
  { at: ALL_IS_WELL + 0.14, pose: ALL_CLEAR },
  { at: BACKS_UP, pose: WEARING },
  ...backingUp(),
  ...alternate([REVVING, SHAKING], {
    from: AT_THE_END + 0.12,
    step: 0.05,
    count: 8,
  }),
  // Lower still, and he is gone
  { at: RUNS, pose: { ...REVVING, bend: 0.5 } },
  ...running(),
  ...circling(),
  { at: GREETS, pose: GREETING },
  { at: GREETS + 0.18, pose: TO_ONE_SIDE },
  { at: GREETS + 0.32, pose: { ...TO_ONE_SIDE, y: ALTITUDE + 0.7 } },
  { at: GREETS + 0.52, pose: TO_THE_OTHER_SIDE },
  { at: GREETS + 0.64, pose: { ...TO_THE_OTHER_SIDE, y: ALTITUDE + 0.5 } },
  { at: CUT, pose: GREETING },
  { at: CUT + 0.09, pose: JOLTED },
  { at: CUT + 0.2, pose: { ...JOLTED, y: ALTITUDE - 0.6 } },
  { at: PROPELLER_STOPS - 0.08, pose: JOLTED },
  { at: LOOKS_DOWN, pose: LOOKING_DOWN },
  { at: LOOKS_DOWN + 0.1, pose: LOOKING_DOWN },
  { at: UNDERSTANDS, pose: HANGING },
  ...alternate([WINGS_UP, WINGS_DOWN], { from: FLAPS, step: 0.06, count: 7 }),
  { at: FALLS, pose: WINGS_UP },
  { at: CRASH, pose: SEATED, ease: 'drop' },
  { at: CRASH + 0.1, pose: { ...SEATED, y: 4, bend: 0.1 } },
  { at: DAZED, pose: SEATED, ease: 'drop' },
  ...dazed(),
  { at: CAP_LANDS, pose: { ...SEATED, head: [0.05, 0.1, 0] } },
  {
    at: CAP_LANDS + 0.07,
    pose: { ...SEATED, bend: 0.4, head: [0.4, 0.1, 0] },
  },
  { at: STUNNED, pose: STUNNED_POSE },
  { at: SPRINGS_UP, pose: { ...SEATED, bend: 0.5 } },
  { at: SPRINGS_UP + 0.18, pose: { ...PROUD, y: 7 } },
  { at: STANDS, pose: { ...PROUD, bend: 0.06 }, ease: 'drop' },
  { at: GLANCES, pose: PROUD, ease: 'snap' },
  { at: GLANCES + 0.1, pose: GLANCING },
  { at: GLANCES + 0.24, pose: { ...GLANCING, bend: 0.04 } },
  { at: GLANCES + 0.38, pose: PROUD },
  { at: SECONDS, pose: PROUD },
];

function planeAt(seconds: number): PropPlace {
  const crushed = progress(seconds, CRASH, CRASH + 0.12, 'snap');
  return {
    x: 0,
    y: mix(0, 1.2, crushed),
    z: 0,
    roll: crushed * 0.16,
    size:
      progress(seconds, PLANE_COMES, PLANE_COMES + 0.18, 'snap') -
      progress(seconds, STUNNED, SPRINGS_UP + 0.06),
  };
}

const TURNS_PER_SECOND = 4.5;

/** It starts slowly, then dies with the engine, before he falls: in turns. */
export function propellerTurns(seconds: number): number {
  const starting = BACKS_UP - ON_HIS_FEET;
  const stopping = PROPELLER_STOPS - CUT;
  const started = clamp(seconds - ON_HIS_FEET, 0, starting);
  const running = clamp(seconds, BACKS_UP, CUT) - BACKS_UP;
  const stopped = clamp(seconds - CUT, 0, stopping);
  return (
    TURNS_PER_SECOND *
    (started ** 2 / (2 * starting) +
      running +
      stopped -
      stopped ** 2 / (2 * stopping))
  );
}

/** From up there down to his bottom: his head comes down as much. */
const FALL = 16;

/** Above his head: he falls without it, it stays up there for a moment, then comes down. */
function capHeight(seconds: number): number {
  const left = progress(seconds, FALLS, CRASH, 'drop');
  const back = progress(seconds, CRASH, CAP_LANDS, 'linear');
  return FALL * left * (1 - back) + arc(seconds, CRASH, CAP_LANDS) * 8;
}

/** Askew once it is back on his head, until he stands. */
function capAt(seconds: number): PropPlace {
  const isBack = progress(seconds, CAP_LANDS - 0.1, CAP_LANDS);
  const isStraight = progress(seconds, STANDS, GLANCES, 'snap');
  const { bend, head } = poseAt(FRAMES, seconds);
  // Straight up, even when he bows his head
  const tilt = bend + head[0];
  const height = capHeight(seconds);
  return {
    x: 0,
    y: mix(9, 0, progress(seconds, 0, 0.12, 'drop')) + height * Math.cos(tilt),
    z: -height * Math.sin(tilt),
    turn: progress(seconds, FALLS, CAP_LANDS, 'linear') * WHOLE_TURN,
    spin: 0.2 * isBack * (1 - isStraight),
    size:
      progress(seconds, 0, 0.08, 'snap') -
      progress(seconds, SECONDS - 0.24, SECONDS - 0.03),
  };
}

/**
 * On 6 September 2022, he announces Season 6 as a flight, with its take-off, its crew and its rules on
 * board: « Ici votre commandant de bord », fiche j42.
 */
export const CAPTAIN: CharacterAnimation = {
  caption: '« Ici votre commandant de bord », Saison 6, 2022',
  seconds: SECONDS,
  timing: TIMING,
  zoom: 1,
  frames: FRAMES,
  props: [
    { model: CAPTAIN_CAP, on: 'head', placeAt: capAt },
    { model: PLANE, on: 'waist', placeAt: planeAt },
    {
      model: PROPELLER,
      on: 'waist',
      placeAt: (seconds) => {
        const { y, roll = 0, size } = planeAt(seconds);
        const nose = 11.4;
        return {
          x: 0,
          y: y + 1 - nose * Math.sin(roll),
          z: nose * Math.cos(roll),
          roll,
          spin: propellerTurns(seconds) * WHOLE_TURN,
          size,
        };
      },
    },
  ],
  bursts: [
    // Behind him, from the end of the runway
    {
      at: RUNS - 0.2,
      until: RUNS + 0.2,
      kind: 'dust',
      count: 9,
      from: [5.5, 1, -11.5],
      width: 6,
    },
    {
      at: RUNS + 0.2,
      until: TAKES_OFF,
      kind: 'dust',
      count: 8,
      from: [2, 1, -4.5],
      width: 6,
    },
    {
      at: TAKES_OFF,
      until: CUT,
      kind: 'cloud',
      count: 28,
      from: [-3, 15, -10],
      width: 26,
    },
    {
      at: CUT,
      until: FALLS,
      kind: 'smoke',
      count: 9,
      // Behind his head: his face is what matters
      from: [-11, 24, -4],
      width: 3,
    },
    { at: CRASH, kind: 'dust', count: 16, from: [0, 1, 10], width: 24 },
    // The bags of the passengers
    { at: CRASH, kind: 'luggage', count: 9, from: [2, 10, -4], width: 14 },
  ],
  shocks: [CRASH],
};
