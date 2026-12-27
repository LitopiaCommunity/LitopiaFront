import { testDirectory } from '../testing/archive/directory';
import { ArchiveDirectory } from './archive-directory';
import { sitemapFile, sitemapIndex } from './sitemap';

describe('sitemap', () => {
  const directory = testDirectory();

  function addressesOf(name: string): string[] {
    const xml = sitemapFile(name, directory) ?? '';
    return [...xml.matchAll(/<url><loc>(.*?)<\/loc><\/url>/g)].map(([, url]) => url);
  }

  it('liste un fichier par type de page, et chacun existe', () => {
    const names = [...sitemapIndex().matchAll(/\/sitemaps\/(.*?)\.xml/g)].map(
      ([, name]) => name,
    );
    expect(names).toEqual([
      'pages',
      'saisons',
      'evenements',
      'mondes',
      'lieux',
      'groupes',
      'membres',
    ]);
    for (const name of names) {
      expect(addressesOf(name).length, name).toBeGreaterThan(0);
    }
  });

  it('donne l’adresse finale de chaque fiche', () => {
    expect(addressesOf('saisons')).toHaveLength(14);
    expect(addressesOf('evenements')).toContain(
      'https://litopia.fr/evenements/c011-a-qui-appartient-cette-ile',
    );
    expect(addressesOf('membres')).toContain('https://litopia.fr/membre/dreidro');
  });

  it('ne liste un monde qu’une fois, créatifs compris', () => {
    expect(addressesOf('mondes').sort()).toEqual([
      'https://litopia.fr/lieux/monde/crea-2019-2021',
      'https://litopia.fr/lieux/monde/s2',
      'https://litopia.fr/lieux/monde/s4',
    ]);
  });

  it('refuse un nom inconnu', () => {
    expect(sitemapFile('inconnu', new ArchiveDirectory([]))).toBeNull();
  });
});
