import events from '../../testing/archive/v1/events.json';
import playerCards from '../../testing/archive/v1/pages/players.json';
import search from '../../testing/archive/v1/search.json';
import {
  LinkedEvent,
  LinkSources,
  NamedFiche,
  timelineLinks,
} from './timeline-links';

function sources(changes: Partial<LinkSources> = {}): LinkSources {
  return {
    events: events as unknown as LinkedEvent[],
    fiches: search as unknown as NamedFiche[],
    players: playerCards.players as unknown as LinkSources['players'],
    trees: [{ 's2-foncombe': ['s2-chez-mumix'] }],
    ...changes,
  };
}

describe('timelineLinks', () => {
  it('nomme les fiches de chaque événement, une seule fois', () => {
    const links = timelineLinks(sources());
    const { players } = links.events['c330'];
    const { places } = links.events['j03'];
    expect(players.map((rank) => links.players[rank])).toEqual([
      expect.objectContaining({
        id: 'miette-2-pain',
        mcUuid: expect.any(String),
      }),
    ]);
    expect(places.map((rank) => links.places[rank])).toEqual([
      expect.objectContaining({
        id: 's2-chez-mumix',
        parent: 's2-foncombe',
      }),
    ]);
    // Two events name it
    expect(links.groups.map(({ id }) => id)).toEqual(['likorp']);
    expect(links.events['c330'].groups).toEqual(links.events['j59'].groups);
  });

  it('oublie ceux qui n’ont pas de fiche publique', () => {
    const links = timelineLinks(sources({ fiches: [] }));
    expect(links.players).toEqual([]);
    expect(links.events['c330'].players).toEqual([]);
  });

  it('ne dit pas quels sujets sont sensibles : tout le monde peut lire ces liens', () => {
    expect(events.some(({ sensitive }) => sensitive)).toBe(true);
    expect(JSON.stringify(timelineLinks(sources()))).not.toMatch(/sensitive/i);
  });
});
