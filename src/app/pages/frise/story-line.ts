import {
  EventKind,
  Media,
  PlaceSeason,
  TimelineEvent,
  TimelineSeason,
} from '../../apis/archive-api';
import { ofTheDay } from '../../archive/components/anecdote-card/anecdotes';
import { Hill } from '../../archive/components/terrain/terrain.component';
import { seasonPeriod, seasonYears } from '../../archive/dates';
import { capitalized, counted } from '../../archive/french-text';
import { countAt, isShownAt, Level, LEVELS } from '../../archive/level';
import { SEASON_COLORS } from '../../archive/season-colors';
import { coverMedia } from '../recit/story';

/** A page of 117 events opens on the great and the important ones. */
export const FIRST_LEVEL: Level = 'detaille';

/** What an event is, as the visitor chooses it. */
export const KINDS: readonly { kind: EventKind; label: string }[] = [
  { kind: 'jalon', label: 'Jalons' },
  { kind: 'chronique', label: 'Chroniques' },
];

/**
 * The archive also has a few events of the kind « archive »: what was only found in a log or a file. To the
 * visitor they are chronicles like the others, a choice of their own would be almost empty.
 */
export function kindOf({ kind }: TimelineEvent): EventKind {
  return kind === 'archive' ? 'chronique' : kind;
}

/** What the address says: ?niveau=&type=&saison= */
export interface TimelineChoice {
  level: Level;
  /** Null: all of them. */
  kind: EventKind | null;
  /** The id of the only season to show; null for all of them. */
  season: string | null;
}

/** Anything that the site does not know is left out. */
export function choiceFrom(
  param: (name: string) => string | null,
  seasons: readonly TimelineSeason[],
): TimelineChoice {
  return {
    level:
      LEVELS.find(({ level }) => level === param('niveau'))?.level ??
      FIRST_LEVEL,
    // An old address can still ask for the kind that has joined the chronicles
    kind:
      param('type') === 'archive'
        ? 'chronique'
        : (KINDS.find(({ kind }) => kind === param('type'))?.kind ?? null),
    season: seasons.find(({ id }) => id === param('saison'))?.id ?? null,
  };
}

export function isChosen(
  event: TimelineEvent,
  level: Level,
  kind: EventKind | null,
): boolean {
  return isShownAt(level, event) && (kind === null || kindOf(event) === kind);
}

/** « 206 événements · 307 lieux · 95 joueurs », without what is at zero. */
export function seasonFigures(season: TimelineSeason): string {
  const figures: [number, string, string][] = [
    [season.eventCount, 'événement', 'événements'],
    [season.placeCount, 'lieu', 'lieux'],
    [season.playerCount, 'joueur', 'joueurs'],
  ];
  return figures
    .filter(([count]) => count > 0)
    .map((figure) => counted(...figure))
    .join(' · ');
}

/** « Du 28 juin 2020 au 10 juillet 2021 » */
export function seasonDates(season: TimelineSeason): string {
  const { start, startPrecision, end } = season;
  return start && startPrecision
    ? capitalized(seasonPeriod({ start, startPrecision, end }))
    : (season.displayDate ?? '');
}

/** « 2020-2021 » */
export function yearsOf({
  start,
  startPrecision,
  end,
}: TimelineSeason): string {
  return start && startPrecision
    ? seasonYears({ start, startPrecision, end })
    : '';
}

export function totalCounts(
  seasons: readonly TimelineSeason[],
): Record<string, number> {
  const total: Record<string, number> = {};
  for (const { levelCounts } of seasons) {
    for (const [priority, count] of Object.entries(levelCounts)) {
      total[priority] = (total[priority] ?? 0) + count;
    }
  }
  return total;
}

export function essentialCount(seasons: readonly TimelineSeason[]): number {
  return countAt('essentiel', totalCounts(seasons));
}

/** The pictures of the seasons. The one that opens the page is not the one of the story on the same day. */
export function coversOf(seasons: readonly TimelineSeason[]): Media[] {
  const covers = seasons.flatMap(({ id, image }) =>
    image ? [coverMedia(id, image)] : [],
  );
  const half = Math.floor(covers.length / 2);
  const turned = [...covers.slice(half), ...covers.slice(0, half)];
  const opening = ofTheDay(turned);
  return opening
    ? [opening, ...covers.filter((cover) => cover !== opening)]
    : [];
}

/** The ground under it: a hill per season, as high as what the archive tells of it. */
export function hillsOf(seasons: readonly TimelineSeason[]): Hill[] {
  return seasons.map(({ id, shortName, eventCount }) => ({
    id,
    label: shortName,
    events: { length: eventCount },
    color: SEASON_COLORS[id as PlaceSeason],
  }));
}

const DAY = 24 * 60 * 60 * 1000;
/** In days: less is only the time to open the next season. */
const MIN_SILENCE = 14;

/** « 5 semaines sans serveur », between the end of a season and the next one; null when they follow. */
export function silenceBefore(
  season: TimelineSeason,
  previous: TimelineSeason | undefined,
): string | null {
  if (!previous?.end || !season.start || season.startPrecision !== 'day') {
    return null;
  }
  const days = (Date.parse(season.start) - Date.parse(previous.end)) / DAY;
  return days < MIN_SILENCE
    ? null
    : `${counted(Math.round(days / 7), 'semaine')} sans serveur`;
}
