import { mapSize } from './map-size';

describe('mapSize', () => {
  it('écrit le poids en français', () => {
    expect(mapSize('196.1 GB')).toBe('196,1\u00a0Go');
    expect(mapSize('526 MB')).toBe('526\u00a0Mo');
    expect(mapSize('~ 8.1 GB')).toBe('environ 8,1\u00a0Go');
  });

  it('ne dit rien d’un poids inconnu', () => {
    expect(mapSize('~? GB')).toBeNull();
    expect(mapSize(null)).toBeNull();
  });
});
