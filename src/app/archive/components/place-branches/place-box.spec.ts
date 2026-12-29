import { WORLDS } from '../../../../testing/archive/views';
import { FicheRef } from '../../../apis/archive-api';
import { PlaceBranch } from '../../place-branch';
import { boxContent } from './place-box';

const [model] = WORLDS.rich.refs;
const place = (id: string, thumb: string | null = null): FicheRef => ({
  ...model,
  ...{ id, name: id, thumb },
});
const branch = (
  held: FicheRef,
  alone: FicheRef[],
  sets: PlaceBranch[] = [],
): PlaceBranch => ({ place: held, count: alone.length, sets, alone });

const boxOf = (set: PlaceBranch) =>
  boxContent({ sets: [set], alone: [] }).boxes[0];
const idsOf = (places: FicheRef[]) => places.map(({ id }) => id);

describe('la case d’un lieu qui en contient d’autres', () => {
  it('montre son image, puis celles de ses lieux, chacune une fois', () => {
    const { cover, glimpses } = boxOf(
      branch(place('ville', 'a.webp'), [
        place('mairie', 'b.webp'),
        place('puits'),
        place('place', 'a.webp'),
        place('port', 'b.webp'),
        place('phare', 'c.webp'),
      ]),
    );

    expect(cover!.id).toBe('ville');
    expect(idsOf(glimpses)).toEqual(['mairie', 'phare']);
  });

  it('emprunte l’image du lieu le plus proche quand elle n’en a pas', () => {
    const district = branch(place('quartier'), [place('maison', 'a.webp')]);
    const near = branch(
      place('ville'),
      [place('puits'), place('port', 'b.webp')],
      [district],
    );
    expect(boxOf(near).cover!.id).toBe('port');
    expect(idsOf(boxOf(near).glimpses)).toEqual(['maison']);

    // Two levels down, when there is nothing nearer
    const far = branch(place('ville'), [place('puits')], [district]);
    expect(boxOf(far).cover!.id).toBe('maison');
  });

  it('garde son icône quand aucun de ses lieux n’a d’image', () => {
    const { cover, glimpses } = boxOf(branch(place('ville'), [place('puits')]));

    expect(cover).toBeNull();
    expect(glimpses).toEqual([]);
  });
});
