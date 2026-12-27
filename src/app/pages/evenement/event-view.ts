import {
  Event,
  EventCard,
  EventFigure,
  EventPage,
  EventPriority,
  FicheRef,
  Media,
  SeasonId,
} from '../../apis/archive-api';
import { FicheCardItem } from '../../archive/components/fiche-cards/fiche-cards.component';
import { galleryMedia } from '../../archive/components/gallery/gallery.component';
import { ficheDate } from '../../archive/dates';
import { placeType } from '../../archive/labels';
import { RefTable, refsOf } from '../../archive/refs';

/** A player of the event, with the group that was his during this season. */
export interface EventPlayer {
  player: FicheRef;
  group: FicheRef | null;
}

export function playersOf(
  { event, playerGroups }: EventPage,
  refs: RefTable,
): EventPlayer[] {
  return refsOf(event.players, refs).map((player) => ({
    player,
    group: refs.get(playerGroups[player.id]) ?? null,
  }));
}

/** Those without a fiche. An account of Discord is not a name to show, nor is a deleted one. */
export function otherPlayersOf({ playersOther }: Event): string[] {
  return playersOther.filter((name) => !/discord|deleted user/i.test(name));
}

/**
 * The picture that opens the page: the best one, but never a photo of real life, that stays in the
 * gallery.
 */
export function openingOf(media: readonly Media[]): Media | undefined {
  return media.find(({ kind, sensitive }) => kind === 'image' && !sensitive);
}

/** Without any picture, the page opens on one of the places where it happened. */
export function sceneOf(places: readonly FicheRef[]): FicheRef | null {
  return places.find(({ thumb }) => thumb) ?? null;
}

/** The images, the one that opens the page first. */
export function openingFirst(
  media: readonly Media[],
  opening: Media | undefined,
): Media[] {
  const images = media.filter(({ kind }) => kind === 'image');
  return opening
    ? [opening, ...images.filter((image) => image !== opening)]
    : images;
}

/** The index of a picture to put beside the story, after the one that opens the page; -1 without one. */
export function storyImageOf(images: readonly Media[]): number {
  return images.findIndex(({ sensitive }, index) => index > 0 && !sensitive);
}

/** What the gallery can show, without what the page already shows. */
export function galleryOf(
  media: readonly Media[],
  shown: readonly (Media | undefined)[],
): Media[] {
  return galleryMedia(media).filter((item) => !shown.includes(item));
}

/** What the logs and the database say, in words: a few are only raw JSON. */
export function recordsOf({ figures }: Event): EventFigure[] {
  return figures
    .filter(({ text }) => !text.trimStart().startsWith('{'))
    .map(({ label, text }) => ({
      label: label.replace('BDD', 'base de données'),
      // A single list: the indentation of its items means nothing
      text: text.replace(/^ +(?=- )/gm, ''),
    }));
}

export function placesOf(places: readonly FicheRef[]): FicheCardItem[] {
  return places.map((fiche) => ({
    fiche,
    detail: placeType(fiche.kind).label,
  }));
}

/** Events that are linked to this one in the same way. */
export interface Subject {
  /** Null when there is only one kind of links, that the title of the section already names. */
  title: string | null;
  /** Those told with their picture. */
  moments: EventCard[];
  others: FicheCardItem[];
}

/** Told in large, more would be longer than the event itself. */
const MAX_MOMENTS = 4;

/**
 * The event that this one details, those that detail it, then the others. Each one only once. `seen`: the
 * picture that opens the page.
 */
export function subjectsOf(
  event: Event,
  refs: RefTable,
  seen: string | null,
): Subject[] {
  const kinds = [
    { title: 'Vue d’ensemble', ids: event.detailOf ? [event.detailOf] : [] },
    { title: 'En détail', ids: event.details },
    { title: 'Autour de cet événement', ids: event.related },
  ];
  const known = new Set<string>();
  const subjects = kinds
    .map(({ title, ids }) => {
      const fiches = refsOf([...new Set(ids)], refs).filter(
        ({ id }) => !known.has(id),
      );
      fiches.forEach(({ id }) => known.add(id));
      return subjectOf(title, fiches, event.season, seen);
    })
    .filter(({ moments, others }) => moments.length + others.length > 0);
  return subjects.length === 1 && subjects[0].title === kinds[2].title
    ? [{ ...subjects[0], title: null }]
    : subjects;
}

function subjectOf(
  title: string,
  fiches: readonly FicheRef[],
  season: SeasonId,
  seen: string | null,
): Subject {
  const pictured = fiches
    .filter(({ thumb }) => thumb && thumb !== seen)
    .slice(0, MAX_MOMENTS);
  return {
    title,
    moments: pictured.map((fiche) => momentOf(fiche, season)),
    others: fiches
      .filter((fiche) => !pictured.includes(fiche))
      .map((fiche) => ({ fiche, detail: ficheDate(fiche) })),
  };
}

/** A ref says less than a card: neither how important the event is, nor its end. */
function momentOf(fiche: FicheRef, season: SeasonId): EventCard {
  const { id, slug, name, summary, date, dateLabel, thumb } = fiche;
  return {
    id,
    slug,
    title: name,
    summary,
    season: (fiche.season as SeasonId | null) ?? season,
    date,
    datePrecision: fiche.datePrecision ?? 'season',
    dateLabel,
    endDate: null,
    sortDate: date ?? '',
    level: EventPriority.NUMBER_3,
    thumb,
    detailOf: null,
  };
}
