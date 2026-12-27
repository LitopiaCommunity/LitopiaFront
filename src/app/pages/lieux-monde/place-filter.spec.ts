import { WORLDS } from '../../../testing/archive/views';
import { FicheRef } from '../../apis/archive-api';
import { filterPlaces, mainPlacesFirst, typeChoices } from './place-filter';

const [model] = WORLDS.rich.refs;

const place = (
  name: string,
  kind: string | null,
  thumb: string | null = null,
): FicheRef => ({ ...model, id: name, name, kind, thumb });

const PLACES = [
  place('Alcatraz', 'autre'),
  place('Entrepôt', 'autre'),
  place('Ferme à slime', 'ferme', 'slime.webp'),
  place('Maison de Dreidro', 'base', 'maison.webp'),
  place('Ferme de Dreidro', 'ferme'),
];

const names = (places: readonly FicheRef[]) => places.map(({ name }) => name);

describe('le filtre des lieux', () => {
  it('compte les types, le plus fréquent d’abord et « Autres » à la fin', () => {
    expect(typeChoices(PLACES)).toEqual([
      { type: 'ferme', label: 'Fermes', count: 2 },
      { type: 'base', label: 'Bases', count: 1 },
      { type: 'autre', label: 'Autres', count: 2 },
    ]);
  });

  it('range un lieu sans type parmi les autres, et garde un type inconnu', () => {
    expect(
      typeChoices([place('A', null), place('B', 'nouveau')]).map(
        ({ type }) => type,
      ),
    ).toEqual(['nouveau', 'autre']);
    expect(names(filterPlaces([place('A', null)], 'autre', ''))).toEqual(['A']);
  });

  it('trouve les mots dans le désordre, sans accent ni majuscule', () => {
    expect(names(filterPlaces(PLACES, null, 'dreidro MAISON'))).toEqual([
      'Maison de Dreidro',
    ]);
    expect(names(filterPlaces(PLACES, null, 'entrepot'))).toEqual(['Entrepôt']);
  });

  it('croise le type et le nom', () => {
    expect(names(filterPlaces(PLACES, 'ferme', 'dreidro'))).toEqual([
      'Ferme de Dreidro',
    ]);
    expect(filterPlaces(PLACES, 'base', 'slime')).toEqual([]);
    expect(filterPlaces(PLACES, null, '  ')).toHaveLength(5);
  });

  it('met en premier les lieux illustrés, et parmi eux le spawn et les villes', () => {
    const places = [
      ...PLACES,
      place('Xilidia', 'ville', 'ville.webp'),
      place('Zone du spawn', 'spawn', 'spawn.webp'),
    ];
    expect(names(mainPlacesFirst(places))).toEqual([
      'Zone du spawn',
      'Xilidia',
      'Maison de Dreidro',
      'Ferme à slime',
      'Alcatraz',
      'Entrepôt',
      'Ferme de Dreidro',
    ]);
  });
});
