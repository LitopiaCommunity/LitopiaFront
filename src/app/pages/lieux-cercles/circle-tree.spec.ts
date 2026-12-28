import { ATLASES, LISTS } from '../../../testing/archive/views';
import { CirclesPage, WorldCard } from '../../apis/archive-api';
import {
  Circle,
  CircledPlace,
  circleTree,
  creativeWorld,
  findCircle,
  isLost,
  openedBy,
  pagePath,
  pathTo,
  seasonsOf,
} from './circle-tree';

const world = LISTS.circles.worlds.find(({ id }) => id === 's4') as WorldCard;

function place(
  id: string,
  parent: string | null = null,
  more: Partial<CircledPlace> = {},
): CircledPlace {
  return {
    ...{ id, name: id, type: 'base', parent, eventCount: 0 },
    ...{ thumb: null, picture: null },
    hasCoord: true,
    ...more,
  };
}

const PLACES = [
  place('spawn', null, { type: 'spawn', eventCount: 5 }),
  place('boutiques', 'spawn'),
  place('forge', 'boutiques', { type: 'shop' }),
  place('cabane', null, { hasCoord: false }),
];

const namesIn = ({ children }: Circle) => children.map(({ id }) => id).sort();

describe('les cercles des lieux', () => {
  it('emboîte chaque lieu dans celui qui le contient', () => {
    const { root, byId } = circleTree([{ world, places: PLACES }]);

    expect(namesIn(root)).toEqual(['s4']);
    expect(namesIn(byId.get('s4')!)).toEqual(['cabane', 'spawn']);
    expect(namesIn(byId.get('spawn')!)).toEqual(['boutiques']);
    expect(byId.get('s4')!.placeCount).toBe(4);
    expect(byId.get('spawn')!.placeCount).toBe(2);
    expect(pathTo(byId.get('forge')!).map(({ id }) => id)).toEqual([
      's4',
      'spawn',
      'boutiques',
      'forge',
    ]);
  });

  it('garde tous les vrais lieux, chacun dans son cercle', () => {
    const { circles } = circleTree(seasonsOf(LISTS.circles));

    expect(circles.filter(({ place }) => place).length).toBe(
      LISTS.circles.places.length,
    );
    for (const { x, y, r, parent } of circles) {
      const far = Math.hypot(x - parent!.x, y - parent!.y) + r;
      expect(far).toBeLessThanOrEqual(parent!.r + 0.01);
    }
  });

  it('agrandit un lieu de ses propres événements, même s’il en contient d’autres', () => {
    const sizeWith = (eventCount: number) => {
      const { byId } = circleTree([
        {
          world,
          places: [
            place('spawn', null, { eventCount }),
            place('maison', 'spawn'),
            place('voisin', null, { eventCount: 10 }),
          ],
        },
      ]);
      return byId.get('spawn')!.r / byId.get('voisin')!.r;
    };

    expect(sizeWith(20)).toBeGreaterThan(sizeWith(0) * 1.5);
  });

  it('n’a pas de saison sans lieu, et garde un lieu dont le parent est inconnu', () => {
    const view: CirclesPage = {
      worlds: LISTS.circles.worlds,
      places: [{ ...place('seul', 'disparu'), world: 's4' }],
    };
    const { root, byId } = circleTree(seasonsOf(view));

    expect(namesIn(root)).toEqual(['s4']);
    expect(byId.get('seul')!.parent!.id).toBe('s4');
  });

  it('range par type, sur un téléphone, les lieux isolés d’un niveau trop plein', () => {
    const many = Array.from({ length: 40 }, (_, index) =>
      place(`ferme-${index}`, null, { type: 'ferme' }),
    );
    const worlds = [{ world, places: [...PLACES, ...many] }];
    const phone = circleTree(worlds, { withShelves: true });

    expect(namesIn(phone.byId.get('s4')!)).toEqual([
      'cabane',
      's4:ferme',
      'spawn',
    ]);
    expect(phone.byId.get('s4:ferme')).toMatchObject({
      kind: 'shelf',
      name: 'Fermes',
      placeCount: 40,
    });
    // The same address, opened on a computer
    expect(findCircle(circleTree(worlds), 's4:ferme')!.id).toBe('s4');
  });

  it('lit les serveurs créatifs dans leur Atlas', () => {
    const { places } = creativeWorld(ATLASES.rich);

    expect(places.length).toBe(ATLASES.rich.places.length);
    expect(places.some(({ hasCoord }) => !hasCoord)).toBe(true);
  });

  it('sait où mène chaque cercle', () => {
    const tree = circleTree([{ world, places: PLACES }]);
    const spawn = findCircle(tree, 'spawn')!;
    const cabin = findCircle(tree, 'cabane')!;

    expect(pagePath(spawn)).toBe('/lieux/spawn');
    expect(pagePath(tree.byId.get('s4')!)).toBe('/lieux/monde/s4');
    expect(openedBy(spawn)).toBe(spawn);
    expect(openedBy(cabin).id).toBe('s4');
    expect(isLost(cabin)).toBe(true);
    expect(isLost(spawn)).toBe(false);
    expect(findCircle(tree, 'inconnu')).toBeNull();
    expect(findCircle(tree, null)).toBeNull();
  });
});
