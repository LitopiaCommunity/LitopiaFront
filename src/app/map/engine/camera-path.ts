import type { BluemapCamera } from '@litopiacommunity/bluemap-angular';
import type { Camera, CameraShot } from '../../apis/archive-api';

/** Where a camera stands, by what it looks at. The angles are in radians. */
export type CameraPose = Pick<
  Camera,
  'x' | 'y' | 'z' | 'distance' | 'rotation' | 'angle'
>;

/** The camera at each frame, from the milliseconds since the movement began. */
export type CameraPath = (elapsed: number) => BluemapCamera;

interface Point {
  x: number;
  y: number;
  z: number;
}

/** In seconds, when the archive does not say. */
const SHOT_DURATION = 12;
const TURN_DURATION = 135;

const HORIZON = Math.PI / 2;
/** Around the horizon, the rounding of the archive is not a look at the sky. */
const TOLERANCE = 0.001;
const TURN = 2 * Math.PI;

/** Where the camera stands to look at this point. Angle 0: from above. Rotation 0: from the south. */
export function eyeOf({
  x,
  y,
  z,
  distance,
  angle,
  rotation,
}: CameraPose): Point {
  return {
    x: x - distance * Math.sin(angle) * Math.sin(rotation),
    y: y + distance * Math.cos(angle),
    z: z + distance * Math.sin(angle) * Math.cos(rotation),
  };
}

/** The same calculation as `eyeOf`, the other way: the point this far in front of the eye. */
export function targetOf(
  eye: Point,
  distance: number,
  angle: number,
  rotation: number,
): Point {
  return {
    x: eye.x + distance * Math.sin(angle) * Math.sin(rotation),
    y: eye.y - distance * Math.cos(angle),
    z: eye.z - distance * Math.sin(angle) * Math.cos(rotation),
  };
}

/** A camera that turns around a point never looks above the horizon: such a view flies freely. */
export function toEngineCamera(pose: CameraPose): BluemapCamera {
  const { x, y, z, distance, angle, rotation } = pose;
  return looksAtSky(pose)
    ? { mode: 'free', position: eyeOf(pose), distance: 0, angle, rotation }
    : { mode: 'perspective', position: { x, y, z }, distance, angle, rotation };
}

function looksAtSky({ angle }: Pick<CameraPose, 'angle'>): boolean {
  return angle > HORIZON + TOLERANCE;
}

/** How the camera of a place moves. Null: it stays still. */
export function pathOf(camera: Camera): CameraPath | null {
  if (camera.plans.length > 1) {
    return shotsPath(camera.plans);
  }
  // Inside a building, a turn would go through the walls. The free camera has nothing to turn around.
  return camera.orbite && !looksAtSky(camera)
    ? orbitPath(toEngineCamera(camera), camera)
    : null;
}

type Orbit = Partial<
  Pick<
    Camera,
    'balayage' | 'sens' | 'dureeTour' | 'inclinaisonOrbite' | 'tangageOrbite'
  >
>;

/** A slow turn around the place, from its first view. */
export function orbitPath(start: BluemapCamera, orbit: Orbit = {}): CameraPath {
  const offsetAt = orbitOffset(orbit);
  return (elapsed) => {
    const offset = offsetAt(elapsed);
    return {
      ...start,
      rotation: start.rotation + offset,
      angle: orbitAngle(start.angle, offset, orbit),
    };
  };
}

/**
 * How far the camera has turned. A whole turn has a steady speed. Between two limits (`balayage`), the
 * camera leaves in the direction it is told, slows down near a limit, and comes back.
 */
function orbitOffset({
  balayage,
  sens = 1,
  dureeTour = TURN_DURATION,
}: Orbit): (elapsed: number) => number {
  const speed = TURN / (dureeTour * 1000);
  if (!balayage) {
    return (elapsed) => sens * speed * elapsed;
  }
  const from = Math.min(balayage.de, 0);
  const to = Math.max(balayage.a, 0);
  const amplitude = (to - from) / 2;
  const middle = (to + from) / 2;
  if (amplitude < TOLERANCE) {
    return () => 0;
  }
  const oneWay = (to - from) / speed;
  const phase = (sens * Math.acos(clamp(middle / amplitude, -1, 1))) / Math.PI;
  return (elapsed) =>
    middle - amplitude * Math.cos(Math.PI * (phase + elapsed / oneWay));
}

/** The orbit leans to a side (`inclinaisonOrbite`) or to the back (`tangageOrbite`): the first view does not move. */
function orbitAngle(
  angle: number,
  offset: number,
  { inclinaisonOrbite: roll = 0, tangageOrbite: pitch = 0 }: Orbit,
): number {
  return roll || pitch
    ? clamp(
        angle - roll * Math.sin(offset) - pitch * (1 - Math.cos(offset)),
        0.05,
        HORIZON,
      )
    : angle;
}

/** In blocks: how high a long flight goes, whatever its length. Few mountains are taller. */
const FLIGHT_HEIGHT = { perBlock: 0.3, least: 150, most: 500 };
/** Half way, the camera looks at the ground it flies over. */
const LOOKING_DOWN = 0.9;

/** Where a camera of the engine stands, whichever way it is held. */
export function eyeOfCamera({
  mode,
  position,
  distance,
  angle,
  rotation,
}: BluemapCamera): Point {
  return mode === 'free'
    ? position
    : eyeOf({ ...position, distance, angle, rotation });
}

/** Over the mountains, and not through them: for a place far away on the same map. */
export function flightOver(
  from: BluemapCamera,
  to: BluemapCamera,
  duration: number,
): CameraPath {
  const start = eyeOfCamera(from);
  const end = eyeOfCamera(to);
  const length = Math.hypot(end.x - start.x, end.z - start.z);
  const height = clamp(
    length * FLIGHT_HEIGHT.perBlock,
    FLIGHT_HEIGHT.least,
    FLIGHT_HEIGHT.most,
  );
  const turn = shortestTurn(from.rotation, to.rotation);

  return (elapsed) => {
    const time = clamp(elapsed / duration, 0, 1);
    const progress = time * time * (3 - 2 * time);
    const between = (a: number, b: number) => a + (b - a) * progress;
    const climb = Math.sin(Math.PI * progress);
    const angle = between(from.angle, to.angle);
    return {
      mode: 'free',
      position: {
        x: between(start.x, end.x),
        y: between(start.y, end.y) + height * climb,
        z: between(start.z, end.z),
      },
      distance: 0,
      angle: angle + (LOOKING_DOWN - angle) * climb * climb,
      rotation: from.rotation + turn * progress,
    };
  };
}

/** In blocks: from the top of a flight, the map is seen as from this far. */
const FLIGHT_REACH = 800;

/**
 * The same flight, for a map with pins: the engine hides those that are more than 2 000 blocks away from a free
 * camera. This one looks at a point in front of it, and sees as far as its distance to that point allows.
 */
export function flightInSight(
  from: BluemapCamera,
  to: BluemapCamera,
  duration: number,
): CameraPath {
  const path = flightOver(from, to, duration);
  return (elapsed) => {
    const camera = path(elapsed);
    const { position, angle, rotation } = camera;
    if (angle > HORIZON) {
      return camera;
    }
    const time = clamp(elapsed / duration, 0, 1);
    const distance = Math.max(
      1,
      from.distance +
        (to.distance - from.distance) * time +
        FLIGHT_REACH * Math.sin(Math.PI * time),
    );
    return {
      mode: 'perspective',
      position: targetOf(position, distance, angle, rotation),
      distance,
      angle,
      rotation,
    };
  };
}

/** x, y, z of the eye, distance, angle, rotation. */
type Key = readonly number[];
const ROTATION = 5;

interface Segment {
  start: number;
  duration: number;
  /** For each number of the key, the four points of its Bézier curve. */
  curves: readonly (readonly [number, number, number, number])[];
}

/**
 * A smooth loop through all the shots. The eye follows the curve, not the point it looks at: around that
 * point, it would draw arcs through the walls of a room. The speed is the same on both sides of a shot.
 */
export function shotsPath(shots: readonly CameraShot[]): CameraPath {
  const segments = segmentsOf(shots);
  const last = segments[segments.length - 1];
  const total = last.start + last.duration;
  const isFree = shots.some(looksAtSky);

  return (elapsed) => {
    const time = modulo(elapsed, total);
    const segment =
      segments.find(({ start, duration }) => time < start + duration) ?? last;
    const progress = (time - segment.start) / segment.duration;
    const [x, y, z, distance, angle, rotation] = segment.curves.map((curve) =>
      bezier(curve, progress),
    );
    const eye = { x, y, z };
    return isFree
      ? { mode: 'free', position: eye, distance: 0, angle, rotation }
      : {
          mode: 'perspective',
          position: targetOf(eye, distance, angle, rotation),
          distance,
          angle,
          rotation,
        };
  };
}

function segmentsOf(shots: readonly CameraShot[]): Segment[] {
  const keyAt = loopOfKeys(shots);
  const durations = shots.map(
    ({ duree }) => (duree && duree > 0 ? duree : SHOT_DURATION) * 1000,
  );
  const durationAt = (index: number) =>
    durations[modulo(index, durations.length)];
  const speedsAt = (index: number) =>
    keyAt(index).map((value, field) =>
      speedThrough(
        [keyAt(index - 1)[field], value, keyAt(index + 1)[field]],
        [durationAt(index - 1), durationAt(index)],
        field !== ROTATION,
      ),
    );

  let start = 0;
  return shots.map((_, index) => {
    const duration = durations[index];
    const to = keyAt(index + 1);
    const leaving = speedsAt(index);
    const arriving = speedsAt(index + 1);
    const segment = {
      start,
      duration,
      curves: keyAt(index).map(
        (from, field) =>
          [
            from,
            from + (leaving[field] * duration) / 3,
            to[field] - (arriving[field] * duration) / 3,
            to[field],
          ] as const,
      ),
    };
    start += duration;
    return segment;
  });
}

/** The keys of the shots, before the first and after the last too: the rotation then keeps going round. */
function loopOfKeys(shots: readonly CameraShot[]): (index: number) => Key {
  const rotations = [shots[0].rotation];
  for (let index = 1; index < shots.length; index++) {
    rotations.push(
      rotations[index - 1] +
        shortestTurn(shots[index - 1].rotation, shots[index].rotation),
    );
  }
  const lapTurn =
    rotations[rotations.length - 1] +
    shortestTurn(shots[shots.length - 1].rotation, shots[0].rotation) -
    rotations[0];

  return (position) => {
    const index = modulo(position, shots.length);
    const lap = Math.floor(position / shots.length);
    const { distance, angle } = shots[index];
    const { x, y, z } = eyeOf(shots[index]);
    return [x, y, z, distance, angle, rotations[index] + lap * lapTurn];
  };
}

/**
 * The speed at a shot, from the values before, at and after it. Bounded (as Fritsch and Carlson do), it is
 * null at a peak and the curve never leaves the box of the two shots: the eye does not swell into a wall.
 */
function speedThrough(
  [before, value, after]: readonly [number, number, number],
  [arriving, leaving]: readonly [number, number],
  isBounded: boolean,
): number {
  const slopeBefore = (value - before) / arriving;
  const slopeAfter = (after - value) / leaving;
  const mean =
    (leaving * slopeBefore + arriving * slopeAfter) / (arriving + leaving);
  if (!isBounded) {
    return mean;
  }
  if (slopeBefore * slopeAfter <= 0) {
    return 0;
  }
  const most = 3 * Math.min(Math.abs(slopeBefore), Math.abs(slopeAfter));
  return Math.sign(mean) * Math.min(Math.abs(mean), most);
}

function bezier(
  [a, b, c, d]: readonly [number, number, number, number],
  t: number,
): number {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

function shortestTurn(from: number, to: number): number {
  return Math.PI - modulo(from - to + Math.PI, TURN);
}

function modulo(value: number, size: number): number {
  return ((value % size) + size) % size;
}

function clamp(value: number, least: number, most: number): number {
  return Math.min(most, Math.max(least, value));
}
