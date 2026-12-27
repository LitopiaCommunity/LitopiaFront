import {
  Event,
  EventFigure,
  EventPage,
  FicheRef,
  Media,
} from '../../apis/archive-api';
import { ficheDate } from '../../archive/dates';
import { placeType } from '../../archive/labels';
import { RefTable, refsOf } from '../../archive/refs';

/** A player of the event, with the group that was his during this season. */
export interface EventPlayer {
  player: FicheRef;
  group: FicheRef | null;
}

/** A fiche in a card, and what is written above its name. */
export interface EventCardItem {
  fiche: FicheRef;
  detail: string;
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

/** What the gallery can show, without what the page already shows. */
export function galleryOf(
  media: readonly Media[],
  opening: Media | undefined,
): Media[] {
  return media.filter(
    (item) =>
      item !== opening && (item.kind === 'image' || item.kind === 'video'),
  );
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

export function placesOf({ places }: Event, refs: RefTable): EventCardItem[] {
  return refsOf(places, refs).map((fiche) => ({
    fiche,
    detail: placeType(fiche.kind).label,
  }));
}

/** The event that this one details, those that detail it, then the others. Each one only once. */
export function subjectsOf(event: Event, refs: RefTable): EventCardItem[] {
  const ids = new Set([
    ...(event.detailOf ? [event.detailOf] : []),
    ...event.details,
    ...event.related,
  ]);
  return refsOf([...ids], refs).map((fiche) => ({
    fiche,
    detail: [linkBetween(event, fiche), ficheDate(fiche)]
      .filter(Boolean)
      .join(' · '),
  }));
}

function linkBetween(event: Event, { id }: FicheRef): string | null {
  if (id === event.detailOf) {
    return 'Vue d’ensemble';
  }
  return event.details.includes(id) ? 'En détail' : null;
}
