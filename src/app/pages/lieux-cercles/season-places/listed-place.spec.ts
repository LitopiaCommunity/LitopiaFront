import { LISTS } from '../../../../testing/archive/views';
import { circleTree, seasonsOf } from '../circle-tree';
import { holdsOthers, ListedPlace, listedPlaces } from './listed-place';

const season = seasonsOf(LISTS.circles).find(({ world }) => world.id === 's4')!;
const places = listedPlaces(circleTree([season]).root.children[0]);

const all = (list: readonly ListedPlace[]): ListedPlace[] =>
  list.flatMap((place) => [place, ...all(place.places)]);

describe('les lieux en liste, sous les cercles', () => {
  it('nomme chaque lieu de la saison, une fois', () => {
    const ids = all(places).map(({ id }) => id);

    expect(ids.length).toBe(season.places.length);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('commence par les lieux qui en contiennent d’autres, puis suit l’alphabet', () => {
    const firstAlone = places.findIndex((place) => !holdsOthers(place));
    const alone = places.slice(firstAlone);

    expect(firstAlone).toBeGreaterThan(0);
    expect(alone.some(holdsOthers)).toBe(false);
    expect(alone.map(({ name }) => name)).toEqual(
      alone
        .map(({ name }) => name)
        .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true })),
    );
  });
});
