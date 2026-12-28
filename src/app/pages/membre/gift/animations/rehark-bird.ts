import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  PropHolder,
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';

/** What a chicken is doing. Angles in radians, lengths in pixels of a skin. */
export interface BirdPose {
  x: number;
  y: number;
  z: number;
  /** Where it looks: 0 at the visitor, positive to the right of the screen. */
  turn?: number;
  /** Its whole body leans forward, around its feet. */
  lean?: number;
  /** It sways to the left of the screen. */
  sway?: number;
  /** Its head goes down, on top of what its body does. */
  nod?: number;
  /** Its head tilts, as when a chicken wonders what it sees. */
  tilt?: number;
  /** Its wings: 0 along its body, 1.6 wide open. */
  flap?: number;
  size?: number;
}

type Point = readonly [x: number, y: number, z: number];

const FEATHERS = 0xfffaf0;
const DOWN = 0xe9dfcd;
const BEAK = 0xff9a2e;
const FEET = 0xf08a24;
const COMB = 0xe5291f;
const EYE = 0x16131a;

/** Our own chicken, as round as a cushion: its head and its wings are apart, they move. */
const BODY: PropModel = [
  { at: [-1.8, 0, 0.8], size: [1.1, 2, 1.1], colors: [FEET] },
  { at: [1.8, 0, 0.8], size: [1.1, 2, 1.1], colors: [FEET] },
  { at: [-1.8, 0, 1.8], size: [2.2, 0.6, 2.8], colors: [FEET] },
  { at: [1.8, 0, 1.8], size: [2.2, 0.6, 2.8], colors: [FEET] },
  { at: [0, 1.5, 0], size: [6, 1.4, 6], colors: [DOWN] },
  { at: [0, 2.3, 0], size: [7.4, 5, 7.4], colors: [FEATHERS] },
  { at: [0, 5.6, -4], size: [4.4, 3.4, 2.4], colors: [FEATHERS] },
  { at: [0, 7.4, -5], size: [3, 2.6, 1.8], colors: [DOWN] },
];
const HEAD: PropModel = [
  { at: [0, -0.6, 0], size: [5, 5.6, 4.6], colors: [FEATHERS] },
  { at: [0, 5, 0.2], size: [1.2, 1.7, 3.4], colors: [COMB] },
  { at: [0, 6.2, 0.9], size: [1.2, 1, 1.4], colors: [COMB] },
  { at: [0, 1.5, 3], size: [2.6, 1.5, 2.6], colors: [BEAK] },
  { at: [0, -0.4, 2.6], size: [1.4, 1.9, 1], colors: [COMB] },
  // Around the corners of its head: seen from the front and from the side
  { at: [-2.1, 2.6, 1.8], size: [1.2, 1.5, 1.3], colors: [EYE] },
  { at: [2.1, 2.6, 1.8], size: [1.2, 1.5, 1.3], colors: [EYE] },
];
const WING: PropModel = [
  { at: [0, -4, 0], size: [1.1, 4.4, 5.2], colors: [FEATHERS] },
  { at: [0, -5, -0.6], size: [1, 1.2, 3.4], colors: [DOWN] },
];

const NECK: Point = [0, 6.8, 2.6];
const LEFT_SHOULDER: Point = [-4.1, 6.6, 0];
const RIGHT_SHOULDER: Point = [4.1, 6.6, 0];

/** A chicken in four pieces, that one pose moves together. */
export function chicken(
  poseAt: (seconds: number, onScreen?: number) => BirdPose | null,
  on?: PropHolder,
): PropTrack[] {
  const piece = (
    model: PropModel,
    joint: Point,
    bent: (pose: BirdPose) => { roll?: number; spin?: number },
  ): PropTrack => ({
    model,
    on,
    placeAt: (seconds, onScreen) => {
      const pose = poseAt(seconds, onScreen);
      return pose && hung(pose, joint, bent(pose));
    },
  });
  return [
    piece(BODY, [0, 0, 0], () => ({})),
    piece(HEAD, NECK, ({ nod, tilt }) => ({ roll: nod, spin: tilt })),
    piece(WING, LEFT_SHOULDER, ({ flap = 0 }) => ({ spin: -flap })),
    piece(WING, RIGHT_SHOULDER, ({ flap = 0 }) => ({ spin: flap })),
  ];
}

/** Where a joint of its body is, once the body has swayed, leant, then turned. */
function hung(
  { x, y, z, turn = 0, lean = 0, sway = 0, size = 1 }: BirdPose,
  [right, up, front]: Point,
  { roll = 0, spin = 0 },
): PropPlace {
  const swayed = right * Math.cos(sway) - up * Math.sin(sway);
  const high = right * Math.sin(sway) + up * Math.cos(sway);
  const height = high * Math.cos(lean) - front * Math.sin(lean);
  const depth = high * Math.sin(lean) + front * Math.cos(lean);
  return {
    x: x + size * (swayed * Math.cos(turn) + depth * Math.sin(turn)),
    y: y + size * height,
    z: z + size * (depth * Math.cos(turn) - swayed * Math.sin(turn)),
    turn,
    roll: lean + roll,
    spin: sway + spin,
    size,
  };
}
