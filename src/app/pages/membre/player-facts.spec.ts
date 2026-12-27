import { EventCard, Player, SeasonId } from '../../apis/archive-api';
import { PLAYERS } from '../../../testing/archive/views';
import { refTable } from '../../archive/refs';
import {
  candidatureHtml,
  withoutContacts,
} from './candidature/candidature-html';
import { circleOf } from './circle';
import { greatMoments } from '../../archive/great-moments';
import { playerGroups } from './memberships';
import {
  hasSeasonChart,
  hoursLabel,
  mainSeason,
  playedSeasonRows,
  presenceLabel,
  totalHours,
} from './played-seasons';
import { recordYear, tenureOf } from './tenure';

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
    const rows = playedSeasonRows(player, REFS, PLAYERS.rich.events);

    expect(rows.length).toBe(DREIDRO.seasons.length);
    expect(rows[0].hours).toBeCloseTo(600);
    expect(presenceLabel(rows[0])).toBe('du 1er juillet 2020 au 12 mars 2021');
    expect(rows[1]).toMatchObject({ hours: null, firstSeen: null });
    expect(totalHours(rows)).toBe(600);
    expect(mainSeason(rows)).toBe('s4');
    expect(totalHours([{ ...rows[0], hours: 0.7 }])).toBe(0);
  });

  it('sans temps de jeu, ont la dernière pour principale', () => {
    const rows = playedSeasonRows({ ...DREIDRO, playedSeasons: [] }, REFS, []);
    expect(mainSeason(rows)).toBe('ultime');
    expect(mainSeason([])).toBeNull();
  });

  it('disent les durées simplement', () => {
    expect(hoursLabel(0.4)).toBe('moins d’une heure');
    expect(hoursLabel(41.2)).toBe('41 h');
  });
});

describe('le graphique des saisons', () => {
  const rows = playedSeasonRows(DREIDRO, REFS, PLAYERS.rich.events);

  it('compte tous les événements', () => {
    const counted = rows.reduce((sum, { eventCount }) => sum + eventCount, 0);
    expect(counted).toBe(PLAYERS.rich.events.length);
    expect(hasSeasonChart(rows)).toBe(true);
  });

  it('demande de quoi comparer', () => {
    expect(hasSeasonChart(rows.slice(0, 1))).toBe(false);
    const withoutEvents = rows.map((row) => ({ ...row, eventCount: 0 }));
    expect(hasSeasonChart(withoutEvents)).toBe(false);
  });
});

describe('l’ancienneté d’un joueur', () => {
  const event = (
    date: string | null,
    datePrecision = 'day',
    season = 's4',
    endDate: string | null = null,
  ) => ({ date, datePrecision, season, endDate }) as unknown as EventCard;
  const nobody = { seasons: [], playedSeasons: [] };

  it('va de sa première à sa dernière trace, avec une virgule', () => {
    const tenure = tenureOf(nobody, [
      event('2015-01-01', 'year', 'kraftopia'),
      event('2020-05-01'),
      event('2020-06-01'),
      event('2026-08-05', 'day', 'ultime'),
      event(null, 'season'),
    ])!;
    expect(tenure.since).toBe('2015');
    expect(tenure.length).toBe('environ 11 ans');
    expect(tenure.years.length).toBe(12);
    expect(tenure.years[1]).toEqual({
      year: 2016,
      eventCount: 0,
      season: null,
    });
    expect(tenure.years[5]).toEqual({
      year: 2020,
      eventCount: 2,
      season: 's4',
    });
  });

  it('commence à sa première saison, même si rien ne la date', () => {
    const player = {
      seasons: ['s5', 's6'] as SeasonId[],
      playedSeasons: [],
    };
    const events = [
      event('2022-11-13', 'day', 's6'),
      event('2024-12-01', 'day', 's8'),
      event(null, 'season', 's5'),
    ];
    expect(tenureOf(player, events)).toMatchObject({
      since: 'la saison 5',
      length: 'plus de 2 ans',
    });
    expect(tenureOf(player, events.slice(0, 1))).toMatchObject({
      since: 'la saison 5',
      length: null,
      isOneSeason: false,
    });
  });

  it('compte aussi les jours où il a joué', () => {
    const [played] = DREIDRO.playedSeasons;
    const player = {
      seasons: ['s4' as const],
      playedSeasons: [
        { ...played, firstSeen: '2020-07-01', lastSeen: '2021-12-31' },
      ],
    };
    expect(tenureOf(player, [event('2020-08-01')])).toMatchObject({
      since: 'le 1er juillet 2020',
      length: '1,5 an',
      isOneSeason: false,
    });
  });

  it('ne compte pas en années le temps d’une saison', () => {
    const oneSeason = { seasons: ['s7' as const], playedSeasons: [] };
    const events = [event('2023-03-01', 'month'), event('2023-06-01')];
    expect(tenureOf(oneSeason, events)).toMatchObject({
      since: 'mars 2023',
      length: null,
      isOneSeason: true,
    });
    const twoSeasons = { ...oneSeason, seasons: ['s6', 's7'] as SeasonId[] };
    expect(tenureOf(twoSeasons, events)!.isOneSeason).toBe(false);
  });

  it('se tait sans aucune date', () => {
    expect(tenureOf(nobody, [event(null, 'season')])).toBeNull();
  });

  it('a une année record, s’il y en a une seule', () => {
    const events = [event('2020-01-01'), event('2021-01-01')];
    expect(recordYear(events)).toBeNull();
    expect(recordYear(events.slice(1))).toBeNull();
    expect(recordYear([...events, event('2021-02-01')])).toEqual({
      year: 2021,
      count: 2,
    });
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

  it('sont tous essentiels, dès qu’il y en a assez avec une image', () => {
    const events = ['s1', 's2', 's4', 's5'].flatMap((season) => [
      event(`${season}-important`, season, 2, 'image'),
      event(season, season, 1, 'image'),
    ]);
    expect(idsOf([event('s0', 'kraftopia', 2, 'image'), ...events])).toEqual([
      's1',
      's2',
      's4',
      's5',
    ]);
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
