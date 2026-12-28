import { RankedBox, roomFor } from './labels';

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
