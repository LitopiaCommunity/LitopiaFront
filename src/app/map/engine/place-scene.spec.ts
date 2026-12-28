import { Camera, NetherRoof, PlaceView } from '../../apis/archive-api';
import { ArchiveMap } from '../map-catalogue';
import { eyeOf } from './camera-path';
import { defaultPose } from './default-pose';
import { heightIn } from './ground';
import { findScene } from './place-scene';

const MAPS: ArchiveMap[] = ['overworld', 'nether'].map((dimension) => ({
  id: `litopia_s4_${dimension}`,
  name: dimension,
  season: 'litopia-s4',
  dimension,
  roof:
    dimension === 'nether' ? { full: 'complet', minY: 90, maxY: 127 } : null,
}));
const CAMERA: Camera = {
  x: 1,
  y: 80,
  z: 2,
  distance: 50,
  rotation: 0,
  angle: 1,
  dimension: 'overworld',
  depuis: 'S',
  orbite: true,
  plans: [],
  fixe: { x: 5, y: 90, z: 6, distance: 30, rotation: 1, angle: 0.5 },
};
const VIEW: PlaceView = {
  place: 's4-base',
  coord: { x: 0, y: 70, z: 0, dimension: 'overworld' },
  camera: CAMERA,
  map: { season: 'litopia-s4', terrainOnly: false },
};
const OPTIONS = { mapFolder: '/maps', type: 'base', isStill: false } as const;

const sceneOf = (view: Partial<PlaceView>, options = {}) =>
  findScene({ ...VIEW, ...view }, MAPS, { ...OPTIONS, ...options });

describe('ce que la carte montre d’un lieu', () => {
  it('suit le cadrage de l’archive', async () => {
    const scene = await sceneOf({});
    expect(scene).toMatchObject({
      mapId: 'litopia_s4_overworld',
      start: { position: { x: 1, y: 80, z: 2 }, distance: 50 },
      followsGround: true,
      hasNight: true,
    });
    expect(scene?.path).not.toBeNull();
  });

  it('préfère la vue immobile quand la page la demande, s’il y en a une', async () => {
    expect(await sceneOf({}, { isStill: true })).toMatchObject({
      start: { position: { x: 5, y: 90, z: 6 } },
      path: null,
    });
    const camera = { ...CAMERA, fixe: undefined };
    expect((await sceneOf({ camera }, { isStill: true }))?.path).not.toBeNull();
  });

  it('n’existe ni dans un monde ni dans une dimension sans carte', async () => {
    const map = { season: 'litopia-s1', terrainOnly: false };
    expect(await sceneOf({ map })).toBeNull();
    const coord = { x: 0, y: 0, z: 0, dimension: 'end' } as const;
    expect(await sceneOf({ coord })).toBeNull();
  });

  it('entre dans le toit du Nether, sans tourner dans la roche', async () => {
    const coord = { x: 0, y: 109, z: 0, dimension: 'nether' } as const;
    // Its camera shows the surface: it does not count
    const scene = await sceneOf({ coord });
    expect(scene).toMatchObject({
      mapId: 'complet',
      path: null,
      followsGround: false,
      hasNight: false,
    });
    expect(scene?.start.distance).toBeLessThan(10);
  });

  it('montre un lieu du toit de l’extérieur quand la roche n’y est pas', async () => {
    const nether = MAPS[1];
    const roof = { ...nether.roof!, built: 'bati', isBuiltReady: true };
    const coord = { x: 0, y: 109, z: 0, dimension: 'nether' } as const;
    const scene = await findScene(
      { ...VIEW, coord },
      [{ ...nether, roof }],
      OPTIONS,
    );
    expect(scene?.mapId).toBe('bati');
    expect(scene?.path).not.toBeNull();
    expect(scene?.start.distance).toBeGreaterThan(50);
  });

  it('garde le toit que l’archive a choisi pour le lieu', async () => {
    const coord = { x: 0, y: 109, z: 0, dimension: 'nether' } as const;
    const camera: Camera = { ...CAMERA, dimension: 'nether', toit: 'masque' };
    expect((await sceneOf({ coord, camera }))?.mapId).toBe('litopia_s4_nether');
    const scene = await sceneOf({ coord, camera }, { roof: 'plein' });
    expect(scene?.mapId).toBe('complet');
    expect(scene?.start.distance).toBe(50);
  });

  it('se place selon le toit que le visiteur demande', async () => {
    const nether = MAPS[1];
    const roof = { ...nether.roof!, built: 'bati', isBuiltReady: true };
    const coord = { x: 0, y: 109, z: 0, dimension: 'nether' } as const;
    const wanting = (roofWanted: NetherRoof) =>
      findScene({ ...VIEW, coord }, [{ ...nether, roof }], {
        ...OPTIONS,
        roof: roofWanted,
      });
    const inside = await wanting('plein');
    expect(inside?.mapId).toBe('complet');
    expect(inside?.start.distance).toBeLessThan(10);

    const outside = await wanting('masque');
    expect(outside?.mapId).toBe('litopia_s4_nether');
    expect(outside?.start.distance).toBeGreaterThan(50);
  });
});

describe('le cadrage d’un lieu que personne n’a réglé', () => {
  const at = (y: number | null) =>
    ({ x: 0, y, z: 0, dimension: 'overworld' }) as const;

  it('se tient plus loin d’une ville que d’une boutique', async () => {
    const ground = async () => 64;
    expect((await defaultPose(at(64), 'ville', ground)).distance).toBe(170);
    expect((await defaultPose(at(64), 'shop', ground)).distance).toBe(55);
  });

  it('prend la hauteur du sol quand elle est inconnue, ou trop haute', async () => {
    const ground = async () => 64;
    expect((await defaultPose(at(null), 'base', ground)).y).toBe(66);
    expect((await defaultPose(at(200), 'base', ground)).y).toBe(66);
    expect((await defaultPose(at(null), 'base', async () => null)).y).toBe(70);
  });

  it('garde un étage d’une tour, mais sort d’une grotte profonde', async () => {
    const tower = async (x: number) => (x === 0 ? 120 : 64);
    expect((await defaultPose(at(100), 'base', tower)).y).toBe(101);

    const cave = await defaultPose(at(-50), 'base', async () => 64);
    expect(cave.y).toBe(66);
    expect(eyeOf(cave).y).toBeGreaterThan(64);
  });
});

describe('la hauteur du sol', () => {
  const width = 501;
  const pixels = (alpha: number, green: number, blue: number) => {
    const data = new Uint8ClampedArray(width * 1002 * 4);
    data[(3 * width + 2) * 4 + 3] = alpha;
    data.set([0, green, blue, 255], ((501 + 3) * width + 2) * 4);
    return { data, width };
  };

  it('se lit dans la moitié basse de la tuile', () => {
    expect(heightIn(pixels(255, 0, 72), 2, 3)).toBe(72);
    expect(heightIn(pixels(255, 1, 4), 2, 3)).toBe(260);
    // Under zero
    expect(heightIn(pixels(255, 255, 215), 2, 3)).toBe(-40);
  });

  it('est inconnue là où rien n’est dessiné', () => {
    expect(heightIn(pixels(0, 0, 72), 2, 3)).toBeNull();
  });
});
