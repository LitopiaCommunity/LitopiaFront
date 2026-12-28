import { LISTS } from '../../../testing/archive/views';
import { TimelineLinks } from '../../archive/timeline-links';
import { advancedChoiceFrom, LinkTable, periodParams } from './timeline-choice';
import { dated } from './timeline-layout';
import { dayOf } from './time-view';

const { events } = LISTS.timeline;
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
    },
    [third.event.id]: { ...none, places: [2] },
  },
};
const table = new LinkTable(LINKS);
const all = [first, second, third];

function read(query: string) {
  const params = new URLSearchParams(query);
  return advancedChoiceFrom((name) => params.get(name));
}

describe('l’adresse de la frise avancée', () => {
  it('garde tout ce que le visiteur a choisi', () => {
    expect(
      read('niveau=fourni&avec=ada&fiche=c011&du=2020-06-28&au=2021-07-10'),
    ).toEqual({
      level: 3,
      subject: 'ada',
      open: 'c011',
      period: { from: dayOf('2020-06-28'), to: dayOf('2021-07-10') },
    });
  });

  it('oublie ce qu’elle ne connaît pas', () => {
    const empty = read('');
    expect(empty).toMatchObject({ level: 4, period: null });
    expect(read('niveau=x&du=2020-13-45&au=hier')).toEqual(empty);
    // The rows and the filters that this page had once
    expect(
      read('rangees=joueur&images=nether&saison=s4&sensibles=seuls'),
    ).toEqual(empty);
    expect(read('du=2021-01-01&au=2020-01-01').period).toBeNull();
  });

  it('écrit une période que l’on peut relire', () => {
    const period = { from: dayOf('2020-01-01') + 0.3, to: dayOf('2020-01-01') };
    const params = new URLSearchParams(periodParams(period));
    expect(params.toString()).toBe('du=2020-01-01&au=2020-01-02');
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
});
