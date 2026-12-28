import { WORLDS } from '../../testing/archive/views';
import { FicheRef } from '../apis/archive-api';
import { placeBranch, PlaceBranch, sortedBranches } from './place-branch';
import { refTable } from './refs';

const [model] = WORLDS.rich.refs;
const place = (id: string): FicheRef => ({ ...model, id, name: id });

const PLACES = ['spawn', 'zone', 'boutique', 'jeux', 'kart', 'écran', 'arbre'];
const REFS = refTable(PLACES.map(place));
const TREE = {
  spawn: ['zone', 'arbre', 'jeux'],
  zone: ['boutique'],
  jeux: ['kart'],
  kart: ['écran'],
};

/** « spawn(jeux(kart(écran)) zone(boutique) arbre) » */
const drawn = ({ place: { id }, sets, alone }: PlaceBranch): string =>
  `${id}(${[...sets.map(drawn), ...alone.map(({ id: name }) => name)].join(' ')})`;

describe('la branche d’un lieu', () => {
  it('va jusqu’au dernier niveau, le plus grand ensemble d’abord', () => {
    const branch = placeBranch(place('spawn'), TREE, REFS);

    expect(drawn(branch)).toBe('spawn(jeux(kart(écran)) zone(boutique) arbre)');
    expect(branch.count).toBe(6);
    expect(branch.sets.map(({ count }) => count)).toEqual([2, 1]);
  });

  it('ne tourne pas sans fin quand un lieu se contient', () => {
    const tree = { spawn: ['zone'], zone: ['spawn', 'boutique'] };

    expect(drawn(placeBranch(place('spawn'), tree, REFS))).toBe(
      'spawn(zone(boutique))',
    );
  });

  it('range une liste sans parent', () => {
    const { sets, alone } = sortedBranches(
      ['zone', 'écran', 'arbre'].map(place),
      TREE,
      REFS,
    );

    expect(sets.map(drawn)).toEqual(['zone(boutique)']);
    expect(alone.map(({ id }) => id)).toEqual(['arbre', 'écran']);
  });
});
