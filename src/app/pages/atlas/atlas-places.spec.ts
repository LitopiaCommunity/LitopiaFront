import { ATLASES } from '../../../testing/archive/views';
import { AtlasPlace } from '../../apis/archive-api';
import { landmarksOf, placeRows, searchPlaces } from './atlas-places';

const { places } = ATLASES.rich;
const overworld = places.filter(
  ({ coord }) => coord?.dimension === 'overworld',
);
const linesOf = (rows: { place: AtlasPlace; depth: number }[]) =>
  rows.map(({ place, depth }) => `${depth} ${place.id}`);

describe('les lieux de l’Atlas', () => {
  it('rangent chaque lieu sous celui qui le contient, les villes d’abord', () => {
    const { main, others } = placeRows(overworld);
    expect(linesOf(main).slice(0, 7)).toEqual([
      '0 s4-spawn',
      '1 s4-mairie-du-spawn',
      '2 s4-centre-economique-de-la-tour-administrative',
      '1 s4-zone-commerciale',
      '2 s4-hell-s-place',
      '2 s4-forge-des-commeres',
      '0 s4-xilidia',
    ]);
    expect(linesOf(others)).toContain('0 s4-raptor-topia');
    expect(main.length + others.length).toBe(overworld.length);
  });

  it('ne perdent pas un lieu dont le parent est masqué', () => {
    const { others } = placeRows(
      overworld.filter(({ type }) => type !== 'ville'),
    );
    expect(linesOf(others)).toContain('0 s4-ambassades-de-xilidia');
  });

  it('se cherchent sans accent ni ordre', () => {
    expect(
      searchPlaces(places, 'MONTAGNE royaume').map(({ id }) => id),
    ).toEqual(['s4-royaume-de-la-montagne']);
    expect(searchPlaces(places, 'rien de tel')).toEqual([]);
  });

  it('mettent en avant ceux qui comptent, avec une image', () => {
    const landmarks = landmarksOf(places, 3);
    expect(landmarks.map(({ id }) => id)).toContain('s4-spawn');
    expect(landmarks.every(({ thumb }) => thumb)).toBe(true);
    expect(landmarksOf([], 3)).toEqual([]);
  });
});
