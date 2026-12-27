import { testDirectory } from '../testing/archive/directory';
import { isFichePath, redirectStatus, resolveRedirect } from './redirects';

describe('resolveRedirect', () => {
  const directory = testDirectory();
  const C011 = '/evenements/c011-a-qui-appartient-cette-ile';

  function expectRedirects(redirects: Record<string, string | null>) {
    for (const [path, target] of Object.entries(redirects)) {
      expect(resolveRedirect(path, directory), path).toBe(target);
    }
  }

  it('complète ou corrige l’adresse d’un événement', () => {
    expectRedirects({
      '/evenements/c011': C011,
      '/evenements/c011-ancien-titre': C011,
      '/evenements/x-s2-01-ancien-titre':
        '/evenements/x-s2-01-le-farceur-a-l-obsidienne',
    });
  });

  it('ouvre l’Atlas sur une saison, sans que ce soit pour toujours', () => {
    expectRedirects({
      '/carte': '/carte/s4',
      '/carte/s4': null,
      '/lieux/cercles': null,
    });
    expect(redirectStatus('/carte')).toBe(302);
    expect(redirectStatus('/chroniques')).toBe(301);
  });

  it('mène d’un événement absorbé à celui qui l’a remplacé', () => {
    expectRedirects({
      '/evenements/c055': C011,
      '/evenements/c055-ancien-titre': C011,
    });
  });

  it('ne prend pas le début d’un identifiant pour un identifiant', () => {
    expectRedirects({
      '/evenements/c0111': null,
      '/evenements/c0': null,
      '/evenements/x-s2': null,
    });
  });

  it('mène d’une fiche fusionnée à sa remplaçante', () => {
    expectRedirects({
      '/lieux/s2-maison-de-hobbit-de-mumix': '/lieux/s2-chez-mumix',
      '/membre/miche-2-pain': '/membre/miette-2-pain',
    });
  });

  it('trouve un joueur par son nom ou un autre pseudo, quelle que soit la casse', () => {
    expectRedirects({
      '/membre/Dreidro': '/membre/dreidro',
      '/membre/bushimizo': '/membre/wehttam1024',
      '/membre/KEFTAPVP': '/membre/keftapvp',
      '/membre/Titis': '/membre/keftapvp',
      '/membre/_Alexiis_': '/membre/alexiis',
      '/membre/Tim%20el%20Ricard%20hombre': '/membre/tim-el-ricard-hombre',
    });
  });

  it('remplace l’ancienne adresse d’un profil', () => {
    expectRedirects({
      '/membres/profile/Dreidro': '/membre/dreidro',
      '/membres/profile/dreidro': '/membre/dreidro',
      '/membres/profile/ModKap': '/membre/modka',
    });
  });

  it('garde le pseudo exact d’un membre sans fiche', () => {
    expectRedirects({
      '/membres/profile/PEWI7': '/membre/PEWI7',
      '/membre/PEWI7': null,
    });
  });

  it('ouvre la page principale d’une section', () => {
    expectRedirects({
      '/chroniques': '/chroniques/recit',
      '/saisons': '/chroniques/recit',
      '/evenements': '/chroniques/recit',
      '/membre': '/membres',
      '/communaute': '/membres',
      '/nous-rejoindre': '/archives',
      '/nous-rejoindre/3': '/archives',
    });
  });

  it('laisse les adresses finales et les adresses inconnues', () => {
    expectRedirects({
      '/': null,
      '/membres': null,
      '/lieux': null,
      '/jouer': null,
      '/saisons/s4': null,
      [C011]: null,
      '/lieux/s2-chez-torium': null,
      '/lieux/s2-chez-torium-ancien-nom': null,
      '/lieux/monde/s4': null,
      '/groupes/inconnu': null,
      '/membre/%E0': null,
      '/lieux/..%2F..%2Findex': null,
      '/membres/profile/a%2Fb': null,
      '/constructor/s4': null,
    });
  });

  it('ne mène jamais à une adresse elle-même redirigée', () => {
    const paths = [
      '/chroniques',
      '/membre',
      '/nous-rejoindre',
      '/membres/profile/PEWI7',
    ];
    for (const { id, type } of directory.entries) {
      if (type === 'event') {
        paths.push(`/evenements/${id}`);
      }
    }
    for (const path of paths) {
      const target = resolveRedirect(path, directory);
      expect(target && resolveRedirect(target, directory), path).toBeNull();
    }
  });

  it('sans l’index, ne déplace que les pages du site', () => {
    expect(resolveRedirect('/chroniques', undefined)).toBe('/chroniques/recit');
    expect(resolveRedirect('/evenements/c011', undefined)).toBeNull();
    expect(resolveRedirect('/membres/profile/Dreidro', undefined)).toBeNull();
  });
});

describe('isFichePath', () => {
  it('reconnaît l’adresse d’une fiche, ancienne ou nouvelle', () => {
    expect(isFichePath('/lieux/s2-chez-torium')).toBe(true);
    expect(isFichePath('/lieux/monde/s4')).toBe(true);
    expect(isFichePath('/membres/profile/Dreidro')).toBe(true);
    expect(isFichePath('/lieux')).toBe(false);
    expect(isFichePath('/')).toBe(false);
    expect(isFichePath('/assets/images/logo.png')).toBe(false);
  });
});
