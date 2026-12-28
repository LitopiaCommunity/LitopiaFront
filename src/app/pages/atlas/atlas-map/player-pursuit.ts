import type { BluemapCamera } from '@litopiacommunity/bluemap-angular';
import {
  type CameraPose,
  eyeOf,
  eyeOfCamera,
  targetOf,
  toEngineCamera,
} from '../../../map/engine/camera-path';
import type { LiveGroundHeight } from '../../../map/engine/ground';
import { inFreeRoom, MapRoom } from './overview';
import { MARKER_HEIGHT } from './player-markers';

/** From where the camera looks at a player: above the trees, close enough to see what he builds. */
export const PLAYER_VIEW = { distance: 45, angle: 0.95, rotation: 0 };

/** In milliseconds: how long the camera takes to join the player, or to give room to a panel. */
export const CATCH_UP = 1_000;
/** How fast the camera goes over a hill: two thirds of the way in this time. */
const CLIMB = 300;
/** In blocks: the camera stays that high above the ground and the trees. */
const CLEARANCE = 5;
/**
 * In blocks. Over a mine, the camera stays high above the ground, to show what is around. A player who has less
 * than `from` over his head is under a tree or a roof; from `to` on, he is in a mine.
 */
const MINE = { from: 10, to: 30, height: 40 };
/** In milliseconds: slower than for a hill, or the camera would go up and down with each tree over the mine. */
const MINE_CLIMB = 2_000;

/**
 * How the engine keeps a camera that a visitor holds on the ground: it looks this high above the block that is
 * on top, and lower and lower as it goes back, until `sea`, where it looks at the height zero.
 */
const ENGINE_GROUND = { above: 4, sea: 500 };
/** In blocks: how far the ground is looked for in front of the camera, and how closely. */
const SIGHT = { nearest: 5, farthest: 1_500, step: 0.25 };
/** In blocks, less than a tile of the relief: how closely the ground in front of the camera is asked for. */
const AHEAD = 250;
/** Closer than this, nobody sees the difference. */
const ON_THE_GROUND = 0.2;

export interface Companion {
  /** Where his marker is drawn on this frame. Null: he is not there any more. */
  whereIsMarker: () => BluemapCamera['position'] | null;
  /** The same object until the map or its panels change. */
  room: () => MapRoom;
  /** Null where the ground is a roof: the player is under it, and so is the camera. */
  groundAt: LiveGroundHeight | null;
}

type Move = Pick<CameraPose, 'x' | 'y' | 'z' | 'distance' | 'angle'>;

/**
 * Along with a player, who stays at the same place on the screen. The camera leaves from where it is and joins
 * him without a jump. When a hill is in its way, it goes higher and keeps looking at him; when he is in a mine
 * too, for the ground above him to be seen from high enough. Ends when there is nobody left to follow.
 */
export function pathAlongWith(
  { whereIsMarker, room, groundAt }: Companion,
  start: BluemapCamera,
): (elapsed: number) => BluemapCamera | null {
  const { position, distance, angle } = start;
  let drawn: Move = { ...position, distance, angle };
  let knownRoom: MapRoom | null = null;
  /** What was left to do when it began to join him. */
  let gap = drawn;
  let gapSince = 0;

  /** The ground above him. Smoothed, from the first time that it is known. */
  let roof: number | null = null;
  let lift = 0;
  let last = 0;

  /** How much higher the eye must be. Smoothed: the ground goes up by whole blocks, and by whole trees. */
  const liftAt = (elapsed: number, feet: CameraPose) => {
    const eye = eyeOf(feet);
    const eased = (time: number) => 1 - Math.exp((last - elapsed) / time);
    const hill = groundAt?.(eye.x, eye.z) ?? null;
    const top = groundAt?.(feet.x, feet.z) ?? null;
    if (top !== null) {
      roof = roof === null ? top : roof + (top - roof) * eased(MINE_CLIMB);
    }
    const wanted = Math.max(
      0,
      hill === null ? 0 : hill + CLEARANCE - eye.y,
      roof === null ? 0 : roof + heightOverMine(roof - feet.y) - eye.y,
    );
    lift += (wanted - lift) * eased(CLIMB);
    last = elapsed;
    return lift;
  };

  return (elapsed) => {
    const marker = whereIsMarker();
    if (!marker) {
      return null;
    }
    const pose = {
      ...marker,
      y: marker.y - MARKER_HEIGHT,
      ...PLAYER_VIEW,
    };
    const currentRoom = room();
    const goal = inFreeRoom(raised(pose, liftAt(elapsed, pose)), currentRoom);
    if (currentRoom !== knownRoom) {
      knownRoom = currentRoom;
      gap = moved(drawn, goal, -1);
      gapSince = elapsed;
    }
    drawn = moved(goal, gap, 1 - smooth((elapsed - gapSince) / CATCH_UP));
    const camera = toEngineCamera({ ...drawn, rotation: goal.rotation });
    if (groundAt) {
      askAhead(camera, groundAt);
    }
    return camera;
  };
}

/** The visitor may take the camera back at any time: the ground that `onGround` looks for must be there by then. */
function askAhead(camera: BluemapCamera, groundAt: LiveGroundHeight) {
  const eye = eyeOfCamera(camera);
  const { angle, rotation } = camera;
  let height = eye.y;
  for (
    let distance = SIGHT.nearest;
    distance <= SIGHT.farthest && height > 0;
    distance += AHEAD
  ) {
    const point = targetOf(eye, distance, angle, rotation);
    groundAt(point.x, point.z);
    height = point.y;
  }
}

/**
 * The same picture, from a camera that looks at the ground as the engine wants it. The engine takes the camera
 * back with the first gesture of the visitor, and would move it there at once.
 */
export function onGround(
  camera: BluemapCamera,
  groundAt: LiveGroundHeight,
): BluemapCamera {
  const eye = eyeOfCamera(camera);
  const { angle, rotation } = camera;
  const under = groundAt(eye.x, eye.z) ?? 0;
  let best = camera;
  let least = Infinity;
  for (
    let distance = SIGHT.nearest;
    distance <= SIGHT.farthest && least > ON_THE_GROUND;
    distance += SIGHT.step
  ) {
    const position = targetOf(eye, distance, angle, rotation);
    const ground = groundAt(position.x, position.z);
    if (ground !== null) {
      const share = Math.max(0, 1 - distance / ENGINE_GROUND.sea);
      const wanted = Math.max(
        (ground + ENGINE_GROUND.above) * share,
        lowestLook(distance, under),
      );
      const gap = Math.abs(position.y - wanted);
      if (gap < least) {
        least = gap;
        best = { ...camera, position, distance };
      }
    }
  }
  return best;
}

/** The engine also looks higher when the ground under the eye is high, for the eye to stay out of it. */
function lowestLook(distance: number, under: number): number {
  const steepness = Math.sqrt(Math.max(0, distance - 5) / 2_000);
  const lowestAngle = Math.max(0, 1 - steepness) * (Math.PI / 2);
  return under + 2 - distance * Math.cos(lowestAngle);
}

/** From none under a tree to all of it over a mine. */
function heightOverMine(depth: number): number {
  const share = (depth - MINE.from) / (MINE.to - MINE.from);
  return MINE.height * Math.min(1, Math.max(0, share));
}

/** The eye goes straight up, and still looks at the same point. */
function raised(pose: CameraPose, height: number): CameraPose {
  const across = pose.distance * Math.sin(pose.angle);
  const up = pose.distance * Math.cos(pose.angle) + height;
  return {
    ...pose,
    distance: Math.hypot(across, up),
    angle: Math.atan2(across, up),
  };
}

function moved(from: Move, by: Move, times: number): Move {
  return {
    x: from.x + by.x * times,
    y: from.y + by.y * times,
    z: from.z + by.z * times,
    distance: from.distance + by.distance * times,
    angle: from.angle + by.angle * times,
  };
}

/** From 0 to 1, without a jerk at either end. */
function smooth(progress: number): number {
  const time = Math.min(1, Math.max(0, progress));
  return time * time * (3 - 2 * time);
}
