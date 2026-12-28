import { PLACES } from '../../../../testing/archive/views';
import { PlacePage } from '../../../apis/archive-api';
import { refTable } from '../../../archive/refs';
import { sightsOf } from './place-sights';

const { poor } = PLACES;
const notesOf = (view: PlacePage) =>
  sightsOf(view, refTable(view.refs)).map(({ note }) => note);

describe('les mondes où un lieu se voit', () => {
  it('commence par le lieu lui-même, puis nomme chaque version et son monde', () => {
    const sights = sightsOf(poor, refTable(poor.refs));

    expect(
      sights.map(({ world, isCreative, note }) => [world, isCreative, note]),
    ).toEqual([
      ['Créatif 2019-2021', true, 'Carte du serveur créatif 2019-2021'],
      ['Saison 4', false, 'Sa version de la saison 4'],
    ]);
  });

  it('dit pourquoi il montre un autre monde que le sien', () => {
    const elsewhere = { ...poor, placeViews: poor.placeViews.slice(1) };
    const unplaced = { ...poor.place, coord: null };

    expect(notesOf(elsewhere)).toEqual([
      'Le serveur créatif 2019-2021 n’a plus de carte où le voir : voici sa version de la saison 4.',
    ]);
    expect(notesOf({ ...elsewhere, place: unplaced })).toEqual([
      'Sa place dans le serveur créatif 2019-2021 n’est pas connue : voici sa version de la saison 4.',
    ]);
  });

  it('laisse de côté une version que l’archive ne nomme pas', () => {
    const refs = poor.refs.filter(({ id }) => id !== poor.placeViews[1].place);

    expect(notesOf({ ...poor, refs })).toHaveLength(1);
  });
});
