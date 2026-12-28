import {
  type Ease,
  progress,
} from '../../../../characters/animation/keyframes';
import { clamp, mix } from '../../../../characters/animation/pose';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import {
  HALO,
  HEAD,
  JAW,
  JAW_HINGE,
  RAPTOR_ARM,
  RAPTOR_BODY,
  RAPTOR_LEG,
  RAPTOR_LEG_LENGTH,
  RAPTOR_NECK,
  RAPTOR_TAIL_LENGTH,
  raptorTail,
} from './donnla-props';

/** How the little raptor stands. Lengths in pixels of a skin, angles in radians. */
export interface RaptorPose {
  x: number;
  y: number;
  z: number;
  /** Where he goes: 0 towards the visitor, positive to the right of the screen. */
  turn: number;
  /** From 0, on his legs, to 1, flat on the ground. */
  crouch: number;
  /** His back leans forward. */
  pitch: number;
  /** His neck, forward from straight up. */
  neck: number;
  /** His muzzle: negative, it goes up. */
  nose: number;
  /** Where he looks, from where he goes. */
  look: number;
  tilt: number;
  jaw: number;
  /** One paw up, as on the card. */
  paw: number;
  /** One leg forward: he was in the middle of a step. */
  stride: number;
  /** How high his tail goes, and to which side. */
  tail: number;
  tailSide: number;
  /** Higher than the rest of him, when only its tip comes out of the tower. */
  tailUp: number;
  wag: number;
  /** His halo is not always where his head is. */
  haloUp: number;
  haloTilt: number;
  size: number;
}

const STANDING: RaptorPose = {
  x: 0,
  y: 0,
  z: 0,
  turn: 0,
  crouch: 0,
  pitch: 0,
  neck: 0.35,
  nose: 0.05,
  look: 0,
  tilt: 0,
  jaw: 0.05,
  paw: 0,
  stride: 0,
  tail: 0.3,
  tailSide: 0,
  tailUp: 0,
  wag: 0.2,
  haloUp: 0,
  haloTilt: 0,
  size: 1,
};

/** What it does not tell stays as it was in the step before. */
export type RaptorStep = readonly [
  at: number,
  pose: Partial<RaptorPose>,
  ease?: Ease,
];

interface RaptorFrame {
  at: number;
  pose: RaptorPose;
  ease?: Ease;
  /** How far he has run since the start: his legs follow. */
  run: number;
  /** He has moved to come here. */
  isRunning: boolean;
}

export interface RaptorMoment {
  pose: RaptorPose;
  run: number;
  /** From 0, on both his feet, to 1, in the middle of a run. */
  gait?: number;
}

/** In seconds: how long he takes to bring his feet together, or to set off. */
const FEET_TOGETHER = 0.08;

export function raptorFrames(steps: readonly RaptorStep[]): RaptorFrame[] {
  const frames: RaptorFrame[] = [];
  for (const [at, changes, ease] of steps) {
    const before = frames.at(-1);
    const pose = { ...(before?.pose ?? STANDING), ...changes };
    const { x, z } = before?.pose ?? pose;
    const distance = Math.hypot(pose.x - x, pose.z - z);
    frames.push({
      at,
      pose,
      ease,
      run: (before?.run ?? 0) + distance,
      isRunning: distance > 0,
    });
  }
  return frames;
}

export function raptorAt(
  frames: readonly RaptorFrame[],
  seconds: number,
): RaptorMoment {
  const next = frames.findIndex(({ at }) => at > seconds);
  if (next <= 0) {
    return next === 0 ? frames[0] : frames[frames.length - 1];
  }
  const [from, to] = [frames[next - 1], frames[next]];
  const part = progress(seconds, from.at, to.at, to.ease);
  const pose = { ...from.pose };
  for (const key of Object.keys(pose) as (keyof RaptorPose)[]) {
    pose[key] = mix(from.pose[key], to.pose[key], part);
  }
  const isStopping = !frames[next + 1]?.isRunning;
  const sinceHeLeft = from.isRunning ? Infinity : seconds - from.at;
  const untilHeStops = isStopping ? to.at - seconds : Infinity;
  const gait = to.isRunning
    ? clamp(Math.min(sinceHeLeft, untilHeStops) / FEET_TOGETHER, 0, 1)
    : 0;
  return { pose, run: mix(from.run, to.run, part), gait };
}

// --- From the pose to the boxes

const HIPS = RAPTOR_LEG_LENGTH;
const HEAD_SIZE = 0.72;
const NECK_LENGTH = 5.6;
const HALO_UP = 12;
/** He goes that far while a leg goes there and back. */
const RUN_LENGTH = 15;
const TAIL_PARTS = 4;

/** Up and forward from his feet. */
type Spot = readonly [up: number, front: number];

function rolled([up, front]: Spot, roll: number): Spot {
  return [
    up * Math.cos(roll) - front * Math.sin(roll),
    up * Math.sin(roll) + front * Math.cos(roll),
  ];
}

function plus(one: Spot, other: Spot): Spot {
  return [one[0] + other[0], one[1] + other[1]];
}

const hipsOf = ({ crouch }: RaptorPose) => HIPS * (1 - 0.62 * crouch);

/** Where a point of him is on the stage; `turn` is where this part looks. */
function placed(
  { x, y, z, turn, size }: RaptorPose,
  [up, front]: Spot,
  { aside = 0, ...angles }: Partial<PropPlace> & { aside?: number } = {},
): PropPlace {
  return {
    x: x + size * (front * Math.sin(turn) + aside * Math.cos(turn)),
    y: y + size * up,
    z: z + size * (front * Math.cos(turn) - aside * Math.sin(turn)),
    turn,
    ...angles,
    size: size * (angles.size ?? 1),
  };
}

const neckFoot = (pose: RaptorPose): Spot =>
  plus([hipsOf(pose), 0], rolled([2.5, 3.6], pose.pitch));
const neckTop = (pose: RaptorPose): Spot =>
  plus(neckFoot(pose), rolled([NECK_LENGTH, 0], pose.neck));

/** A point of his head: he turns it on the top of his neck. */
function onHead(pose: RaptorPose, spot: Spot, angles: Partial<PropPlace> = {}) {
  const { nose, turn, look, tilt, size } = pose;
  const top = placed(pose, neckTop(pose));
  const [up, front] = rolled(spot, nose);
  const scale = HEAD_SIZE * size;
  return {
    x: top.x + scale * front * Math.sin(turn + look),
    y: top.y + scale * up,
    z: top.z + scale * front * Math.cos(turn + look),
    turn: turn + look,
    roll: nose,
    spin: tilt,
    ...angles,
    size: scale,
  };
}

function leg({ pose, run, gait = 0 }: RaptorMoment, side: number): PropPlace {
  const ran = Math.sin((run / RUN_LENGTH) * 2 * Math.PI) * 0.8;
  const isMidStep = 1 - Math.min(1, Math.abs(pose.stride));
  const swing = side * (ran * gait * isMidStep + pose.stride * 0.6);
  return placed(pose, [HIPS * Math.cos(swing), -0.6], {
    aside: 2.1 * side,
    roll: -swing,
  });
}

function arm(pose: RaptorPose, side: number): PropPlace {
  const raised = side < 0 ? pose.paw : 0;
  return placed(
    pose,
    plus([hipsOf(pose), 0], rolled([0.8 + raised, 4.6], pose.pitch)),
    { aside: 2.9 * side, roll: 0.5 + pose.pitch - raised * 1.5 },
  );
}

function tail(pose: RaptorPose, onScreen: number, rank: number): PropPlace {
  let { x, y, z } = placed(
    pose,
    plus([hipsOf(pose), 0], rolled([1, -4], pose.pitch)),
  );
  y += pose.tailUp;
  let { turn } = pose;
  let roll = pose.tail;
  for (let part = 0; part <= rank; part++) {
    if (part > 0) {
      const length = RAPTOR_TAIL_LENGTH * pose.size;
      x -= length * Math.cos(roll) * Math.sin(turn);
      y += length * Math.sin(roll);
      z -= length * Math.cos(roll) * Math.cos(turn);
      roll += (pose.tail > 1 ? 0 : -0.1) + 0.04 * pose.wag;
    }
    turn +=
      pose.tailSide * 0.45 + Math.sin(onScreen * 8 - part * 0.9) * pose.wag;
  }
  return { x, y, z, turn, roll, size: pose.size };
}

/** All the boxes of the raptor, wherever he is at that second. */
export function raptorTracks(
  momentAt: (seconds: number) => RaptorMoment,
): PropTrack[] {
  const part = (
    model: PropTrack['model'],
    place: (moment: RaptorMoment, onScreen: number) => PropPlace,
  ): PropTrack => ({
    model,
    placeAt: (seconds, onScreen = seconds) => {
      const { pose, ...legs } = momentAt(seconds);
      // He breathes, always
      const breath = Math.sin(onScreen * 4.5) * 0.05;
      return place(
        { pose: { ...pose, crouch: pose.crouch + breath }, ...legs },
        onScreen,
      );
    },
  });
  return [
    part(HEAD, ({ pose }) => onHead(pose, [0, 0])),
    part(JAW, ({ pose }) =>
      onHead(pose, [JAW_HINGE.up, JAW_HINGE.front], {
        roll: pose.nose + pose.jaw,
      }),
    ),
    part(HALO, ({ pose }, onScreen) => {
      const place = onHead({ ...pose, nose: 0 }, [HALO_UP, 1]);
      return {
        ...place,
        y: place.y + pose.haloUp,
        spin: pose.tilt + pose.haloTilt,
        roll: Math.sin(onScreen * 2.3) * 0.08,
      };
    }),
    part(RAPTOR_NECK, ({ pose }) =>
      placed(pose, neckFoot(pose), { roll: pose.neck }),
    ),
    part(RAPTOR_BODY, ({ pose }) =>
      placed(pose, [hipsOf(pose), 0], { roll: pose.pitch }),
    ),
    ...[1, -1].flatMap((side) => [
      part(RAPTOR_LEG, (moment) => leg(moment, side)),
      part(RAPTOR_ARM, ({ pose }) => arm(pose, side)),
    ]),
    ...Array.from({ length: TAIL_PARTS }, (_, rank) =>
      part(raptorTail(rank), ({ pose }, onScreen) =>
        tail(pose, onScreen, rank),
      ),
    ),
  ];
}
