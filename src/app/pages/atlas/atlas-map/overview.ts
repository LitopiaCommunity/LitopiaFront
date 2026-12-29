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
  /** The title of a panel that is put away: only what opens over the map stays under it. */
  top?: number;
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
/** In blocks: from there, a path of a few blocks is much wider than the line that marks it. */
const CLOSE = 45;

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
  const heights = points.flatMap(({ y }) => y ?? []);
  const pose: CameraPose = {
    x: (west + east) / 2,
    y: heights.length > 0 ? median(heights) : USUAL_HEIGHT,
    z: (north + south) / 2,
    distance,
    angle: TILT,
    rotation: 0,
  };
  return inFreeRoom(pose, room);
}

/** From above, close to the middle of a path: what was built there shows, and not only its line. */
export function poseOnPath(
  segments: readonly (readonly MapPoint[])[],
  room: MapRoom,
): CameraPose | null {
  const [longest] = segments
    .filter((points) => points.length > 0)
    .sort((a, b) => lengthOf(b) - lengthOf(a));
  if (!longest) {
    return null;
  }
  const { x, y, z } = halfwayAlong(longest);
  return inFreeRoom(
    {
      x,
      y: y ?? USUAL_HEIGHT,
      z,
      distance: CLOSE,
      angle: TILT,
      rotation: 0,
    },
    room,
  );
}

function lengthOf(path: readonly MapPoint[]): number {
  return path
    .slice(1)
    .reduce((sum, point, index) => sum + gapOf(path[index], point), 0);
}

function gapOf(from: MapPoint, to: MapPoint): number {
  return Math.hypot(to.x - from.x, to.z - from.z);
}

function halfwayAlong(path: readonly MapPoint[]): MapPoint {
  let left = lengthOf(path) / 2;
  for (const [index, end] of path.slice(1).entries()) {
    const start = path[index];
    const gap = gapOf(start, end);
    if (gap > 0 && gap >= left) {
      const part = left / gap;
      return {
        x: start.x + (end.x - start.x) * part,
        y: start.y,
        z: start.z + (end.z - start.z) * part,
      };
    }
    left -= gap;
  }
  return path[0];
}

/** In blocks: around places that are on top of each other. */
const GROUP = 60;

/** Closer to these points, that then fill the room between the panels, from the side where the camera is. */
export function poseAround(
  points: readonly MapPoint[],
  { rotation, angle }: Pick<CameraPose, 'rotation' | 'angle'>,
  room: MapRoom,
): CameraPose {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  // To the right of the screen, then to its bottom
  const [left, right] = extent(points.map(({ x, z }) => x * cos + z * sin));
  const [top, bottom] = extent(points.map(({ x, z }) => z * cos - x * sin));
  const freeWidth = Math.max(1, room.width - room.left - room.right);
  const freeHeight = Math.max(1, room.height - room.bottom);
  const blocksPerPixel =
    MARGIN * Math.max((right - left) / freeWidth, (bottom - top) / freeHeight);
  const across = (left + right) / 2;
  const down = (top + bottom) / 2;
  return inFreeRoom(
    {
      x: across * cos - down * sin,
      y: median(points.map(({ y }) => y ?? USUAL_HEIGHT)),
      z: across * sin + down * cos,
      distance: Math.max(GROUP, (blocksPerPixel * room.height) / SEEN_HEIGHT),
      // Near the horizon, they would be behind each other
      angle: Math.min(angle, TILT),
      rotation,
    },
    room,
  );
}

/** The same view, moved so that nothing hides what it looks at. */
export function inFreeRoom<Pose extends CameraPose>(
  pose: Pose,
  room: MapRoom,
): Pose {
  return beside(above(pose, room), room);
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

/** In blocks: closer, the camera is in a room, whose walls are near. */
const OUTDOORS = 25;
/** The camera is never moved farther than from this tilt: near the horizon, it would go out of sight. */
const LEAST_COSINE = 0.4;

/** In pixels, what the buttons take at the top: a sheet leaves the rest free. */
const BUTTONS = 60;

/** The same view, moved so that what it looks at stands above the bar or the sheet at the bottom. */
export function above<Pose extends CameraPose>(
  pose: Pose,
  { bottom, height }: MapRoom,
): Pose {
  if (pose.distance < OUTDOORS) {
    return pose;
  }
  const offset =
    ((Math.max(0, bottom - BUTTONS) / 2) *
      ((SEEN_HEIGHT * pose.distance) / Math.max(1, height))) /
    Math.max(LEAST_COSINE, Math.cos(pose.angle));
  return {
    ...pose,
    x: pose.x - offset * Math.sin(pose.rotation),
    z: pose.z + offset * Math.cos(pose.rotation),
  };
}

function extent(values: readonly number[]): [number, number] {
  return [Math.min(...values), Math.max(...values)];
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}
