import { LISTS } from '../../../testing/archive/views';
import { TimelineLinks } from '../../archive/timeline-links';
import {
  advancedChoiceFrom,
  lanesBy,
  LinkTable,
  periodParams,
} from './timeline-choice';
import { dated } from './timeline-layout';
import { dayOf } from './time-view';

const { events, seasons } = LISTS.timeline;
const [first, second, third] = events.map(dated);

const fiche = (id: string, kind: string | null = null, parent?: string) => ({
  id,
  slug: id,
  name: id.toUpperCase(),
  kind,
  parent,
});
const none = {
  players: [],
  groups: [],
  places: [],
  related: [],
  pictureCount: 0,
  pictures: {},
};
const LINKS: TimelineLinks = {
  players: [fiche('ada'), fiche('bob')],
  groups: [fiche('guilde', 'guilde')],
  places: [
    fiche('ville', 'ville'),
    fiche('maison', 'base', 'ville'),
    fiche('ferme', 'ferme'),
  ],
  events: {
    [first.event.id]: { ...none, players: [0, 1], places: [0, 1] },
    [second.event.id]: {
      ...none,
      players: [1],
      groups: [0],
      places: [1],
      related: [first.event.id],
      pictureCount: 2,
      pictures: { nether: 'vignettes/n.webp' },
    },
    [third.event.id]: { ...none, places: [2] },
  },
};
const table = new LinkTable(LINKS);
const all = [first, second, third];

function read(query: string) {
  const params = new URLSearchParams(query);
  return advancedChoiceFrom((name) => params.get(name), seasons);
}

describe('l’adresse de la frise avancée', () => {
  it('garde tout ce que le visiteur a choisi', () => {
    expect(
      read(
        'rangees=joueur&niveau=fourni&images=nether&saison=s4&avec=ada&fiche=c011&du=2020-06-28&au=2021-07-10',
      ),
    ).toEqual({
      rows: 'joueur',
      level: 3,
      pictures: 'nether',
      season: 's4',
      subject: 'ada',
      open: 'c011',
      period: { from: dayOf('2020-06-28'), to: dayOf('2021-07-10') },
    });
  });

  it('oublie ce qu’elle ne connaît pas', () => {
    const empty = read('');
    expect(empty).toMatchObject({ rows: null, level: 4, period: null });
    expect(
      read('rangees=x&niveau=x&images=x&saison=x&du=2020-13-45&au=hier'),
    ).toEqual(empty);
    // A filter that this page had once
    expect(read('sensibles=seuls')).toEqual(empty);
    expect(read('du=2021-01-01&au=2020-01-01').period).toBeNull();
  });

  it('écrit une période que l’on peut relire', () => {
    const period = { from: dayOf('2020-01-01') + 0.3, to: dayOf('2020-01-01') };
    const params = new URLSearchParams(periodParams(period));
    expect(params.toString()).toBe('du=2020-01-01&au=2020-01-02');
  });
});

describe('les rangées', () => {
  const rows = (...args: Parameters<typeof lanesBy>) =>
    lanesBy(...args).map((lane) => `${lane.label} ${lane.events.length}`);

  it('vont de la plus fournie à la moins fournie', () => {
    expect(rows('joueur', all, table, null)).toEqual(['BOB 2', 'ADA 1']);
    expect(rows('groupe', all, table, null)).toEqual(['GUILDE 1']);
    expect(rows('lieu', all, table, null)).toEqual([
      'Bases 2',
      'Fermes 1',
      'Villes 1',
    ]);
  });

  it('commencent par la fiche que l’on suit', () => {
    expect(rows('joueur', all, table, 'ada')).toEqual(['ADA 1', 'BOB 2']);
  });
});

describe('LinkTable', () => {
  const named = (id: string) =>
    all.filter(({ event }) => table.names(event, id));

  it('trouve les événements d’un lieu, de ce qu’il contient et de ce qui le contient', () => {
    expect(named('ville')).toEqual([first, second]);
    expect(named('maison')).toEqual([first, second]);
    expect(named('ferme')).toEqual([third]);
  });

  it('trouve ceux d’un joueur, d’un groupe ou du même sujet', () => {
    expect(named('ada')).toEqual([first]);
    expect(named('guilde')).toEqual([second]);
    expect(named(first.event.id)).toEqual([first, second]);
    expect(named('inconnu')).toEqual([]);
  });

  it('filtre par image', () => {
    const shown = (wanted: Parameters<typeof table.hasPicture>[1]) =>
      all.filter(({ event }) => table.hasPicture(event, wanted));
    expect(shown(null)).toEqual(all);
    expect(shown('toutes')).toEqual([second]);
    expect(shown('nether')).toEqual([second]);
    expect(shown('end')).toEqual([]);
  });
});
