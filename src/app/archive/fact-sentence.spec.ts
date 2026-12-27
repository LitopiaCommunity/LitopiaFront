import {
  EVENTS,
  GROUPS,
  PLACES,
  PLAYERS,
  SEASONS,
  WORLDS,
} from '../../testing/archive/views';
import {
  eventSentence,
  groupSentence,
  placeSentence,
  playerSentence,
  seasonSentence,
  worldSentence,
} from './fact-sentence';

/** Without the no-break spaces of numbers and quotation marks. */
const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ');

describe('la phrase factuelle', () => {
  it('situe un lieu', () => {
    expect(plain(placeSentence(PLACES.rich))).toBe(
      'Base de Dreidro et Itsvmade est une base de la saison 4 de Litopia, bâtie par Dreidro et Itsvmade, ' +
        'dans l’Overworld en x -6017, z -5555, à 1 545 blocs de « Maison de bois de la pointe de sable ».',
    );
  });

  it('nomme les lieux proches', () => {
    expect(plain(placeSentence(PLACES.poor))).toContain(
      'un monument du serveur créatif 2019-2021 de Litopia, bâti par Dreidro',
    );
    expect(plain(placeSentence(PLACES.poor))).toContain('près de « ');
  });

  it('ne dit rien de ce qui est inconnu', () => {
    const place = { ...PLACES.rich.place, owners: [], coord: null };
    expect(placeSentence({ ...PLACES.rich, place, neighbours: [] })).toBe(
      'Base de Dreidro et Itsvmade est une base de la saison 4 de Litopia.',
    );
  });

  it('résume un événement, une saison, un groupe et un joueur', () => {
    expect(plain(eventSentence(EVENTS.rich))).toBe(
      '« À qui appartient cette île ? » est un événement de la saison 2 de Litopia (9 mai 2018), ' +
        'avec MrSolarius, loffguerrier, Sekori et 2 autres, à « Chez Torium ».',
    );
    expect(seasonSentence(SEASONS.poor)).toBe(
      'Litopia Saison 8 — Vallée Fleurie est une saison du serveur Minecraft Litopia, ' +
        'jouée du 28 juin 2024 au 25 juillet 2026, en version 1.21.x, avec 66 joueurs, 80 événements et 109 lieux.',
    );
    expect(groupSentence(GROUPS.poor)).toBe(
      'ZebiCorps © est une corporation de Litopia, active pendant 1 saison (Saison 4).',
    );
    expect(playerSentence(PLAYERS.poor)).toBe(
      '_Alexiis_ est un joueur de Litopia, avec 1 saison (Saison 5).',
    );
  });

  it('compte les lieux d’un monde, même s’il n’en reste aucun', () => {
    expect(worldSentence(WORLDS.rich)).toContain(
      'de Kraftopia (Minecraft 1.8.x',
    );
    expect(worldSentence({ ...WORLDS.poor, places: [] })).toBe(
      'On ne connaît plus aucun lieu de la saison 1 de Litopia.',
    );
  });
});
