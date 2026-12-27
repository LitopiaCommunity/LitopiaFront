import {
  EVENTS,
  GROUPS,
  PLACES,
  PLAYERS,
  SEASONS,
  WORLDS,
} from '../../testing/archive/views';
import {
  eventSeo,
  groupSeo,
  placeSeo,
  playerSeo,
  seasonSeo,
  worldSeo,
} from './fiche-seo';

describe('les balises des fiches', () => {
  it('commencent le titre par le nom de la fiche', () => {
    expect(seasonSeo(SEASONS.rich).title).toBe(
      'Saison 4 (2020-2021) – Litopia',
    );
    expect(eventSeo(EVENTS.rich).title).toBe(
      '« À qui appartient cette île ? » (Saison 2) – Litopia',
    );
    expect(placeSeo(PLACES.rich).title).toBe(
      'Base de Dreidro et Itsvmade (Saison 4) – Litopia',
    );
    expect(groupSeo(GROUPS.poor).title).toBe('ZebiCorps © – Litopia');
    expect(playerSeo(PLAYERS.rich).title).toBe('Dreidro, joueur de Litopia');
    expect(worldSeo(WORLDS.rich).title).toBe(
      'Les 11 lieux de Kraftopia – Litopia',
    );
  });

  it('décrivent la fiche sans liens ni identifiants', () => {
    const { description } = placeSeo(PLACES.rich);
    expect(description).toMatch(
      /^La base de Dreidro et Itsvmade, face à la mer/,
    );
    expect(description?.length).toBeLessThanOrEqual(155);
  });

  it('complètent une description trop courte avec la phrase factuelle', () => {
    const place = { ...PLACES.rich.place, description: 'Une tour.' };
    expect(placeSeo({ ...PLACES.rich, place }).description).toMatch(
      /^Une tour\. Base de Dreidro et Itsvmade est une base/,
    );
  });

  it('prennent la meilleure image, à l’adresse publique', () => {
    expect(eventSeo(EVENTS.rich).image).toBe(
      'https://litopia.fr/api/archive/medias/443759791676981258_443759790947303437.png',
    );
    expect(placeSeo(PLACES.poor).image).toContain(
      '/api/archive/vignettes/reperage/',
    );
    expect(groupSeo(GROUPS.poor).image).toBeUndefined();
    expect(playerSeo(PLAYERS.rich).image).toMatch(
      /^https:\/\/litopia\.fr\/api\/archive\/skins\/[0-9a-f]{32}\/head\.png\?size=256$/,
    );
  });
});
