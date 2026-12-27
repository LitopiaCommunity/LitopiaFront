import { EVENTS } from '../../../testing/archive/views';
import { Event, EventPage, Media } from '../../apis/archive-api';
import { openingFirst } from '../../archive/gallery-order';
import { refTable } from '../../archive/refs';
import {
  openingOf,
  otherPlayersOf,
  playersOf,
  recordsOf,
  storyImageOf,
  subjectsOf,
  withoutShown,
} from './event-view';

const { event, refs } = EVENTS.rich;
const [image] = EVENTS.rich.media;

const withEvent = (changes: Partial<Event>): Event => ({
  ...event,
  ...changes,
});
const media = (id: string, changes: Partial<Media> = {}): Media => ({
  ...image,
  id,
  ...changes,
});

describe('les joueurs d’un événement', () => {
  it('ont leur groupe de l’époque, s’ils en avaient un', () => {
    const view: EventPage = {
      ...EVENTS.rich,
      event: withEvent({ players: ['mrsolarius', 'torium'] }),
      playerGroups: { mrsolarius: 'trois-exiles' },
    };
    const players = playersOf(view, refTable(refs));
    expect(players.map(({ player, group }) => [player.id, group?.id])).toEqual([
      ['mrsolarius', 'trois-exiles'],
      ['torium', undefined],
    ]);
  });

  it('ne montrent ni compte Discord ni compte supprimé', () => {
    const playersOther = [
      'les inscrits',
      'quelquun (Discord)',
      'Deleted User (compte supprimé, non identifié)',
    ];
    expect(otherPlayersOf(withEvent({ playersOther }))).toEqual([
      'les inscrits',
    ]);
  });
});

describe('les images d’un événement', () => {
  const photo = media('photo', { sensitive: true });
  const video = media('video', { kind: 'video' });
  const sound = media('sound', { kind: 'audio' });
  const first = media('first');
  const second = media('second');

  it('ouvrent la page sur la meilleure, jamais sur une photo de la vie réelle', () => {
    expect(openingOf([photo, video, first, second])).toBe(first);
    expect(openingOf([photo, video])).toBeUndefined();
  });

  it('sont dans la galerie, sauf celle qui ouvre la page', () => {
    expect(withoutShown([first, second, video, sound], [first])).toEqual([
      second,
      video,
    ]);
    expect(withoutShown([photo], [undefined])).toEqual([photo]);
  });

  it('en laissent une autre à côté du récit, jamais une photo de la vie réelle', () => {
    const images = openingFirst([photo, video, first, second], first);
    expect(images).toEqual([first, photo, second]);
    expect(storyImageOf(images)).toBe(2);
    expect(storyImageOf([first])).toBe(-1);
  });
});

describe('les traces d’un événement', () => {
  it('sont en français, sans les données brutes', () => {
    const figures = [
      { label: 'Données', text: '{"Flowe":{"acceptedAt":"2020-11-17"}}' },
      {
        label: 'Chiffres (BDD et Discord)',
        text: '- **122 candidatures** ;\n  - **224 joueurs**.',
      },
    ];
    expect(recordsOf(withEvent({ figures }))).toEqual([
      {
        label: 'Chiffres (base de données et Discord)',
        text: '- **122 candidatures** ;\n- **224 joueurs**.',
      },
    ]);
  });
});

describe('les événements du même sujet', () => {
  const fiches = ['whole', 'part', 'other'].map((id) => ({
    ...refs[0],
    type: 'event' as const,
    id,
    date: '2020-06-28',
    datePrecision: 'month' as const,
    dateLabel: null,
    thumb: id === 'whole' ? null : `${id}.webp`,
  }));

  const table = refTable(fiches);
  const titles = (changes: Partial<Event>, seen: string | null = null) =>
    subjectsOf(withEvent(changes), table, seen).map(
      ({ title, moments, others }) => [
        title,
        moments.map(({ id }) => id),
        others.map(({ fiche }) => fiche.id),
      ],
    );

  it('disent leur lien, et ne se répètent pas', () => {
    expect(
      titles({
        detailOf: 'whole',
        details: ['part'],
        related: ['other', 'part', 'whole', 'unknown'],
      }),
    ).toEqual([
      ['Vue d’ensemble', [], ['whole']],
      ['En détail', ['part'], []],
      ['Autour de cet événement', ['other'], []],
    ]);
  });

  it('n’ont pas de sous-titre quand ils sont tous du même genre', () => {
    expect(
      titles({ detailOf: null, details: [], related: ['other', 'whole'] }),
    ).toEqual([[null, ['other'], ['whole']]]);
    expect(titles({ detailOf: null, details: [], related: [] })).toEqual([]);
  });

  it('ne remontrent pas en grand l’image qui ouvre la page', () => {
    expect(
      titles({ detailOf: null, details: [], related: ['other'] }, 'other.webp'),
    ).toEqual([[null, [], ['other']]]);
  });
});
