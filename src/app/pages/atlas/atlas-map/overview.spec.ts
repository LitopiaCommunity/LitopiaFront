import {
  above,
  beside,
  poseAround,
  poseOnPath,
  poseOver,
  withoutExpeditions,
} from './overview';

const ROOM = { width: 1280, height: 640, left: 0, right: 0, bottom: 0 };
const at = (x: number, z: number, y: number | null = 64) => ({ x, y, z });

describe('la vue d’ensemble d’un monde', () => {
  it('écarte les expéditions au bout du monde', () => {
    const town = [at(0, 0), at(300, 100), at(-200, 400), at(80, -90)];
    expect(withoutExpeditions([...town, at(-8972, 1_000_003)])).toEqual(town);
    expect(withoutExpeditions([])).toEqual([]);
  });

  it('recule assez pour tout montrer, sans se coller à un lieu seul', () => {
    const small = poseOver([at(100, 200)], ROOM)!;
    expect(small).toMatchObject({ x: 100, y: 64, z: 200, distance: 220 });

    const large = poseOver([at(-2000, 0), at(2000, 1000)], ROOM)!;
    expect(large.distance).toBeGreaterThan(1200);
    expect(large.x).toBe(0);
    // Half of the width is hidden: twice as far
    const narrow = poseOver([at(-2000, 0), at(2000, 1000)], {
      ...ROOM,
      left: 320,
      right: 320,
    })!;
    expect(narrow.distance).toBeCloseTo(large.distance * 2);
  });

  it('se passe de la hauteur, et n’existe pas sans lieu', () => {
    expect(poseOver([at(0, 0, null)], ROOM)?.y).toBe(70);
    expect(poseOver([], ROOM)).toBeNull();
  });

  it('s’approche du milieu d’un chemin, sur son plus long morceau', () => {
    const corner = [at(0, 0, 111), at(1000, 0, 111), at(1000, 200, 111)];
    expect(poseOnPath([[at(0, 5)], corner], ROOM)).toMatchObject({
      x: 600,
      y: 111,
      z: 0,
      distance: 45,
    });
    expect(poseOnPath([[at(7, 9)]], ROOM)).toMatchObject({ x: 7, z: 9 });
    expect(poseOnPath([[]], ROOM)).toBeNull();
  });

  it('s’approche d’un groupe de lieux sans tourner la caméra', () => {
    const live = { rotation: Math.PI / 2, angle: 1.4 };
    const wide = [at(0, 0), at(400, 0)];
    const pose = poseAround(wide, live, ROOM);
    expect(pose.x).toBeCloseTo(200);
    expect(pose.z).toBeCloseTo(0);
    expect(pose).toMatchObject({ y: 64, rotation: Math.PI / 2, angle: 0.6 });
    // From the west, what goes from west to east takes the height of the screen
    const fromSouth = poseAround(wide, { ...live, rotation: 0 }, ROOM);
    expect(pose.distance).toBeCloseTo(fromSouth.distance * 2);
    // On top of each other
    expect(poseAround([at(5, 5), at(5, 5)], live, ROOM).distance).toBe(60);
  });

  it('se décale à l’opposé du panneau, quel que soit le sens de la caméra', () => {
    const pose = { ...poseOver([at(0, 0)], ROOM)!, distance: 100 };
    const fromSouth = beside(pose, { ...ROOM, left: 300 });
    // The place goes to the right of the screen: the camera, to the west
    expect(fromSouth.x).toBeLessThan(0);
    expect(fromSouth.z).toBeCloseTo(0);

    const fromEast = beside(
      { ...pose, rotation: -Math.PI / 2 },
      { ...ROOM, left: 300 },
    );
    expect(fromEast.x).toBeCloseTo(0);
    expect(fromEast.z).toBeGreaterThan(0);
    expect(beside(pose, { ...ROOM, left: 300, right: 300 }).x).toBe(0);
  });

  it('remonte ce qu’une feuille cacherait, sauf dans une pièce', () => {
    const room = { ...ROOM, bottom: 240 };
    const pose = { ...poseOver([at(0, 0)], ROOM)!, distance: 100 };
    // The camera, in the south, looks at a point that is nearer
    expect(above(pose, room).z).toBeGreaterThan(20);
    expect(above({ ...pose, rotation: Math.PI }, room).z).toBeLessThan(-20);
    expect(above({ ...pose, distance: 8 }, room).z).toBe(0);
  });
});
