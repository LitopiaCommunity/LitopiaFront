import type { BluemapCamera } from '@litopiacommunity/bluemap-angular';
import {
  type CameraPose,
  eyeOf,
  toEngineCamera,
} from '../../../map/engine/camera-path';
import type { GroundHeight } from '../../../map/engine/ground';
import { inFreeRoom, MapRoom } from './overview';
import { MARKER_HEIGHT } from './player-markers';

/** From where the camera looks at a player: above the trees, close enough to see what he builds. */
export const PLAYER_VIEW = { distance: 45, angle: 0.95, rotation: 0 };

/** In milliseconds: how long the camera takes to join the player, or to give room to a panel. */
export const CATCH_UP = 1_000;
/** Between two looks at the height of the ground. */
const GROUND_STEP = 250;
/** How fast the camera goes over a hill: two thirds of the way in this time. */
const CLIMB = 300;
/** In blocks: the camera stays that high above the ground and the trees. */
const CLEARANCE = 5;

export interface Companion {
  /** Where his marker is drawn on this frame. Null: he is not there any more. */
  whereIsMarker: () => BluemapCamera['position'] | null;
  /** The same object until the map or its panels change. */
  room: () => MapRoom;
  /** Null where the ground is a roof: the player is under it, and so is the camera. */
  groundAt: GroundHeight | null;
}

type Move = Pick<CameraPose, 'x' | 'y' | 'z' | 'distance' | 'angle'>;

/**
 * Along with a player, who stays at the same place on the screen. The camera leaves from where it is and joins
 * him without a jump. When a hill is in its way, or when he is in a mine, it goes higher and keeps looking at
 * him. Ends when there is nobody left to follow.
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

  let ground: number | null = null;
  let groundAskedAt = -Infinity;
  let lift = 0;
  let last = 0;

  /** How much higher the eye must be. Smoothed: the ground goes up by whole blocks, and by whole trees. */
  const liftAt = (
    elapsed: number,
    eye: { x: number; y: number; z: number },
  ) => {
    if (groundAt && elapsed - groundAskedAt >= GROUND_STEP) {
      groundAskedAt = elapsed;
      void groundAt(eye.x, eye.z).then((height) => (ground = height));
    }
    const wanted =
      ground === null ? 0 : Math.max(0, ground + CLEARANCE - eye.y);
    lift += (wanted - lift) * (1 - Math.exp((last - elapsed) / CLIMB));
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
    const goal = inFreeRoom(
      raised(pose, liftAt(elapsed, eyeOf(pose))),
      currentRoom,
    );
    if (currentRoom !== knownRoom) {
      knownRoom = currentRoom;
      gap = moved(drawn, goal, -1);
      gapSince = elapsed;
    }
    drawn = moved(goal, gap, 1 - smooth((elapsed - gapSince) / CATCH_UP));
    return toEngineCamera({ ...drawn, rotation: goal.rotation });
  };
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
