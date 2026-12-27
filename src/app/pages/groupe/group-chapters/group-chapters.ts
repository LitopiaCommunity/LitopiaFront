import {
  EventCard,
  FicheRef,
  GroupPage,
  GroupSeason,
} from '../../../apis/archive-api';
import { eventRef, RefTable, refsOf } from '../../../archive/refs';
import { printed } from '../group-text';

/** What a group was during one season. */
export interface Chapter {
  season: FicheRef;
  summary: string;
  context: string;
  implications: string;
  members: { player: FicheRef; role: string }[];
  /** Its picture illustrates the chapter. */
  illustration: FicheRef | null;
  /** Only when nothing else is told about this season. */
  places: FicheRef[];
}

/**
 * The life of the group, season by season. Each chapter takes its picture from a place of the
 * group, or else from its most important event, and never one that the page already shows, in `shown`.
 */
export function chaptersOf(
  { group, events }: GroupPage,
  refs: RefTable,
  shown: readonly (string | null)[],
): Chapter[] {
  const seen = new Set(shown);
  return group.bySeason.flatMap((detail) => {
    const season = refs.get(detail.season);
    if (!season) {
      return [];
    }
    const places = refsOf(detail.places, refs);
    const illustration =
      [...places, ...importantFirst(events, detail).map(eventRef)].find(
        ({ thumb }) => thumb && !seen.has(thumb),
      ) ?? null;
    if (illustration) {
      seen.add(illustration.thumb);
    }
    const chapter = {
      season,
      summary: printed(detail.summary),
      context: printed(detail.context),
      implications: printed(detail.implications),
      members: detail.members.flatMap(({ player, role }) => {
        const ref = refs.get(player);
        return ref ? [{ player: ref, role: printed(role ?? '') }] : [];
      }),
      illustration,
      places: detail.summary || detail.context ? [] : places,
    };
    return isEmpty(chapter) ? [] : [chapter];
  });
}

function importantFirst(
  events: readonly EventCard[],
  { season }: GroupSeason,
): EventCard[] {
  return events
    .filter((event) => event.season === season)
    .sort((a, b) => a.level - b.level);
}

function isEmpty(chapter: Chapter): boolean {
  return (
    !chapter.summary &&
    !chapter.context &&
    chapter.members.length === 0 &&
    chapter.places.length === 0
  );
}
