import { boxSizes } from './box-size';

describe('la taille des ensembles', () => {
  it('suit le nombre de lieux : la saison 4', () => {
    expect(boxSizes([79, 17, 15, 8, 7])).toEqual([
      'whole',
      'half',
      'half',
      'third',
      'third',
    ]);
  });

  it('ne laisse pas de trou à côté d’un ensemble moyen : la saison 2', () => {
    expect(boxSizes([23, 15, 9, 3])).toEqual([
      'whole',
      'two-thirds',
      'beside',
      'third',
    ]);
    expect(boxSizes([10])).toEqual(['whole']);
  });

  it('garde de petites cases pour de petits ensembles', () => {
    expect(boxSizes([7, 1])).toEqual(['third', 'third']);
    expect(boxSizes([])).toEqual([]);
  });
});
