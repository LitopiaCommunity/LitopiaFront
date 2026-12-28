import { LISTS } from '../../../testing/archive/views';
import {
  chosenTies,
  EVERYTHING,
  neighboursOf,
  searched,
  seasonCount,
  toldTies,
  typeCounts,
} from './network-choice';
import { placeNames } from './network-names';
import { WHOLE } from './network-camera';
import { networkOf } from './network-view';

const NETWORK = networkOf(LISTS.network);
const { players, ties } = NETWORK;
const rankOf = (id: string) => players.findIndex((player) => player.id === id);
const DREIDRO = rankOf('dreidro');

describe('le réseau', () => {
  it('sépare ceux qui ont un lien des autres', () => {
    expect(players).toHaveLength(12);
    expect(NETWORK.alone).toHaveLength(3);
    expect(ties).toHaveLength(LISTS.network.ties.length);
    // Those who know the most players come first, with the largest heads
    const sizes = players.map(({ size }) => size);
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    expect(NETWORK.seasonNames['s4']).toBe('Saison 4');
  });

  it('laisse de côté un type de lien que le site ne connaît pas', () => {
    const [tie, ...others] = LISTS.network.ties;
    const unknown = { ...tie, type: 'voisin' as never };
    expect(
      networkOf({ ...LISTS.network, ties: [unknown, ...others] }).ties,
    ).toHaveLength(others.length);
  });

  it('garde les liens d’un type, d’une saison, d’un groupe', () => {
    const friends = chosenTies(NETWORK, { ...EVERYTHING, type: 'ami' });
    expect(friends.length).toBeGreaterThan(0);
    expect(friends.every(({ type }) => type === 'ami')).toBe(true);

    const s4 = chosenTies(NETWORK, { ...EVERYTHING, season: 's4' });
    expect(s4.every(({ seasons }) => seasons.includes('s4'))).toBe(true);
    expect(seasonCount(NETWORK, EVERYTHING, 's4')).toBe(s4.length);

    const group = Object.values(players[DREIDRO].groupBySeason)[0];
    const ofGroup = chosenTies(NETWORK, { ...EVERYTHING, group });
    const own = ties.filter(
      ({ from, to }) => from === DREIDRO || to === DREIDRO,
    );
    expect(ofGroup).toEqual(expect.arrayContaining(own));
  });

  it('compte ce que chaque type garderait', () => {
    const counts = typeCounts(NETWORK, { ...EVERYTHING, type: 'ami' });
    const total = counts.reduce((sum, { count }) => sum + count, 0);
    expect(total).toBe(ties.length);
  });

  it('réunit tous les liens de deux joueurs', () => {
    const friends = neighboursOf(DREIDRO, ties);
    expect(friends).toHaveLength(players[DREIDRO].known);
    expect(new Set(friends.map(({ rank }) => rank)).size).toBe(friends.length);
  });

  it('dit qui raconte, quand ce n’est pas le joueur choisi', () => {
    const [tie] = ties.filter(({ notes }) => notes.length > 0);
    const told = { ...tie, notes: [{ ...tie.notes[0], teller: tie.to }] };
    const nameOfTeller = players[tie.to].name;
    expect(toldTies(NETWORK, tie.from, [told])[0].toldBy).toBe(nameOfTeller);
    expect(toldTies(NETWORK, tie.to, [told])[0].toldBy).toBeNull();
    expect(toldTies(NETWORK, tie.to, [{ ...tie, notes: [] }])).toHaveLength(1);
  });

  it('cherche sans les accents ni les majuscules, le début du nom d’abord', () => {
    const named = (name: string) => ({ ...players[0], name });
    const all = ['Boka', 'Kardi_', '_Kaé_'].map(named);
    expect(searched(all, 'KA', 5).map(({ name }) => name)).toEqual([
      'Kardi_',
      '_Kaé_',
      'Boka',
    ]);
    expect(searched(all, ' ', 5)).toEqual([]);
  });
});

describe('les noms du réseau', () => {
  const frame = { width: 300, height: 210 };
  const everybody = players.map((_, rank) => rank);

  it('ne s’écrivent pas les uns sur les autres : certains manquent', () => {
    const near = players.map((player, i) => ({
      ...player,
      x: 450 + (i % 4) * 30,
      y: 300 + Math.floor(i / 4) * 30,
    }));
    const places = placeNames(near, everybody, new Set(), WHOLE, frame);
    expect(places.size).toBeLessThan(players.length);
  });

  it('gardent toujours ceux dont on parle', () => {
    const sure = new Set([0, 1, 2]);
    const places = placeNames(players, everybody, sure, WHOLE, frame);
    expect([...sure].every((rank) => places.has(rank))).toBe(true);
  });
});
