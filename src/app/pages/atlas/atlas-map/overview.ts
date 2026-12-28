import type { CameraPose } from '../../../map/engine/camera-path';

export interface MapPoint {
  x: number;
  y: number | null;
  z: number;
}

/** In pixels, what the panels hide of the map on each side. */
export interface HiddenRoom {
  left: number;
  right: number;
  bottom: number;
}

export interface MapRoom extends HiddenRoom {
  width: number;
  height: number;
}

/** In blocks. */
const NEAREST = 220;
/** As far as the engine lets a visitor go back. */
const FARTHEST = 6_000;
/** Around the places at the edge. */
const MARGIN = 1.25;
const TILT = 0.6;
const USUAL_HEIGHT = 70;

/** The engine looks with an angle of 75°: what is seen is this many times as high as it is far. */
const SEEN_HEIGHT = 2 * Math.tan((75 / 2) * (Math.PI / 180));

/** An expedition is this many times farther from the middle than the others are. */
const EXPEDITION = 8;
const LEAST_SPREAD = 250;

/** Without the few places at the end of the world: one of them is at a million blocks. */
export function withoutExpeditions<Point extends MapPoint>(
  points: readonly Point[],
): Point[] {
  const near = (valueOf: (point: Point) => number) => {
    const middle = median(points.map(valueOf));
    const spread = median(
      points.map((point) => Math.abs(valueOf(point) - middle)),
    );
    const reach = EXPEDITION * (spread + LEAST_SPREAD);
    return (point: Point) => Math.abs(valueOf(point) - middle) <= reach;
  };
  if (points.length === 0) {
    return [];
  }
  const isNearX = near(({ x }) => x);
  const isNearZ = near(({ z }) => z);
  return points.filter((point) => isNearX(point) && isNearZ(point));
}

/** From above, so that all these points hold between the panels. Null: there is nothing to frame. */
export function poseOver(
  points: readonly MapPoint[],
  room: MapRoom,
): CameraPose | null {
  if (points.length === 0) {
    return null;
  }
  const [west, east] = extent(points.map(({ x }) => x));
  const [north, south] = extent(points.map(({ z }) => z));
  const freeWidth = Math.max(1, room.width - room.left - room.right);
  const freeHeight = Math.max(1, room.height - room.bottom);
  const blocksPerPixel =
    MARGIN * Math.max((east - west) / freeWidth, (south - north) / freeHeight);
  const distance = Math.min(
    FARTHEST,
    Math.max(NEAREST, (blocksPerPixel * room.height) / SEEN_HEIGHT),
  );
  const hiddenBelow =
    ((room.bottom / 2) *
      ((SEEN_HEIGHT * distance) / Math.max(1, room.height))) /
    Math.cos(TILT);
  const heights = points.flatMap(({ y }) => y ?? []);
  return beside(
    {
      x: (west + east) / 2,
      y: heights.length > 0 ? median(heights) : USUAL_HEIGHT,
      z: (north + south) / 2 + hiddenBelow,
      distance,
      angle: TILT,
      rotation: 0,
    },
    room,
  );
}

/** The same view, moved so that what it looks at is in the middle of what the panels leave free. */
export function beside<Pose extends CameraPose>(
  pose: Pose,
  { left, right, height }: MapRoom,
): Pose {
  const offset =
    ((right - left) / 2) *
    ((SEEN_HEIGHT * pose.distance) / Math.max(1, height));
  return {
    ...pose,
    x: pose.x + offset * Math.cos(pose.rotation),
    z: pose.z + offset * Math.sin(pose.rotation),
  };
}

function extent(values: readonly number[]): [number, number] {
  return [Math.min(...values), Math.max(...values)];
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}
