import { FicheRef } from '../apis/archive-api';
import { branchAround, insideOf, placeSet, placeTrees } from './place-tree';
import { refTable } from './refs';

const TREE = {
  spawn: ['maison', 'boutiques'],
  boutiques: ['forge', 'taverne'],
  village: ['puits'],
};

const ref = (id: string, thumb: string | null = null) =>
  ({ type: 'place', id, slug: id, name: id, thumb }) as FicheRef;

describe('l’arborescence des lieux', () => {
  it('range les lieux de chaque monde sous celui qui les contient', () => {
    const trees = placeTrees([
      { id: 'spawn', season: 's4', parent: null },
      { id: 'maison', season: 's4', parent: 'spawn' },
      { id: 'phare', season: 's4', parent: 'spawn' },
      { id: 'cabane', season: 's8', parent: 'village' },
      { id: 'seul', season: 's1', parent: null },
    ]);

    expect(trees.get('s4')).toEqual({ spawn: ['maison', 'phare'] });
    expect(trees.get('s8')).toEqual({ village: ['cabane'] });
    expect(trees.has('s1')).toBe(false);
  });

  it('descend jusqu’au bout, sans tourner en rond', () => {
    expect(insideOf('spawn', TREE)).toEqual([
      'maison',
      'boutiques',
      'forge',
      'taverne',
    ]);
    expect(insideOf('a', { a: ['b'], b: ['a', 'c'] })).toEqual(['b', 'c']);
    expect(insideOf('inconnu', TREE)).toEqual([]);
  });

  it('ne garde pour une fiche que ce qui l’entoure', () => {
    expect(branchAround({ id: 'spawn', parent: null }, TREE)).toEqual({
      spawn: TREE.spawn,
      boutiques: TREE.boutiques,
    });
    expect(branchAround({ id: 'forge', parent: 'boutiques' }, TREE)).toEqual({
      boutiques: TREE.boutiques,
    });
  });

  it('compte autant de lieux dans un quartier sur la fiche que dans le monde', () => {
    const deep = { ...TREE, forge: ['enclume'], enclume: ['trappe'] };
    const around = branchAround({ id: 'spawn', parent: null }, deep);

    expect(insideOf('boutiques', around)).toEqual(insideOf('boutiques', deep));
    expect(insideOf('boutiques', around)).toHaveLength(4);
  });

  it('montre d’abord les quartiers, puis ce qui a une image', () => {
    const refs = refTable([
      ref('maison'),
      ref('forge', 'forge.webp'),
      ref('boutiques'),
    ]);
    const { members, count } = placeSet(ref('spawn'), TREE, refs);

    expect(members.map(({ id }) => id)).toEqual([
      'boutiques',
      'forge',
      'maison',
    ]);
    // The tavern has no fiche in the view, but it is there
    expect(count).toBe(4);
  });
});
