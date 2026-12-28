import {
  type CharacterAnimation,
  type PropPlace,
} from '../../../../characters/animation/story';
import type { StoryTiming } from '../../../../characters/animation/story-clock';
import {
  alternate,
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { Burst } from '../../../../characters/animation/particles';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';
import { MACHINE, ICE } from './ice-cubes-props';

/** The machine appears right next to him: he jumps. */
const STARTLED: DrawnPose = {
  turn: -0.5,
  y: 3,
  bend: -0.12,
  rightArm: [-0.5, -1.2],
  leftArm: [-0.5, 1.2],
  head: [-0.2, -0.4, 0],
};
/** « Is it me, or is it warm? » */
const WONDERING: DrawnPose = {
  turn: -0.7,
  bend: 0.18,
  rightArm: [0.15, -0.35],
  leftArm: [0.15, 0.35],
  rightLeg: [0, -0.12],
  leftLeg: [0, 0.12],
  head: [0.12, -0.2, -0.12],
};
/** His nose closer to it. */
const SNIFFING: DrawnPose = {
  ...WONDERING,
  bend: 0.26,
  lean: 0.05,
  head: [0, -0.25, 0.18],
};
/** One hand over the top of the machine. */
const FEELING_IT: DrawnPose = {
  ...WONDERING,
  turn: -0.85,
  bend: 0.3,
  rightArm: [-1.4, -0.05],
  leftArm: [0.5, 0.35],
  rightLeg: [-0.2, -0.1],
  leftLeg: [0.25, 0.1],
};
/** Should he? The hand goes there, and stops on its way. */
const HESITATING: DrawnPose = {
  ...FEELING_IT,
  turn: -0.75,
  bend: 0.14,
  rightArm: [-0.95, -0.2],
  leftArm: [0.3, 0.35],
  head: [0.08, -0.25, 0.08],
};
/** Thrown back by the burn, he stays there: near enough to see it, out of its smoke. */
const BACK = 5;
/** 110 °C: the hand leaves, and all of him with it. */
const BURNT: DrawnPose = {
  x: BACK * 0.7,
  turn: -0.6,
  y: 4,
  bend: -0.32,
  rightArm: [-2.5, -0.5],
  leftArm: [-0.4, 1.4],
  rightLeg: [-0.7, -0.15],
  leftLeg: [-0.1, 0.2],
  head: [-0.4, -0.2, 0.1],
};
/** Back on his feet, his hand well away from it. */
const SMARTING: DrawnPose = {
  ...BURNT,
  x: BACK,
  y: 0,
  bend: -0.1,
  rightArm: [-1.7, -0.35],
  leftArm: [-0.2, 0.7],
  rightLeg: [-0.1, -0.15],
  leftLeg: [0.15, 0.15],
  head: [0, -0.45, 0.15],
};
const PANIC: DrawnPose = {
  x: BACK,
  turn: -0.6,
  rightArm: [-0.4, -2.5],
  leftArm: [-0.4, 1.3],
  rightLeg: [-0.6, -0.1],
  leftLeg: [0.3, 0.1],
  head: [0.1, -0.35, 0.18],
  y: 2.5,
};
const PANIC_AGAIN: DrawnPose = {
  x: BACK,
  turn: -0.35,
  rightArm: [-0.4, -1.3],
  leftArm: [-0.4, 2.5],
  rightLeg: [0.3, -0.1],
  leftLeg: [-0.6, 0.1],
  head: [0.1, 0.35, -0.18],
};
/** His chin in his hand, an eye on the machine. */
const THINKING: DrawnPose = {
  x: BACK,
  turn: -0.35,
  bend: 0.06,
  rightArm: [-1.95, 0.62],
  leftArm: [-0.95, -0.7],
  rightLeg: [-0.1, -0.1],
  leftLeg: [0.1, 0.14],
  head: [-0.05, -0.5, 0.14],
};
/** What could possibly be cold? */
const SEARCHING: DrawnPose = {
  ...THINKING,
  turn: 0.3,
  bend: -0.2,
  lean: -0.06,
  head: [-0.4, 0.4, -0.16],
};
/** His foot does not wait for him: three quarters on, one sees it leave the ground. */
const TAPPING: DrawnPose = {
  ...SEARCHING,
  turn: 0.36,
  bend: -0.04,
  lean: 0.02,
  leftLeg: [-0.8, 0.2],
  head: [-0.3, 0.25, 0.06],
};
/** Not there. On the other side? */
const SEARCHING_ELSEWHERE: DrawnPose = {
  ...SEARCHING,
  turn: -0.4,
  bend: -0.14,
  lean: 0.12,
  rightLeg: [-0.1, -0.24],
  head: [-0.42, -0.4, 0.22],
};
/** It still smokes: quick. */
const HURRYING: DrawnPose = {
  ...THINKING,
  turn: -0.6,
  bend: 0.26,
  lean: 0.05,
  head: [-0.15, -0.5, 0.05],
};
/** How warm it is in here! The hand that is not burnt goes along his forehead. */
const WIPING: DrawnPose = {
  x: BACK,
  turn: 0.05,
  bend: -0.06,
  lean: -0.05,
  rightArm: [0.1, -0.3],
  leftArm: [-2.55, -0.6],
  rightLeg: [-0.1, -0.12],
  leftLeg: [0.1, 0.14],
  head: [0.1, -0.25, 0.12],
};
const WIPED: DrawnPose = {
  ...WIPING,
  bend: -0.16,
  lean: 0.05,
  leftArm: [-2.45, 0.35],
  head: [-0.15, 0.3, -0.16],
};
/** He shakes the sweat off it… */
const FLICKING: DrawnPose = {
  ...WIPING,
  turn: 0.2,
  bend: 0.18,
  leftArm: [-0.5, 0.85],
  head: [0.2, 0.35, 0],
};
/** …and looks at it. Warm. So, what he needs is… */
const LOOKING_AT_IT: DrawnPose = {
  ...WIPING,
  turn: 0.3,
  bend: 0.02,
  lean: 0,
  rightArm: [0.3, -0.1],
  leftArm: [-1.95, 0],
  head: [0, 0.4, -0.14],
};
const IDEA: DrawnPose = {
  x: BACK,
  turn: 0.05,
  bend: -0.16,
  rightArm: [-0.15, -2.5],
  leftArm: [0.2, 0.75],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [-0.3, 0, 0.1],
};
const GATHERING: DrawnPose = {
  x: BACK,
  turn: 0.2,
  bend: 0.45,
  rightArm: [0.9, -0.4],
  leftArm: [0.9, 0.4],
  rightLeg: [-0.6, -0.2],
  leftLeg: [-0.6, 0.2],
  head: [0.1, 0, 0],
};

/** One whole turn later: he does not undo it. */
const WHOLE_TURN = -2 * Math.PI;
const FACING_IT = WHOLE_TURN - 1;
const ICE_UP: DrawnPose = {
  turn: WHOLE_TURN - 0.3,
  rightArm: [-2.95, 0.12],
  leftArm: [-2.95, -0.12],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
};
/** His back to the visitor: nobody sees where the ice comes from. */
const TURNING: DrawnPose = {
  ...ICE_UP,
  turn: WHOLE_TURN / 2,
  x: BACK * 0.55,
  y: 5.5,
  rightLeg: [-0.5, -0.1],
  leftLeg: [0.4, 0.1],
};
/** Up at once, and already turning. */
const TAKING_OFF: DrawnPose = {
  ...TURNING,
  turn: WHOLE_TURN / 8,
  x: BACK * 0.85,
  y: 3.5,
  rightArm: [-1.6, -0.4],
  leftArm: [-1.6, 0.4],
};
const ICE_LANDED: DrawnPose = {
  ...ICE_UP,
  bend: 0.14,
  rightLeg: [-0.25, -0.2],
  leftLeg: [-0.25, 0.2],
};
const ICE_SHOWN: DrawnPose = { ...ICE_UP, head: [-0.15, 0.1, 0.1] };
const AIMING: DrawnPose = {
  ...ICE_UP,
  turn: FACING_IT,
  bend: -0.3,
  rightLeg: [-0.35, -0.15],
  leftLeg: [0.25, 0.15],
  head: [0.35, 0, 0],
};
const SLAMMED: DrawnPose = {
  turn: FACING_IT,
  rightArm: [-1.45, 0.1],
  leftArm: [-1.45, -0.1],
  rightLeg: [-0.35, -0.2],
  leftLeg: [0.35, 0.2],
  bend: 0.45,
};
/** The machine pushes back. */
const REBOUND: DrawnPose = { ...SLAMMED, y: 1.5, bend: 0.34 };
/** Hands off, he does not dare to breathe: does it work? */
const PEERING: DrawnPose = {
  turn: WHOLE_TURN - 0.75,
  bend: 0.2,
  rightArm: [-0.55, -0.75],
  leftArm: [-0.55, 0.75],
  rightLeg: [-0.2, -0.16],
  leftLeg: [0.2, 0.16],
  head: [-0.12, -0.1, -0.26],
};
/** And from closer, on the other side? */
const PEERING_CLOSER: DrawnPose = {
  ...PEERING,
  turn: WHOLE_TURN - 0.9,
  bend: 0.36,
  lean: 0.06,
  head: [-0.05, -0.05, 0.24],
};
/** It is green. */
const RELIEVED: DrawnPose = {
  ...PEERING,
  turn: WHOLE_TURN - 0.45,
  bend: -0.14,
  rightArm: [-0.5, -1],
  leftArm: [-0.5, 1],
  head: [-0.25, -0.25, 0],
};
const VICTORY: DrawnPose = {
  turn: WHOLE_TURN + 0.15,
  rightArm: [-0.2, -2.65],
  leftArm: [0.25, 0.7],
  rightLeg: [0, -0.22],
  leftLeg: [0, 0.22],
  head: [-0.25, 0.1, 0],
};
const FIST_DOWN: DrawnPose = { ...VICTORY, rightArm: [-0.2, -2.1], y: 1.5 };

const LOOKED = 0.3;
const FELT = 1.25;
const OUCH = FELT + 0.12;
const SMARTS = FELT + 0.26;
const PANICKED = FELT + 0.4;
const STEP = 0.14;
const PANIC_OVER = PANICKED + 7 * STEP;
const CHIN = PANIC_OVER + 0.26;
const LOOKED_UP = CHIN + 0.85;
const TAPPED = LOOKED_UP + 1.1;
const GLANCED = TAPPED + 0.6;
const WIPES = GLANCED + 0.26;
const WIPED_OFF = WIPES + 0.4;
const FLICKED = WIPED_OFF + 0.14;
const ALMOST_THERE = FLICKED + 0.3;
const FOUND = ALMOST_THERE + 0.26;
const CROUCHED_DOWN = FOUND + 0.2;
const LANDED = CROUCHED_DOWN + 0.48;
const SHOWN = LANDED + 0.14;
const AIMED = SHOWN + 0.2;
const SLAM = AIMED + 0.11;
const LET_GO = SLAM + 0.34;
const LEANT = LET_GO + 0.24;
const PEERED = LEANT + 0.42;
const IT_WORKS = PEERED + 0.16;
const READY = IT_WORKS + 0.18;
const CHEERED = READY + 0.4;
const FINISHED = CHEERED + 0.6;
const SECONDS = FINISHED + 0.35;

const MACHINE_PLACE = { x: -13, y: 0, z: 0 };
const ICE_ON_IT = { x: -12.5, y: 15, z: 0 };
const ICE_FROM = CROUCHED_DOWN + 0.17;

/** What stands next to him pops up, then goes away with the story. */
const sizeFrom = (seconds: number, from: number, to: number) =>
  progress(seconds, from, to, 'snap') -
  progress(seconds, FINISHED + 0.05, SECONDS - 0.05);

/** From 0, it is fine, to 1, 110 °C. The ice does not do all of it at once: he has to wait. */
export function heatAt(seconds: number): number {
  const cooled = mix(
    0.35 * progress(seconds, SLAM, LET_GO),
    1,
    progress(seconds, PEERED, PEERED + 0.08),
  );
  return progress(seconds, LOOKED, SMARTS) * (1 - cooled);
}

function machineAt(seconds: number, onScreen = seconds): PropPlace {
  const heat = heatAt(seconds);
  return {
    ...MACHINE_PLACE,
    // It shakes while he thinks and while he waits
    x: MACHINE_PLACE.x + Math.sin(onScreen * 75) * 0.5 * heat,
    turn: 0.35,
    size: sizeFrom(seconds, 0, 0.2),
    shade: heat,
  };
}

/** In both hands, then on the machine. */
function iceAt(seconds: number): PropPlace | null {
  if (seconds < ICE_FROM) {
    return null;
  }
  const { x: aside, y: height } = leapAt(seconds);
  const back = progress(seconds, SHOWN, AIMED);
  const down = progress(seconds, AIMED, SLAM, 'drop');
  // In front of his face, not through it
  const across = progress(seconds, AIMED, AIMED + 0.08);
  return {
    x: mix(aside - 1 + 3 * back, ICE_ON_IT.x, across),
    y: mix(33 + height, ICE_ON_IT.y, down),
    z: mix(1 - back, ICE_ON_IT.z, down),
    turn: 0.35,
    size: sizeFrom(seconds, ICE_FROM, ICE_FROM + 0.12),
  };
}

const LEAP: Keyframe[] = [
  { at: CROUCHED_DOWN + 0.06, pose: TAKING_OFF, ease: 'linear' },
  { at: CROUCHED_DOWN + 0.17, pose: TURNING, ease: 'linear' },
  {
    at: CROUCHED_DOWN + 0.34,
    pose: { ...ICE_UP, x: BACK * 0.2, y: 5.5 },
    ease: 'linear',
  },
  { at: LANDED, pose: ICE_LANDED, ease: 'drop' },
];
/** Puffs at a steady pace, so that it never stops smoking. A hold stops them: more of them leave just before. */
const SMOKE: Burst[] = [
  ...Array.from({ length: 36 }, (_unused, rank) => 0.55 + rank * 0.21),
  ...[ALMOST_THERE, FOUND, FOUND].map((at) => at - 0.02),
].map((at) => ({
  at,
  kind: 'smoke',
  count: 1,
  from: [-13, 15, 0],
  width: 8,
}));

const leapAt = (seconds: number) => poseAt(LEAP, Math.min(seconds, LANDED));

/** What moves is quick; he takes his time to think, and to see whether it works. */
const TIMING: StoryTiming = {
  beats: [
    { name: 'startled', until: LOOKED },
    { name: 'wonders', until: FELT, hold: 0.14 },
    { name: 'burnt', until: SMARTS, lasts: 0.26, hold: 0.2 },
    { name: 'panics', until: PANIC_OVER },
    { name: 'ponders', until: LOOKED_UP },
    { name: 'searches', until: TAPPED, hold: 0.25 },
    { name: 'still-burning', until: GLANCED },
    { name: 'wipes', until: FLICKED },
    { name: 'looks-at-his-hand', until: ALMOST_THERE, hold: 0.35 },
    { name: 'idea', until: FOUND, lasts: 0.26, hold: 0.35 },
    { name: 'gathers', until: CROUCHED_DOWN, lasts: 0.2, hold: 0.1 },
    { name: 'conjures', until: LANDED, lasts: 0.44 },
    { name: 'ice', until: SHOWN, lasts: 0.14, hold: 0.4 },
    { name: 'aims', until: AIMED, lasts: 0.22, hold: 0.12 },
    { name: 'slams', until: SLAM, lasts: 0.1, hold: 0.1 },
    { name: 'cools', until: LET_GO, lasts: 0.4 },
    { name: 'peers', until: LEANT, hold: 0.2 },
    { name: 'does-it-work', until: PEERED, hold: 0.45 },
    { name: 'it-works', until: IT_WORKS, hold: 0.25 },
    { name: 'springs', until: READY },
    { name: 'cheers', until: CHEERED },
    { name: 'fist', until: FINISHED, hold: 0.35 },
    { name: 'leaves', until: SECONDS },
  ],
};

/**
 * On 26 June 2019, during a heat wave, the server stops at 110 °C. « vous inquiéter pas j'ai mis des glaçon
 * dans le serveur » : fiche j18.
 */
export const ICE_CUBES: CharacterAnimation = {
  caption: '« j’ai mis des glaçon dans le serveur », juin 2019',
  seconds: SECONDS,
  timing: TIMING,
  frames: [
    { at: 0, pose: {} },
    { at: 0.14, pose: STARTLED, ease: 'snap' },
    { at: LOOKED, pose: WONDERING, ease: 'drop' },
    { at: 0.62, pose: SNIFFING },
    { at: 0.9, pose: HESITATING },
    { at: 1.02, pose: { ...HESITATING, bend: 0.06, rightArm: [-0.75, -0.25] } },
    { at: FELT, pose: FEELING_IT },
    { at: OUCH, pose: BURNT, ease: 'snap' },
    { at: SMARTS, pose: SMARTING, ease: 'drop' },
    ...alternate([PANIC_AGAIN, PANIC], {
      from: PANICKED,
      step: STEP,
      count: 8,
    }),
    { at: CHIN, pose: THINKING },
    {
      at: CHIN + 0.3,
      pose: {
        ...THINKING,
        turn: -0.6,
        bend: 0.26,
        lean: 0.05,
        head: [0.1, -0.6, -0.05],
      },
    },
    { at: CHIN + 0.52, pose: THINKING },
    { at: LOOKED_UP, pose: SEARCHING },
    ...alternate([TAPPING, SEARCHING], {
      from: LOOKED_UP + 0.24,
      step: 0.13,
      count: 4,
    }),
    { at: TAPPED - 0.1, pose: SEARCHING_ELSEWHERE },
    { at: TAPPED, pose: { ...SEARCHING_ELSEWHERE, lean: 0.14 } },
    { at: TAPPED + 0.2, pose: HURRYING },
    { at: GLANCED, pose: { ...HURRYING, bend: 0.18, head: [-0.1, -0.4, 0.2] } },
    { at: WIPES, pose: WIPING },
    { at: WIPED_OFF, pose: WIPED },
    { at: FLICKED, pose: FLICKING, ease: 'snap' },
    { at: ALMOST_THERE, pose: LOOKING_AT_IT },
    { at: ALMOST_THERE + 0.13, pose: { ...IDEA, y: 5 }, ease: 'snap' },
    { at: FOUND, pose: IDEA, ease: 'drop' },
    { at: CROUCHED_DOWN, pose: GATHERING },
    ...LEAP,
    { at: SHOWN, pose: ICE_SHOWN },
    { at: AIMED, pose: AIMING },
    { at: SLAM, pose: SLAMMED, ease: 'drop' },
    { at: SLAM + 0.08, pose: REBOUND },
    { at: SLAM + 0.18, pose: SLAMMED, ease: 'drop' },
    // With all his weight on it
    { at: SLAM + 0.26, pose: { ...SLAMMED, bend: 0.5 } },
    { at: LET_GO, pose: SLAMMED },
    { at: LEANT, pose: PEERING },
    { at: PEERED, pose: PEERING_CLOSER },
    { at: IT_WORKS, pose: RELIEVED, ease: 'snap' },
    {
      at: READY,
      pose: {
        ...VICTORY,
        bend: 0.4,
        rightArm: [0.8, -0.3],
        rightLeg: [-0.6, -0.25],
        leftLeg: [-0.6, 0.25],
        head: [0.2, 0, 0],
      },
    },
    { at: READY + 0.2, pose: { ...VICTORY, y: 6 }, ease: 'snap' },
    { at: CHEERED, pose: VICTORY, ease: 'drop' },
    ...alternate([FIST_DOWN, VICTORY], {
      from: CHEERED + 0.15,
      step: 0.15,
      count: 4,
    }),
    { at: SECONDS, pose: { turn: WHOLE_TURN } },
  ],
  props: [
    { model: MACHINE, placeAt: machineAt },
    { model: ICE, placeAt: iceAt },
  ],
  bursts: [
    ...SMOKE,
    {
      at: OUCH,
      until: ALMOST_THERE,
      kind: 'sweat',
      count: 20,
      from: [BACK, 32, 4],
      width: 7,
    },
    { at: FOUND, kind: 'glint', count: 5, from: [BACK - 12, 36, 5], width: 6 },
    { at: SLAM, kind: 'ice', count: 34, from: [-12.5, 17, 4], width: 8 },
    {
      at: LET_GO,
      until: FINISHED,
      kind: 'flake',
      count: 14,
      from: [-12.5, 20, 2],
      width: 10,
    },
  ],
  shocks: [SLAM],
};
