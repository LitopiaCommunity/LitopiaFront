import { EventCard, Player } from '../../apis/archive-api';
import { PLAYERS } from '../../../testing/archive/views';
import { refTable } from '../../archive/refs';
import {
  candidatureHtml,
  withoutContacts,
} from './candidature/candidature-html';
import { circleOf } from './circle';
import { greatMoments } from './great-moments';
import { playerGroups } from './memberships';
import {
  hoursLabel,
  mainSeason,
  playedSeasonRows,
  presenceLabel,
  totalHours,
} from './played-seasons';

const REFS = refTable(PLAYERS.rich.refs);
const DREIDRO = PLAYERS.rich.player;

describe('les saisons d’un joueur', () => {
  it('additionnent ses comptes, et gardent les saisons sans détail', () => {
    const [first] = DREIDRO.playedSeasons;
    const player: Player = {
      ...DREIDRO,
      playedSeasons: [
        first,
        {
          ...first,
          account: 'second',
          firstSeen: '2020-07-01',
          lastSeen: '2020-07-02',
          playtimeHours: 8.81,
        },
      ],
    };
    const rows = playedSeasonRows(player, REFS);

    expect(rows.length).toBe(DREIDRO.seasons.length);
    expect(rows[0].hours).toBeCloseTo(600);
    expect(presenceLabel(rows[0])).toBe('du 1er juillet 2020 au 12 mars 2021');
    expect(rows[1]).toMatchObject({ hours: null, firstSeen: null });
    expect(totalHours(rows)).toBe(600);
    expect(mainSeason(rows)).toBe('s4');
  });

  it('sans temps de jeu, ont la dernière pour principale', () => {
    const rows = playedSeasonRows({ ...DREIDRO, playedSeasons: [] }, REFS);
    expect(mainSeason(rows)).toBe('ultime');
    expect(mainSeason([])).toBeNull();
  });

  it('disent les durées simplement', () => {
    expect(hoursLabel(0.4)).toBe('moins d’une heure');
    expect(hoursLabel(41.2)).toBe('41 h');
  });
});

describe('les grands moments d’un joueur', () => {
  const event = (id: string, season: string, level: number, thumb = '') =>
    ({ id, season, level, thumb: thumb || null }) as unknown as EventCard;
  const idsOf = (events: EventCard[]) => greatMoments(events).map((e) => e.id);

  it('couvrent toute sa vie sur le serveur, dans l’ordre', () => {
    const events = ['s1', 's2', 's4', 's5', 's6', 's7', 's8'].flatMap(
      (season) => [
        event(`${season}-sans-image`, season, 1),
        event(season, season, 2, 'image'),
      ],
    );
    expect(idsOf(events)).toEqual(['s1', 's4', 's6', 's8']);
  });

  it('se complètent dans la même saison, sans les détails', () => {
    const events = [
      event('a', 's4', 2),
      event('b', 's4', 1),
      event('c', 's4', 3),
    ];
    expect(idsOf(events)).toEqual(['a', 'b']);
  });
});

describe('le cercle et les groupes', () => {
  it('rangent les liens par type', () => {
    const circle = circleOf(DREIDRO.links, REFS);
    expect(circle.map(({ type, links }) => [type, links.length])).toEqual([
      ['ami', 4],
      ['coequipier', 4],
    ]);
  });

  it('réunissent les saisons où le rôle était le même', () => {
    const groups = playerGroups(
      ['litodieux'],
      [
        { group: 'litodieux', season: 's4', role: 'Litodieu' },
        { group: 'dlc', season: 's4', role: null },
        { group: 'litodieux', season: 's6', role: 'Litodieu' },
        { group: 'litodieux', season: 's7', role: null },
      ],
      REFS,
    );
    expect(groups.map(({ parts }) => parts)).toEqual([
      [
        { seasons: 'Saison 4 et Saison 6', role: 'Litodieu' },
        { seasons: 'Saison 7', role: null },
      ],
    ]);
  });
});

describe('le texte d’une candidature', () => {
  it('perd ce qui permet de joindre son auteur', () => {
    expect(
      withoutContacts(
        'Écris à jean.dupont@exemple.fr, Jean#1234 ou 192.168.0.12, en 1.16.5',
      ),
    ).toBe('Écris à [masqué], [masqué] ou [masqué], en 1.16.5');
  });

  it('garde ses retours à la ligne', () => {
    expect(candidatureHtml('Bonjour\nMoi')).toBe('<p>Bonjour<br>Moi</p>\n');
  });
});
