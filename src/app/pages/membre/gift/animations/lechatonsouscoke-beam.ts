import type { PropModel } from '../../../../characters/animation/prop-model';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { mix, type Pose } from '../../../../characters/animation/pose';
import type { Point } from '../../../../characters/animation/toolbox/tracks';

/** How much the scene is seen from above: that of the stage. */
const DIVE = (24 * Math.PI) / 180;
const UP = Math.cos(DIVE);
const NEAR = Math.sin(DIVE);

/**
 * The beam is a flat drawing that faces the visitor. Its boxes are opaque: behind him and behind the tower, it is
 * whole from the lantern to the patch of light, and never hides him.
 */
const BEHIND_ALL = -21;
/** Only its first part is in front of the crown, that it comes out of. */
const OVER_THE_CROWN = 12.5;

/** What the visitor sees: to the right, and up. */
interface OnScreen {
  right: number;
  up: number;
}

const seen = ([x, y, z]: Point): OnScreen => ({
  right: x,
  up: y * UP - z * NEAR,
});

/** Where to put what is seen there, at that depth. */
const placed = ({ right, up }: OnScreen, depth: number) => ({
  x: right,
  y: up * UP + depth * NEAR,
  z: depth * UP - up * NEAR,
  roll: -DIVE,
});

const PALE = 0xfff6c4;
const LIGHT = 0xffe06a;
const AMBER = 0xe3a93c;

/** The length that the rays are drawn with; they are then sized to where they go. */
const RAY = 40;
const slice = (
  { from, to, width }: { from: number; to: number; width: number },
  colors: readonly [number, ...number[]],
): PropModel => [
  {
    at: [0, -to * RAY, 0],
    size: [width, (to - from) * RAY, 0.3],
    colors,
    isLit: true,
  },
];

const CROWN_PART = 0.24;

/** Side by side at the lantern, they part on their way: the light is dense, then lets the night through. */
const RAYS: readonly { side: number; isEdge: boolean }[] = [
  -1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1,
].map((side) => ({ side, isEdge: Math.abs(side) === 1 }));

const nearPart = (isEdge: boolean): PropModel =>
  slice({ from: 0.05, to: CROWN_PART, width: isEdge ? 0.8 : 0.9 }, [
    LIGHT,
    PALE,
  ]);
const farPart = (isEdge: boolean): PropModel => [
  ...slice({ from: CROWN_PART, to: 0.55, width: isEdge ? 0.7 : 0.65 }, [
    LIGHT,
    PALE,
  ]),
  ...slice({ from: 0.55, to: 1, width: isEdge ? 0.7 : 0.48 }, [AMBER, LIGHT]),
];

export interface Light {
  /** The middle of the lamp. */
  lamp: Point;
  /** The middle of the patch of light. */
  patch: Point;
  /** How far the rays go around its middle. */
  radius: number;
  /** From 0, off, to 1. */
  strength: number;
}

/** Null: the lamp is off. */
export type LightAt = (seconds: number, onScreen: number) => Light | null;

/** The points of the patch that the rays aim at: the two outer ones touch its edge. */
function aim({ lamp, patch, radius }: Light, side: number) {
  const from = seen(lamp);
  const to = seen(patch);
  const [right, up] = [to.right - from.right, to.up - from.up];
  const length = Math.hypot(right, up);
  const across = { right: -up / length, up: right / length };
  const [wide, tall] = [radius, radius * NEAR];
  const reach = Math.hypot(wide * across.right, tall * across.up);
  return {
    from,
    to: {
      right: to.right + (side * wide ** 2 * across.right) / reach,
      up: to.up + (side * tall ** 2 * across.up) / reach,
    },
  };
}

function rayAt(
  light: Light,
  side: number,
  { depth, onScreen }: { depth: number; onScreen: number },
): PropPlace {
  const { from, to } = aim(light, side);
  const [right, up] = [to.right - from.right, to.up - from.up];
  return {
    ...placed(from, depth),
    // It is drawn downwards from the lamp
    spin: Math.atan2(right, -up),
    size: (Math.hypot(right, up) / RAY) * light.strength,
    // It shimmers: a lamp is never still
    shade: 0.45 + 0.4 * Math.sin(onScreen * 5 + side * 4),
  };
}

/** Dust that drifts from the lantern to the ground, seen only in the light. */
const MOTES = Array.from({ length: 11 }, (_unused, rank) => ({
  start: (rank * 0.381966) % 1,
  side: ((rank * 0.618034 + 0.2) % 1) * 1.5 - 0.75,
  speed: 0.1 + (rank % 3) * 0.035,
  width: 0.9 + (rank % 3) * 0.3,
}));

function moteAt(
  light: Light,
  { start, side, speed }: (typeof MOTES)[number],
  onScreen: number,
): PropPlace {
  const way = (start + onScreen * speed) % 1;
  const part = mix(0.24, 0.97, way);
  const { from, to } = aim(
    light,
    side + Math.sin(onScreen * 1.7 + start * 9) * 0.15,
  );
  return {
    ...placed(
      {
        right: mix(from.right, to.right, part),
        up: mix(from.up, to.up, part),
      },
      BEHIND_ALL + 1,
    ),
    // It is born and goes out in the light, not at once
    size: Math.min(1, way * 8, (1 - way) * 8) * light.strength,
  };
}

/** Eight short strokes around the lamp. */
const HALO: PropModel = [
  ...[-1, 1].flatMap((side) => [
    { at: [side * 7, -0.45, 0] as const, size: [2.4, 0.9, 0.3] as const },
    { at: [0, side * 7 - 1.2, 0] as const, size: [0.9, 2.4, 0.3] as const },
    ...[-1, 1].map((other) => ({
      at: [side * 4.7, other * 4.7 - 0.55, 0] as const,
      size: [1.1, 1.1, 0.3] as const,
    })),
  ]),
].map((box) => ({ ...box, colors: [LIGHT, AMBER], isLit: true }));

/** The halo of the lamp, the cone of light, and the dust in it. */
export function beam(lightAt: LightAt): PropTrack[] {
  const track = (
    model: PropModel,
    placeAt: (light: Light, onScreen: number) => PropPlace,
  ): PropTrack => ({
    model,
    placeAt: (seconds, onScreen = seconds) => {
      const light = lightAt(seconds, onScreen);
      return light && placeAt(light, onScreen);
    },
  });
  return [
    track(HALO, ({ lamp, strength }, onScreen) => ({
      ...placed(seen(lamp), BEHIND_ALL),
      spin: onScreen * 0.9,
      size: (1 + 0.07 * Math.sin(onScreen * 5)) * strength,
      shade: 0.3 + 0.3 * Math.sin(onScreen * 5),
    })),
    ...RAYS.flatMap(({ side, isEdge }) => [
      track(nearPart(isEdge), (light, onScreen) =>
        rayAt(light, side, { depth: OVER_THE_CROWN, onScreen }),
      ),
      track(farPart(isEdge), (light, onScreen) =>
        rayAt(light, side, { depth: BEHIND_ALL, onScreen }),
      ),
    ]),
    ...MOTES.map((mote) =>
      track(
        [
          {
            at: [0, -mote.width / 2, 0],
            size: [mote.width, mote.width, 0.3],
            colors: [PALE],
            isLit: true,
          },
        ],
        (light, onScreen) => moteAt(light, mote, onScreen),
      ),
    ),
  ];
}

const HIPS = 12;
const NECK = 12;
/** From his neck to the patch of light on his head. */
const CAP = 8.7;

/** Where the top of his head is: the light stays on it, whatever he does. */
export function topOfHead(pose: Pose): Point {
  const { head, bend, turn, lean, rightLeg, leftLeg } = pose;
  const [down, left, tilt] = head;
  const reach = Math.max(
    ...[rightLeg, leftLeg].map(
      ([forward, sideways]) => Math.cos(forward) * Math.cos(sideways),
    ),
  );
  const cap = aroundUp(
    aroundRight([-Math.sin(tilt) * CAP, Math.cos(tilt) * CAP, 0], down),
    left,
  );
  const [x, y, z] = aroundUp(
    raised(aroundRight(raised(cap, NECK), bend), HIPS * reach),
    turn,
  );
  return [
    pose.x + x * Math.cos(lean) - y * Math.sin(lean),
    pose.y + x * Math.sin(lean) + y * Math.cos(lean),
    pose.z + z,
  ];
}

const raised = ([x, y, z]: Point, height: number): Point => [x, y + height, z];

const aroundRight = ([x, y, z]: Point, angle: number): Point => [
  x,
  y * Math.cos(angle) - z * Math.sin(angle),
  y * Math.sin(angle) + z * Math.cos(angle),
];

const aroundUp = ([x, y, z]: Point, angle: number): Point => [
  x * Math.cos(angle) + z * Math.sin(angle),
  y,
  z * Math.cos(angle) - x * Math.sin(angle),
];
