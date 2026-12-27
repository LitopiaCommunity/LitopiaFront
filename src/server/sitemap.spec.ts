import { HIDDEN_PATHS } from '../app/layout/navigation';
import { SITE_URL } from '../app/utils/seo.service';
import { testDirectory } from '../testing/archive/directory';
import { LISTS } from '../testing/archive/views';
import { ArchiveDirectory } from './archive-directory';
import { atlasWorlds } from './atlas-worlds-loader';
import { sitemapFile, sitemapIndex } from './sitemap';

describe('sitemap', () => {
  const directory = testDirectory();

  function addressesOf(name: string): string[] {
    const xml = sitemapFile(name, directory, ['s2', 's4']) ?? '';
    return [...xml.matchAll(/<url><loc>(.*?)<\/loc><\/url>/g)].map(
      ([, url]) => url,
    );
  }

  it('liste un fichier par type de page, et chacun existe', () => {
    const names = [
      ...sitemapIndex(['s2', 's4']).matchAll(/\/sitemaps\/(.*?)\.xml/g),
    ].map(([, name]) => name);
    expect(names).toEqual([
      'pages',
      'saisons',
      'evenements',
      'mondes',
      'lieux',
      'groupes',
      'membres',
      'cartes',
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
    expect(addressesOf('membres')).toContain(
      'https://litopia.fr/membre/dreidro',
    );
  });

  it('ne dit rien d’une page que le menu cache encore', () => {
    const pages = addressesOf('pages');
    expect(pages).toContain('https://litopia.fr/lieux');
    for (const path of HIDDEN_PATHS) {
      expect(pages).not.toContain(SITE_URL + path);
    }
  });

  it('ne liste un monde qu’une fois, créatifs compris', () => {
    expect(addressesOf('mondes').sort()).toEqual([
      'https://litopia.fr/lieux/monde/crea-2019-2021',
      'https://litopia.fr/lieux/monde/s2',
      'https://litopia.fr/lieux/monde/s4',
    ]);
  });

  it('ne liste que les mondes qui ont une carte', () => {
    expect(addressesOf('cartes')).toEqual([
      'https://litopia.fr/carte/s2',
      'https://litopia.fr/carte/s4',
    ]);
    const [card] = LISTS.worlds;
    expect(
      atlasWorlds([
        {
          ...card,
          id: 's4',
          map: { season: 'litopia-s4', terrainOnly: false },
        },
        { ...card, id: 's5', map: null },
        { ...card, id: 's7', map: { season: 'litopia-s7', terrainOnly: true } },
        // Before the archive 0.10
        { ...card, id: 's8' },
      ]),
    ).toEqual(['s4']);
    expect(sitemapIndex([])).not.toContain('cartes');
    expect(sitemapFile('cartes', directory, [])).toBeNull();
  });

  it('refuse un nom inconnu', () => {
    expect(sitemapFile('inconnu', new ArchiveDirectory([]), [])).toBeNull();
  });
});
