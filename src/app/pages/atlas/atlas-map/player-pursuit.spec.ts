import type { BluemapCamera } from '@litopiacommunity/bluemap-angular';
import { eyeOfCamera } from '../../../map/engine/camera-path';
import type { MapRoom } from './overview';
import {
  CATCH_UP,
  onGround,
  pathAlongWith,
  PLAYER_VIEW,
} from './player-pursuit';

const ROOM: MapRoom = {
  width: 1_000,
  height: 500,
  left: 0,
  right: 0,
  bottom: 0,
};
const START: BluemapCamera = {
  mode: 'perspective',
  position: { x: 100, y: 70, z: 200 },
  ...PLAYER_VIEW,
};

describe('la caméra qui accompagne un joueur', () => {
  let marker: BluemapCamera['position'] | null;
  let room: MapRoom;
  let groundAt: (x: number, z: number) => number | null;

  beforeEach(() => {
    marker = { x: 100, y: 72, z: 200 };
    room = ROOM;
    groundAt = () => null;
  });

  const follow = (start = START) =>
    pathAlongWith(
      {
        whereIsMarker: () => marker,
        room: () => room,
        groundAt: (x, z) => groundAt(x, z),
      },
      start,
    );

  /** One frame after the other, as the engine asks for them. */
  function play(path: ReturnType<typeof follow>, from: number, to: number) {
    const cameras: BluemapCamera[] = [];
    for (let elapsed = from; elapsed <= to; elapsed += 20) {
      cameras.push(path(elapsed)!);
    }
    return cameras;
  }

  it('part d’où elle est, le rejoint, puis ne le quitte plus', () => {
    marker = { x: 130, y: 66, z: 180 };
    const path = follow();
    expect(path(0)!.position).toEqual(START.position);
    expect(path(CATCH_UP / 2)!.position.x).toBeCloseTo(115);

    for (const x of [130, 137, 144.5]) {
      marker = { ...marker, x };
      const { position, ...side } = path(CATCH_UP + x)!;
      expect(position.x).toBeCloseTo(x);
      expect(position.y).toBeCloseTo(64);
      expect(position.z).toBeCloseTo(180);
      expect(side.distance).toBeCloseTo(PLAYER_VIEW.distance);
      expect(side.angle).toBeCloseTo(PLAYER_VIEW.angle);
    }
  });

  it('s’arrête quand il n’est plus là', () => {
    const path = follow();
    expect(path(0)).not.toBeNull();
    marker = null;
    expect(path(16)).toBeNull();
  });

  it('se décale sans sauter quand un panneau s’ouvre', () => {
    const path = follow();
    play(path, 0, 2_000);
    room = { ...ROOM, left: 300 };
    const cameras = play(path, 2_020, 4_000);
    const places = cameras.map(({ position }) => position.x);
    expect(places[0]).toBeCloseTo(100);
    expect(places.at(-1)).toBeLessThan(85);
    const steps = places.slice(1).map((x, index) => places[index] - x);
    expect(Math.max(...steps)).toBeLessThan(1);
  });

  it('passe au-dessus d’une colline sans quitter le joueur des yeux', () => {
    // Behind him: the camera is there, he is not under it
    groundAt = (_, z) => (z > 220 ? 120 : 70);
    const cameras = play(follow(), 0, 4_000);
    expect(eyeOfCamera(cameras.at(-1)!).y).toBeCloseTo(125, 0);
    expect(cameras.at(-1)!.position.y).toBeCloseTo(70);
  });

  it('montre de haut le sol au-dessus d’un joueur dans une mine, sans le quitter des yeux', () => {
    marker = { x: 100, y: 14, z: 200 };
    groundAt = () => 63;
    const cameras = play(
      follow({ ...START, position: { x: 100, y: 12, z: 200 } }),
      0,
      4_000,
    );
    const heights = cameras.map((camera) => eyeOfCamera(camera).y);
    expect(heights.at(-1)).toBeCloseTo(103, 0);
    const climbs = heights.slice(1).map((y, index) => y - heights[index]);
    expect(Math.max(...climbs)).toBeLessThan(6);
    for (const { position } of cameras) {
      expect(position.x).toBeCloseTo(100);
      expect(position.y).toBeCloseTo(12);
      expect(position.z).toBeCloseTo(200);
    }
  });

  it('ne s’élève pas pour un arbre au-dessus de lui, ni quand le sol est loin dessous', () => {
    for (const height of [20, 78]) {
      groundAt = () => height;
      const cameras = play(follow(), 0, 2_000);
      expect(cameras.at(-1)!.distance).toBeCloseTo(PLAYER_VIEW.distance);
    }
  });
});

describe('la caméra rendue au visiteur', () => {
  it.each([
    ['en vol', 150, 70],
    ['dans une mine', 12, 70],
    ['sur le sol', 71, 70],
  ])(
    'garde la même image et regarde le sol, pour un joueur %s',
    (_, y, ground) => {
      const camera: BluemapCamera = {
        ...START,
        position: { x: 100, y, z: 200 },
        distance: 45 + Math.max(0, ground - y) * 2,
        angle: 0.6,
        rotation: 0.3,
      };
      const landed = onGround(camera, () => ground);
      const before = eyeOfCamera(camera);
      const after = eyeOfCamera(landed);
      for (const axis of ['x', 'y', 'z'] as const) {
        expect(after[axis]).toBeCloseTo(before[axis]);
      }
      expect(landed.angle).toBe(camera.angle);
      expect(landed.rotation).toBe(camera.rotation);
      // Where the engine puts what it looks at
      const wanted = (ground + 4) * (1 - landed.distance / 500);
      expect(Math.abs(landed.position.y - wanted)).toBeLessThan(0.25);
    },
  );

  it('ne bouge pas où la carte n’a pas de sol', () => {
    expect(onGround(START, () => null)).toEqual(START);
  });
});
