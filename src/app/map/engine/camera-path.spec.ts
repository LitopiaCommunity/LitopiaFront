import { Camera, CameraShot } from '../../apis/archive-api';
import {
  eyeOf,
  eyeOfCamera,
  flightInSight,
  flightOver,
  orbitPath,
  pathOf,
  shotsPath,
  targetOf,
  toEngineCamera,
} from './camera-path';

const POSE = { x: 10, y: 70, z: -20, distance: 80, rotation: 0.6, angle: 1 };
const CAMERA: Camera = {
  ...POSE,
  dimension: 'overworld',
  depuis: 'SO',
  orbite: true,
  plans: [],
};

const SHOTS: CameraShot[] = [
  { x: 0, y: 64, z: 0, distance: 5, rotation: 3, angle: 1.2, duree: 4 },
  { x: 30, y: 70, z: 0, distance: 5, rotation: -3, angle: 1.4, duree: 6 },
  { x: 30, y: 80, z: 40, distance: 9, rotation: -2, angle: 1 },
];

describe('la caméra d’un lieu', () => {
  it('se tient à la bonne distance de ce qu’elle regarde', () => {
    const eye = eyeOf(POSE);
    expect(Math.hypot(eye.x - 10, eye.y - 70, eye.z + 20)).toBeCloseTo(80);
    expect(eyeOf({ ...POSE, angle: 0 })).toEqual({ x: 10, y: 150, z: -20 });

    const target = targetOf(eye, 80, POSE.angle, POSE.rotation);
    expect(target.x).toBeCloseTo(10);
    expect(target.y).toBeCloseTo(70);
    expect(target.z).toBeCloseTo(-20);
  });

  it('vole librement pour regarder au-dessus de l’horizon', () => {
    expect(toEngineCamera(POSE).mode).toBe('perspective');
    const sky = { ...POSE, angle: 1.9 };
    expect(toEngineCamera(sky)).toEqual({
      mode: 'free',
      position: eyeOf(sky),
      distance: 0,
      angle: 1.9,
      rotation: 0.6,
    });
  });

  it('tourne autour d’un bâtiment, jamais à l’intérieur', () => {
    expect(pathOf(CAMERA)).not.toBeNull();
    expect(pathOf({ ...CAMERA, orbite: false })).toBeNull();
    expect(pathOf({ ...CAMERA, angle: 1.9 })).toBeNull();
    expect(pathOf({ ...CAMERA, orbite: false, plans: SHOTS })).not.toBeNull();
  });
});

describe('un tour du lieu', () => {
  const start = toEngineCamera(POSE);

  it('part de la première vue et dure 135 secondes', () => {
    const at = orbitPath(start);
    expect(at(0)).toEqual(start);
    expect(at(135_000).rotation).toBeCloseTo(0.6 + 2 * Math.PI);
  });

  it('suit le sens et la durée demandés', () => {
    const at = orbitPath(start, { sens: -1, dureeTour: 60 });
    expect(at(30_000).rotation).toBeCloseTo(0.6 - Math.PI);
  });

  it('va et vient entre ses limites', () => {
    const at = orbitPath(start, { balayage: { de: -0.2, a: 0.5 } });
    const turns = Array.from(
      { length: 400 },
      (_, second) => at(second * 1000).rotation - 0.6,
    );
    expect(turns[0]).toBeCloseTo(0);
    expect(turns[1]).toBeGreaterThan(0);
    expect(Math.min(...turns)).toBeCloseTo(-0.2, 2);
    expect(Math.max(...turns)).toBeCloseTo(0.5, 2);
  });

  it('penche sans jamais passer sous l’horizon', () => {
    const at = orbitPath(start, { inclinaisonOrbite: 0.9, tangageOrbite: 0.4 });
    expect(at(0).angle).toBe(1);
    for (let time = 0; time < 135_000; time += 1000) {
      expect(at(time).angle).toBeGreaterThanOrEqual(0.05);
      expect(at(time).angle).toBeLessThanOrEqual(Math.PI / 2);
    }
  });
});

describe('un vol vers un lieu lointain', () => {
  const from = toEngineCamera(POSE);
  const to = toEngineCamera({ ...POSE, x: 3000, rotation: -3, angle: 1.9 });
  const at = flightOver(from, to, 4000);

  it('part et arrive exactement là où il faut', () => {
    for (const [time, camera] of [
      [0, from],
      [4000, to],
      // The engine can draw a frame a little late
      [4020, to],
    ] as const) {
      const eye = eyeOfCamera(camera);
      expect(at(time).position.x).toBeCloseTo(eye.x);
      expect(at(time).position.y).toBeCloseTo(eye.y);
      expect(at(time).position.z).toBeCloseTo(eye.z);
      expect(at(time).angle).toBeCloseTo(camera.angle);
    }
  });

  it('passe au-dessus des montagnes', () => {
    expect(at(2000).position.y).toBeGreaterThan(500);
    expect(at(2000).angle).toBeCloseTo(0.9);
  });
});

describe('un vol au-dessus des repères de l’Atlas', () => {
  const from = toEngineCamera(POSE);
  const to = toEngineCamera({ ...POSE, x: 3000, distance: 4000, angle: 0.6 });

  it('suit la même trajectoire, sans la caméra libre qui cache les repères', () => {
    const free = flightOver(from, to, 4000);
    const at = flightInSight(from, to, 4000);
    for (const time of [0, 700, 2000, 3500, 4000]) {
      const camera = at(time);
      const eye = eyeOfCamera(camera);
      const expected = free(time);
      expect(camera.mode).toBe('perspective');
      expect(eye.x).toBeCloseTo(expected.position.x);
      expect(eye.y).toBeCloseTo(expected.position.y);
      expect(eye.z).toBeCloseTo(expected.position.z);
      expect(camera.angle).toBe(expected.angle);
    }
    expect(at(0).distance).toBeCloseTo(from.distance);
    expect(at(4000).distance).toBeCloseTo(to.distance);
    expect(at(2000).distance).toBeGreaterThan(2000);
  });

  it('reste libre pour finir au-dessus de l’horizon', () => {
    const sky = toEngineCamera({ ...POSE, x: 3000, angle: 1.9 });
    expect(flightInSight(from, sky, 4000)(4000).mode).toBe('free');
  });
});

describe('une suite de plans', () => {
  // 12 seconds for the last one, that does not say
  const TOTAL = 22_000;

  it('passe par chaque plan, puis recommence', () => {
    const at = shotsPath(SHOTS);
    [0, 4000, 10_000].forEach((time, index) => {
      const { x, y, z, distance, angle } = SHOTS[index];
      const camera = at(time);
      expect(camera.position.x).toBeCloseTo(x);
      expect(camera.position.y).toBeCloseTo(y);
      expect(camera.position.z).toBeCloseTo(z);
      expect(camera.distance).toBeCloseTo(distance);
      expect(camera.angle).toBeCloseTo(angle);
    });
    expect(at(TOTAL + 4000).position.x).toBeCloseTo(30);
  });

  it('tourne par le plus court', () => {
    const at = shotsPath(SHOTS);
    // From 3 to -3 radians: 0.28 forward, not 6 back
    expect(at(4000).rotation - at(0).rotation).toBeCloseTo(2 * Math.PI - 6);
  });

  it('n’a ni saut ni à-coup, même en bouclant', () => {
    const at = shotsPath(SHOTS);
    const x = (time: number) => at(time).position.x;
    for (const time of [4000, 10_000, TOTAL]) {
      expect(x(time + 1) - x(time)).toBeCloseTo(x(time) - x(time - 1), 3);
    }
  });

  it('se joue en vue libre dès qu’un plan regarde le ciel', () => {
    const at = shotsPath([...SHOTS, { ...SHOTS[0], angle: 1.9 }]);
    expect(at(0).mode).toBe('free');
    expect(at(0).position.x).toBeCloseTo(eyeOf(SHOTS[0]).x);
  });
});
