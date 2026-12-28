import { NAV_TABS, placeInSite, seasonInAddress } from './navigation';

describe('la place d’une adresse dans le site', () => {
  it.each([
    ['/chroniques/recit', 'chronicles', 'Récit'],
    ['/chroniques/frise?niveau=tout#s4', 'chronicles', 'Frise chronologique'],
    ['/chroniques/galerie', 'chronicles', 'Galerie'],
    ['/saisons/s4?niveau=tout#lieux', 'chronicles', 'Récit'],
    ['/evenements/c011-a-qui-appartient-cette-ile', 'chronicles', 'Récit'],
    ['/lieux', 'places', 'Lieux'],
    ['/lieux/monde/s4', 'places', 'Lieux'],
    ['/lieux/s4-spawn', 'places', 'Lieux'],
    ['/lieux/cercles?dans=s4-spawn', 'places', 'Cercles'],
    ['/carte/s4?dimension=nether', 'places', 'Atlas'],
    ['/carte/ultime', 'places', 'Carte en direct'],
    ['/archives', 'places', 'Télécharger les mondes'],
    ['/membres?x=1', 'community', 'Membres'],
    ['/membre/dreidro', 'community', 'Membres'],
    ['/groupes/likorp', 'community', 'Groupes'],
    ['/reseau?joueur=dreidro', 'community', 'Réseau'],
    ['/jouer?monde=s4#mondes', 'play', 'Litopia Elytra'],
  ])('%s', (url, tab, view) => {
    const place = placeInSite(url);
    expect(place?.tab.id).toBe(tab);
    expect(place?.view.label).toBe(view);
  });

  it.each(['/', '/reglement', '/membresque', '/lieuxdits', '/jouerie'])(
    'n’allume rien pour %s',
    (url) => expect(placeInSite(url)).toBeNull(),
  );

  it('a quatre onglets', () => {
    expect(NAV_TABS.map(({ label }) => label)).toEqual([
      'Chroniques',
      'Carte & Lieux',
      'Communauté',
      'Jouer',
    ]);
  });

  it('lit la saison dans l’adresse de sa fiche seulement', () => {
    expect(seasonInAddress('/saisons/s4#galerie')).toBe('s4');
    expect(seasonInAddress('/evenements/s4')).toBeNull();
    expect(seasonInAddress('/saisons')).toBeNull();
  });
});
