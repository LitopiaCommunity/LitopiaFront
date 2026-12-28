import { nameLines, RankedBox, roomFor, widthInDots } from './labels';

const box = (id: string, x: number, importance: number): RankedBox => ({
  id,
  x,
  y: 0,
  width: 100,
  height: 20,
  importance,
});

describe('la place des noms sur la carte', () => {
  it('garde le plus important de ceux qui se couvrent', () => {
    const names = [
      box('cabane', 0, 1),
      box('ville', 60, 50),
      box('port', 200, 2),
    ];
    expect(roomFor(names)).toEqual(new Set(['ville', 'port']));
  });

  it('laisse voir les grands repères, sauf le sien', () => {
    const pins = [box('ville', 0, 50)];
    expect(roomFor([box('ville', 0, 50)], pins).size).toBe(1);
    expect(roomFor([box('cabane', 20, 1)], pins).size).toBe(0);
  });
});

describe('un nom sur la carte', () => {
  it('tient sur une ligne, ou sur deux', () => {
    expect(nameLines('Base de Willox')).toEqual(['Base de Willox']);
    expect(nameLines('Base du stronghold d’Abeegillr')).toEqual([
      'Base du stronghold',
      'd’Abeegillr',
    ]);
    expect(nameLines('Spawn de la Saison 4')).toEqual([
      'Spawn de',
      'la Saison 4',
    ]);
  });

  it('se coupe après un mot quand il est plus long', () => {
    const lines = nameLines('Base commune de Solarius, matt et des autres');
    expect(lines).toEqual(['Base commune de', 'Solarius, matt…']);
    expect(nameLines('Maison de Bidou sur la montagne du spawn')).toEqual([
      'Maison de Bidou',
      'sur la montagne…',
    ]);
    expect(nameLines('Anticonstitutionnellement')).toEqual([
      'Anticonstitutionn…',
    ]);
    expect(nameLines('')).toEqual(['']);
  });

  it('prend la place de sa plus longue ligne', () => {
    expect(widthInDots(['Mot', 'Île à moi'])).toBe(46);
    expect(widthInDots([])).toBe(0);
  });
});
