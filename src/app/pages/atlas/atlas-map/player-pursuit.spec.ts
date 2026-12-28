import type { BluemapCamera } from '@litopiacommunity/bluemap-angular';
import { eyeOfCamera } from '../../../map/engine/camera-path';
import type { MapRoom } from './overview';
import { CATCH_UP, pathAlongWith, PLAYER_VIEW } from './player-pursuit';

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
  let ground: number | null;

  beforeEach(() => {
    marker = { x: 100, y: 72, z: 200 };
    room = ROOM;
    ground = null;
  });

  const follow = (start = START) =>
    pathAlongWith(
      {
        whereIsMarker: () => marker,
        room: () => room,
        groundAt: async () => ground,
      },
      start,
    );

  /** One frame after the other, as the engine asks for them. */
  async function play(
    path: ReturnType<typeof follow>,
    from: number,
    to: number,
  ) {
    const cameras: BluemapCamera[] = [];
    for (let elapsed = from; elapsed <= to; elapsed += 20) {
      cameras.push(path(elapsed)!);
      await Promise.resolve();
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

  it('se décale sans sauter quand un panneau s’ouvre', async () => {
    const path = follow();
    await play(path, 0, 2_000);
    room = { ...ROOM, left: 300 };
    const cameras = await play(path, 2_020, 4_000);
    const places = cameras.map(({ position }) => position.x);
    expect(places[0]).toBeCloseTo(100);
    expect(places.at(-1)).toBeLessThan(85);
    const steps = places.slice(1).map((x, index) => places[index] - x);
    expect(Math.max(...steps)).toBeLessThan(1);
  });

  it('passe au-dessus du sol sans quitter des yeux un joueur dans une mine', async () => {
    marker = { x: 100, y: 14, z: 200 };
    ground = 63;
    const cameras = await play(
      follow({ ...START, position: { x: 100, y: 12, z: 200 } }),
      0,
      4_000,
    );
    const heights = cameras.map((camera) => eyeOfCamera(camera).y);
    expect(heights.at(-1)).toBeCloseTo(68, 0);
    const climbs = heights.slice(1).map((y, index) => y - heights[index]);
    expect(Math.max(...climbs)).toBeLessThan(3);
    for (const { position } of cameras) {
      expect(position.x).toBeCloseTo(100);
      expect(position.y).toBeCloseTo(12);
      expect(position.z).toBeCloseTo(200);
    }
  });

  it('ne s’élève pas quand le sol est loin dessous', async () => {
    ground = 20;
    const cameras = await play(follow(), 0, 2_000);
    expect(cameras.at(-1)!.distance).toBeCloseTo(PLAYER_VIEW.distance);
  });
});
