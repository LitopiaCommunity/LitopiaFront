import type { PlaceCoordinates, PlaceType } from '../../apis/archive-api';
import type { CameraPose } from '../archive-views';
import { eyeOf } from './camera-path';
import type { GroundHeight } from './ground';

/** In blocks, from the usual size of such a place. */
const DISTANCES: Record<PlaceType, number> = {
  ville: 170,
  village: 120,
  'quartier-commercant': 90,
  spawn: 130,
  monument: 90,
  base: 80,
  ferme: 70,
  shop: 55,
  infrastructure: 90,
  'lieu-event': 90,
  naturel: 140,
  autre: 80,
};
/** From the south-west, tilted. */
const DIRECTION = { angle: 1, rotation: 0.6 };
/** When neither the archive nor the map knows it. */
const USUAL_HEIGHT = 70;

/** In a tunnel of the roof of the Nether, the rock is a few blocks away. */
const INDOORS = { distance: 4, angle: 1.3, rotation: 0.6 };

/** From where the player stood, for a place dug in the rock. The camera must not move: it would leave it. */
export function indoorPose({ x, y, z }: PlaceCoordinates): CameraPose {
  return { x, y: (y ?? USUAL_HEIGHT) + 1, z, ...INDOORS };
}

/** A view of a place that nobody has framed. */
export async function defaultPose(
  { x, y, z, dimension }: PlaceCoordinates,
  type: PlaceType,
  groundAt: GroundHeight,
): Promise<CameraPose> {
  // Under a ceiling, the relief only knows the ceiling
  const isOpenSky = dimension === 'overworld' || dimension === 'aether';
  const ground = isOpenSky ? await groundAt(x, z) : null;
  const surface = ground === null ? null : ground + 2;

  const pose = {
    x,
    // The height of the archive, unless it is above everything: the camera would look at the air
    y: Math.min(y === null ? Infinity : y + 1, surface ?? Infinity),
    z,
    distance: DISTANCES[type],
    ...DIRECTION,
  };
  if (pose.y === Infinity) {
    pose.y = USUAL_HEIGHT;
  }
  if (surface !== null && pose.y < surface) {
    // Deep in the ground, the camera would be in the rock: it looks at the surface above
    const eye = eyeOf(pose);
    const groundAtEye = await groundAt(eye.x, eye.z);
    if (groundAtEye !== null && eye.y < groundAtEye + 2) {
      pose.y = surface;
    }
  }
  return pose;
}
