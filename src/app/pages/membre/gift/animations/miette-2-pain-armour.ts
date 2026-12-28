import {
  type Keyframe,
  poseAt,
  progress,
} from '../../../../characters/animation/keyframes';
import type { Pose } from '../../../../characters/animation/pose';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import type { Point } from '../../../../characters/animation/toolbox/tracks';
import { ARMOURS, type ArmourModels, GLINT_STEPS } from './miette-2-pain-props';

export type Limb =
  'rightLeg' | 'leftLeg' | 'torso' | 'rightArm' | 'leftArm' | 'head';

/** What a limb wears, and where it comes from: to the right of the screen, up, towards the visitor. */
interface Piece {
  limb: Limb;
  model: keyof ArmourModels;
  /** Its joint: from the hips. */
  joint: Point;
  from: Point;
}

/** In the order in which they close on him. */
export const PIECES: readonly Piece[] = [
  { limb: 'rightLeg', model: 'leg', joint: [-2, 0, 0], from: [-36, 2, 6] },
  { limb: 'leftLeg', model: 'leg', joint: [2, 0, 0.12], from: [36, 4, 6] },
  { limb: 'torso', model: 'torso', joint: [0, 0, 0], from: [-34, 16, 16] },
  { limb: 'rightArm', model: 'arm', joint: [-6, 10, 0], from: [-36, 12, 4] },
  { limb: 'leftArm', model: 'arm', joint: [6, 10, 0], from: [36, 14, 4] },
  { limb: 'head', model: 'helmet', joint: [0, 12, 0], from: [36, 13, 12] },
];

/** The piece is thrown at him, faster and faster. */
const FLIGHT = 0.34;
const APPEARING = 0.08;
const GLINT_SPEED = 14;

const JUST_THERE: PropPlace = { x: 0, y: 0, z: 0 };

/** How a limb is turned: exactly as the body does it, for the piece never to leave it. */
function wornBy({ limb, joint: [x, y, z] }: Piece, pose: Pose): PropPlace {
  if (limb === 'torso') {
    return { ...JUST_THERE, x, y, z };
  }
  if (limb === 'head') {
    const [roll, turn, spin] = pose.head;
    return { x, y, z, roll, turn, spin };
  }
  const [forward, sideways] = pose[limb];
  if (limb === 'rightLeg' || limb === 'leftLeg') {
    return { x, y, z, roll: forward, spin: sideways };
  }
  // The middle of an arm is one pixel outside its shoulder
  const shoulder = x < 0 ? -5 : 5;
  const out = x - shoulder;
  return {
    x: shoulder + out * Math.cos(sideways),
    y: y + out * Math.sin(sideways) * Math.cos(forward),
    z: z + out * Math.sin(sideways) * Math.sin(forward),
    roll: forward,
    spin: sideways,
  };
}

/** The same way on the screen, whichever way he is turned. */
function seenFrom([x, y, z]: Point, pose: Pose, leans: boolean): Point {
  const right = x * Math.cos(pose.turn) - z * Math.sin(pose.turn);
  const front = x * Math.sin(pose.turn) + z * Math.cos(pose.turn);
  const bend = leans ? pose.bend : 0;
  return [
    right,
    y * Math.cos(bend) + front * Math.sin(bend),
    front * Math.cos(bend) - y * Math.sin(bend),
  ];
}

/** When each piece of an armour lands, then leaves, in the order of `PIECES`. */
export interface Assembly {
  lands: readonly number[];
  leaves: readonly number[];
  /** Chased `across` him by the next armour, or going `back` where it came from. */
  way: 'across' | 'back';
  /** How long its pieces fly once they are thrown off. */
  fall: number;
}

/**
 * The three armours, each one chasing the one before. `lifted`: how far the helmet is raised at that second,
 * from 0 to 1.
 */
export function armourTracks(
  frames: readonly Keyframe[],
  assemblies: readonly Assembly[],
  lifted: (seconds: number) => number,
): PropTrack[] {
  return assemblies.flatMap(({ lands, leaves, way, fall }, armour) =>
    PIECES.map((piece, rank): PropTrack => {
      const isLeg = piece.model === 'leg';
      return {
        model: ARMOURS[armour][piece.model],
        on: isLeg ? 'waist' : 'chest',
        placeAt: (seconds, onScreen = seconds) => {
          const since = seconds - lands[rank];
          const thrown = seconds - leaves[rank];
          if (since < -FLIGHT || thrown >= fall) {
            return null;
          }
          const pose = poseAt(frames, seconds);
          const worn = wornBy(piece, pose);
          const shade = (onScreen * GLINT_SPEED) % GLINT_STEPS;
          if (piece.limb === 'head') {
            const up = lifted(seconds);
            worn.roll = (worn.roll ?? 0) - up * 0.62;
            worn.y += up * 2.4;
          }
          const [path, tumble, size] = flown(piece, since, thrown / fall, way);
          const [x, y, z] = seenFrom(path, pose, !isLeg);
          return {
            x: worn.x + x,
            y: worn.y + y,
            z: worn.z + z,
            turn: worn.turn ?? 0,
            roll: (worn.roll ?? 0) + tumble,
            spin: (worn.spin ?? 0) + tumble * 0.7,
            size,
            shade,
          };
        },
      };
    }),
  );
}

/** How far from its limb it is, how much it is tumbling, and its size. */
function flown(
  { from: [x, y, z] }: Piece,
  since: number,
  part: number,
  way: Assembly['way'],
): [path: Point, tumble: number, size: number] {
  if (since < 0) {
    const left = 1 - progress(since, -FLIGHT, 0, 'drop');
    const arc = 4 * left * (1 - left) * 5;
    return [
      [x * left, y * left + arc, z * left],
      left * 2.6,
      progress(since, -FLIGHT, -FLIGHT + APPEARING),
    ];
  }
  if (part > 0) {
    // Chased, it goes behind him: his face stays in sight
    const [side, depth] = way === 'across' ? [-34, -16] : [30, 4];
    return [
      [
        Math.sign(x) * side * part,
        12 * part - 30 * part * part,
        depth * Math.min(1, part * 3),
      ],
      part * 4.5,
      1 - part ** 3,
    ];
  }
  // It closes with a slight bounce
  return [[0, 0, 0], 0, 1 + 0.16 * (1 - progress(since, 0, 0.12))];
}
