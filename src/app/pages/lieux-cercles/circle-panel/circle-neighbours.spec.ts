import { LISTS } from '../../../../testing/archive/views';
import { Circle, circleTree, seasonsOf } from '../circle-tree';
import { neighboursOf, spawnOf } from './circle-neighbours';

const { byId, circles } = circleTree(seasonsOf(LISTS.circles));
const leaf = circles.find(
  ({ children, parent }) =>
    children.length === 0 && (parent?.children.length ?? 0) > 2,
)!;

describe('ce qui entoure un cercle', () => {
  it('est ce qu’il contient, les plus grands ensembles d’abord', () => {
    const { title, circles: inside } = neighboursOf(byId.get('s4')!)!;
    const counts = inside.map(({ placeCount }) => placeCount);

    expect(title).toBe('Ses lieux');
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it('est ce qui est à côté, quand il ne contient rien', () => {
    const { title, circles: beside } = neighboursOf(leaf)!;

    expect(title).toBe('Juste à côté');
    expect(beside).not.toContain(leaf);
    expect(beside.length).toBe(leaf.parent!.children.length - 1);
  });

  it('n’est rien pour un lieu seul dans le sien', () => {
    const alone: Circle = { ...leaf };
    alone.parent = { ...leaf.parent!, children: [alone] };

    expect(neighboursOf(alone)).toBeNull();
  });

  it('montre une saison à son spawn, s’il est encore sur une carte', () => {
    const s4 = byId.get('s4')!;
    const spawn = (hasCoord: boolean): Circle => ({
      ...leaf,
      type: 'spawn',
      place: { ...leaf.place!, type: 'spawn', hasCoord },
    });

    expect(spawnOf({ ...s4, children: [leaf, spawn(true)] })?.type).toBe(
      'spawn',
    );
    expect(spawnOf({ ...s4, children: [spawn(false)] })).toBeNull();
    expect(spawnOf(leaf)).toBeNull();
  });
});
