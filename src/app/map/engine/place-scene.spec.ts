import { Camera, PlaceView } from '../../apis/archive-api';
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

  describe('dans le toit du Nether', () => {
    const coord = { x: 0, y: 109, z: 0, dimension: 'nether' } as const;
    const nether = { coord, camera: null };

    it('montre ses constructions, de l’extérieur', async () => {
      const scene = await sceneOf(nether);
      expect(scene).toMatchObject({
        mapId: 'litopia_s4_nether',
        roof: 'bati',
        hiresSources: [{}, { mapId: 'complet', minY: 90, maxY: 127 }],
        followsGround: false,
      });
      expect(scene?.path).not.toBeNull();
      expect(scene?.start.distance).toBeGreaterThan(50);
    });

    it('ne suit pas une caméra réglée dans une autre dimension', async () => {
      const camera: Camera = { ...CAMERA, toit: 'masque' };
      expect((await sceneOf({ coord, camera }))?.roof).toBe('bati');
    });

    it('garde le toit que l’archive a choisi, puis celui du visiteur', async () => {
      const camera: Camera = { ...CAMERA, dimension: 'nether', toit: 'masque' };
      expect(await sceneOf({ coord, camera })).toMatchObject({
        roof: 'masque',
        hiresSources: [],
      });
      const scene = await sceneOf({ coord, camera }, { roof: 'plein' });
      expect(scene).toMatchObject({
        mapId: 'litopia_s4_nether',
        roof: 'plein',
        hiresSources: [{ mapId: 'complet' }],
        start: { distance: 50 },
      });
    });

    it('entre dans la roche quand le visiteur la demande, sans tourner dedans', async () => {
      const inside = await sceneOf(nether, { roof: 'plein' });
      expect(inside?.path).toBeNull();
      expect(inside?.start.distance).toBeLessThan(10);

      const outside = await sceneOf(nether, { roof: 'masque' });
      expect(outside?.hiresSources).toEqual([]);
      expect(outside?.start.distance).toBeGreaterThan(50);
    });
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
