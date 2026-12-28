import { searchPages } from './site-pages';

describe('searchPages', () => {
  const names = (query: string) => searchPages(query).map(({ name }) => name);

  it.each([
    ['frise', ['Frise chronologique']],
    ['Réseau', ['Réseau']],
    ['reglem', ['Règlement']],
    ['carte en direct', ['Carte en direct']],
    ['elytra', ['Litopia Elytra']],
    ['jouer', ['Litopia Elytra']],
    ['galerie des chroniques', ['Galerie']],
  ])('« %s »', (query, expected) => {
    expect(names(query)).toEqual(expected);
  });

  it('ne gêne pas la recherche d’une fiche', () => {
    expect(names('me')).toEqual([]);
    expect(names('dreidro')).toEqual([]);
    // Every view of the tab would come
    expect(names('chroniques')).toEqual([]);
  });
});
