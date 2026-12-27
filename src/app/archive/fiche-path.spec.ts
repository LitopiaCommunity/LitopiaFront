import { fichePath, isSlug } from './fiche-path';

describe('fichePath', () => {
  it('range chaque type de fiche sous son adresse', () => {
    expect(fichePath('season', 's4')).toBe('/saisons/s4');
    expect(fichePath('event', 'x-log-s8-record')).toBe(
      '/evenements/x-log-s8-record',
    );
    expect(fichePath('place', 's2-chez-torium')).toBe('/lieux/s2-chez-torium');
    expect(fichePath('group', 'licorp')).toBe('/groupes/licorp');
    expect(fichePath('player', 'dreidro')).toBe('/membre/dreidro');
  });

  it('protège les caractères spéciaux d’un pseudo', () => {
    expect(fichePath('player', 'a/b c')).toBe('/membre/a%2Fb%20c');
  });

  it('donne l’adresse des lieux d’un monde', () => {
    expect(fichePath('world', 'crea-2019-2021')).toBe(
      '/lieux/monde/crea-2019-2021',
    );
  });
});

describe('isSlug', () => {
  it('refuse un morceau d’adresse qui mènerait à un autre fichier', () => {
    expect(isSlug('s2-chez-torium')).toBe(true);
    expect(isSlug('../../index')).toBe(false);
    expect(isSlug('..\\index')).toBe(false);
    expect(isSlug('')).toBe(false);
  });
});
