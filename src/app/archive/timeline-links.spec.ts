import events from '../../testing/archive/v1/events.json';
import media from '../../testing/archive/v1/media.json';
import playerCards from '../../testing/archive/v1/pages/players.json';
import search from '../../testing/archive/v1/search.json';
import {
  LinkedEvent,
  LinkedPicture,
  LinkSources,
  NamedFiche,
  timelineLinks,
} from './timeline-links';

const PICTURES = media as unknown as LinkedPicture[];

function sources(changes: Partial<LinkSources> = {}): LinkSources {
  return {
    events: events as unknown as LinkedEvent[],
    pictures: new Map(PICTURES.map((picture) => [picture.id, picture])),
    fiches: search as unknown as NamedFiche[],
    players: playerCards.players as unknown as LinkSources['players'],
    trees: [{ 's2-foncombe': ['s2-chez-mumix'] }],
    ...changes,
  };
}

function withPictures(...pictures: Partial<LinkedPicture>[]) {
  const all = pictures.map((picture, index) => ({
    id: `p${index}`,
    kind: 'image' as const,
    src: `medias/p${index}.png`,
    thumb: `vignettes/p${index}.webp`,
    tags: [],
    belle: false,
    tagged: true,
    sensitive: false,
    ...picture,
  }));
  const [event] = events as unknown as LinkedEvent[];
  const { events: links } = timelineLinks(
    sources({
      events: [{ ...event, media: all.map(({ id }) => id) }],
      pictures: new Map(all.map((picture) => [picture.id, picture])),
    }),
  );
  return links[event.id];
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

  it('choisit la meilleure image de chaque sorte', () => {
    const { pictureCount, pictures } = withPictures(
      { tags: ['screenshot', 'nether', 'annotation'] },
      { tags: ['screenshot', 'nether'] },
      { tags: ['sunrise'], thumb: null, belle: true },
      { kind: 'video', tags: ['end'] },
    );
    expect(pictureCount).toBe(3);
    expect(pictures).toEqual({
      nether: 'vignettes/p1.webp',
      sunset: 'medias/p2.png',
      belle: 'medias/p2.png',
    });
  });

  it('ne sort pas de leur galerie les photos de la vie réelle', () => {
    expect(
      withPictures({ tags: ['irl', 'nuit'], sensitive: true }).pictures,
    ).toEqual({ irl: null, nuit: null });
  });
});
