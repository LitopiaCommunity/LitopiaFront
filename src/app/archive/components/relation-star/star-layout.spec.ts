import { MAX_NARROW, narrowBox, wideBox } from './star-boxes';
import { overlapCost, starLayout, StarPerson } from './star-layout';

const ORDER = ['amour', 'famille', 'ami', 'coequipier', 'rival', 'ennemi'];

/** The largest real circle, the one of MrSolarius, with the closeness of each player. */
const LARGEST: StarPerson[] = (
  [
    ['ami', 'mumix_', 1],
    ['ami', 'Akraft1', 0.6],
    ['ami', 'Baldus_Maximus', 0.6],
    ['ami', 'RehArk', 0.6],
    ['ami', 'TheRedstoneMaker', 0.4],
    ['ami', 'WhiteRod', 0.4],
    ['ami', 'AzPoulp', 0.2],
    ['ami', 'derneos', 0.2],
    ['ami', 'Jsepacoa', 0.2],
    ['ami', 'Miette_2_Pain', 0.2],
    ['ami', 'Tim el Ricard hombre', 0.2],
    ['coequipier', 'loffguerrier', 1],
    ['coequipier', 'mathemathique', 1],
    ['coequipier', 'Sekori', 0.4],
    ['coequipier', 'F0xerR', 0.2],
    ['coequipier', 'GingerSong', 0.2],
    ['coequipier', 'Luanyu', 0.2],
    ['coequipier', 'tanyuom', 0.2],
    ['rival', 'Kardi_', 0.8],
    ['rival', 'Ixil_', 0.4],
    ['rival', 'DrFloflo', 0.2],
    ['rival', 'Kirova51', 0.2],
  ] as const
).map(([type, name, closeness]) => ({ id: name, type, name, closeness }));

const PLAYER = 'MrSolarius';

function angleOf({ x, y }: { x: number; y: number }): number {
  return Math.atan2(y - 50, x - 50);
}

describe('la disposition du graphe', () => {
  it('ne superpose jamais deux personnes, de 3 à 22, sur un écran large', () => {
    for (let count = 3; count <= LARGEST.length; count++) {
      const people = LARGEST.slice(0, count);
      const box = wideBox(count, PLAYER);
      const nodes = starLayout(people, ORDER, box);
      expect(nodes.length).toBe(count);
      expect(overlapCost(nodes, people, box), `${count} personnes`).toBe(0);
    }
  });

  it('ni si toutes les têtes ont la même taille, la plus petite ou la plus grande', () => {
    const box = wideBox(LARGEST.length, PLAYER);
    for (const closeness of [0, 1]) {
      const people = LARGEST.map((person) => ({ ...person, closeness }));
      const nodes = starLayout(people, ORDER, box);
      expect(overlapCost(nodes, people, box)).toBe(0);
    }
  });

  it('ni sur un écran étroit, de 3 à 8', () => {
    for (let count = 3; count <= MAX_NARROW; count++) {
      const people = LARGEST.slice(-count);
      const box = narrowBox(count, PLAYER);
      const nodes = starLayout(people, ORDER, box);
      expect(overlapCost(nodes, people, box), `${count} personnes`).toBe(0);
    }
  });

  it('donne toujours les mêmes places', () => {
    const box = wideBox(LARGEST.length, PLAYER);
    expect(starLayout(LARGEST, ORDER, box)).toEqual(
      starLayout(LARGEST, ORDER, box),
    );
  });

  it('place chacun à son angle : aucun trait ne traverse une autre tête', () => {
    const nodes = starLayout(LARGEST, ORDER, wideBox(LARGEST.length, PLAYER));
    const angles = nodes.map((node) => angleOf(node).toFixed(3));
    expect(new Set(angles).size).toBe(LARGEST.length);
  });

  it('met les plus proches de chaque type à l’intérieur', () => {
    const nodes = starLayout(LARGEST, ORDER, wideBox(LARGEST.length, PLAYER));
    const ringOf = new Map(nodes.map(({ id, ring }) => [id, ring]));
    for (const type of ['ami', 'coequipier', 'rival']) {
      const rings = LARGEST.filter((person) => person.type === type).map(
        ({ id }) => ringOf.get(id),
      );
      // The first ones, then no other
      expect(rings[0]).toBe('inner');
      expect(rings.lastIndexOf('inner')).toBeLessThan(rings.indexOf('outer'));
    }
  });

  it('n’a qu’un anneau et des têtes plus grandes pour peu de personnes', () => {
    const people = LARGEST.slice(0, 5);
    const nodes = starLayout(people, ORDER, wideBox(5, PLAYER));
    expect(nodes.every(({ ring }) => ring === 'outer')).toBe(true);
    expect(nodes[0].size).toBeGreaterThan(nodes[4].size);
  });

  it('ne donne rien sans personne', () => {
    expect(starLayout([], ORDER, wideBox(0, PLAYER))).toEqual([]);
  });

  it('voit ce qui se superpose et ce qui sort du cadre', () => {
    const people = LARGEST.slice(0, 2);
    const box = wideBox(2, PLAYER);
    const node = { size: 40, ring: 'outer', labelAbove: true } as const;
    const place = (x: number, y: number) =>
      people.map(({ id }) => ({ ...node, id, x, y }));
    expect(overlapCost(place(20, 20), people, box)).toBeGreaterThan(0);
    expect(overlapCost(place(0, 20).slice(1), people, box)).toBeGreaterThan(0);
  });
});
