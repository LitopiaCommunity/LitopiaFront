import { DatePrecision, Player, SeasonId } from '../../apis/archive-api';
import { formatDate } from '../../archive/dates';
import { theWorld } from '../../archive/labels';
import { SEASON_COLORS } from '../../archive/season-colors';
import { EventTrace } from './member-view.service';

const YEAR = 365.25 * 24 * 60 * 60 * 1000;
const SEASONS = Object.keys(SEASON_COLORS) as SeasonId[];

/** What the archive tells of a player in one year. */
export interface TenureYear {
  year: number;
  eventCount: number;
  /** The season he was the most seen in; null for a year without any trace of him. */
  season: SeasonId | null;
}

/** How long a player has been in the archive, from the first trace of him to the last one. */
export interface Tenure {
  /** « 2015 », « le 25 août 2020 », « la saison 5 » when nothing dates his first one */
  since: string;
  /** « 11,6 ans », « environ 11 ans », « plus de 3 ans »; null for less than a year. */
  length: string | null;
  /** All his time was in a single season, of less than a year. */
  isOneSeason: boolean;
  /** Without skipping the silent ones. */
  years: readonly TenureYear[];
}

/** A day on which the archive saw him. */
interface Trace {
  date: string;
  precision: DatePrecision;
  season: SeasonId;
}

/** Null when no date is known. */
export function tenureOf(
  player: Pick<Player, 'seasons' | 'playedSeasons'>,
  events: readonly EventTrace[],
): Tenure | null {
  const traces = tracesOf(player, events);
  if (traces.length === 0) {
    return null;
  }
  const [first] = traces;
  const last = traces[traces.length - 1];
  const undated = undatedStart(player.seasons, traces);
  const length = lengthLabel(first, last, undated !== null);
  return {
    since: undated ? theWorld(undated, undated) : sinceLabel(first),
    length,
    isOneSeason: !length && player.seasons.length === 1,
    years: yearsOf(yearOf(first.date), yearOf(last.date), traces, events),
  };
}

/** The year with the most events. Null when there is nothing to compare. */
export function recordYear(
  events: readonly EventTrace[],
): { year: number; count: number } | null {
  const counts = new Map<number, number>();
  for (const { date } of events) {
    if (date) {
      counts.set(yearOf(date), (counts.get(yearOf(date)) ?? 0) + 1);
    }
  }
  const [record, second] = [...counts].sort(
    ([yearA, a], [yearB, b]) => b - a || yearA - yearB,
  );
  // Two years as full as each other: neither is a record
  return record && second && record[1] > second[1]
    ? { year: record[0], count: record[1] }
    : null;
}

/** His first season, when the first trace of him only comes in a later one. */
function undatedStart(
  seasons: readonly SeasonId[],
  traces: readonly Trace[],
): SeasonId | null {
  const first = SEASONS.find((season) => seasons.includes(season));
  if (!first) {
    return null;
  }
  const isLater = ({ season }: Trace) =>
    SEASONS.indexOf(season) > SEASONS.indexOf(first);
  return traces.every(isLater) ? first : null;
}

/** No more precise than the two traces. `isLonger`: he was there before the first one. */
function lengthLabel(
  first: Trace,
  last: Trace,
  isLonger: boolean,
): string | null {
  const years = (instantOf(last) - instantOf(first)) / YEAR;
  if (isLonger) {
    return yearsLabel(Math.floor(years), 'plus de ');
  }
  return first.precision === 'year' || last.precision === 'year'
    ? yearsLabel(Math.round(years), 'environ ')
    : yearsLabel(Math.round(years * 10) / 10);
}

/** The middle of the year, when nothing more is known. */
function instantOf({ date, precision }: Trace): number {
  return Date.parse(date) + (precision === 'year' ? YEAR / 2 : 0);
}

/** « 11,6 ans », « 1,5 an » : in French, the plural starts at two. */
function yearsLabel(years: number, before = ''): string | null {
  return years < 1
    ? null
    : `${before}${years.toLocaleString('fr-FR')} ${years < 2 ? 'an' : 'ans'}`;
}

function sinceLabel({ date, precision }: Trace): string {
  switch (precision) {
    case 'day':
      return `le ${formatDate(date, 'day')}`;
    case 'approx':
      return `${formatDate(date, 'month')} environ`;
    default:
      return formatDate(date, precision);
  }
}

/** In order. An event without a date of its own only has the one of its season: it tells nothing. */
function tracesOf(
  { playedSeasons }: Pick<Player, 'playedSeasons'>,
  events: readonly EventTrace[],
): Trace[] {
  const ofEvents = events
    .filter(({ datePrecision }) => datePrecision !== 'season')
    .flatMap(({ date, endDate, datePrecision, season }) => [
      { date, precision: datePrecision, season },
      { date: endDate, precision: datePrecision, season },
    ]);
  const ofSeasons = playedSeasons.flatMap(({ firstSeen, lastSeen, season }) => [
    { date: firstSeen, precision: 'day' as const, season },
    { date: lastSeen, precision: 'day' as const, season },
  ]);
  return [...ofEvents, ...ofSeasons]
    .filter((trace): trace is Trace => trace.date !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function yearsOf(
  first: number,
  last: number,
  traces: readonly Trace[],
  events: readonly EventTrace[],
): TenureYear[] {
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const year = first + index;
    return {
      year,
      eventCount: events.filter(({ date }) => date && yearOf(date) === year)
        .length,
      season: mostFrequent(
        traces
          .filter(({ date }) => yearOf(date) === year)
          .map(({ season }) => season),
      ),
    };
  });
}

function mostFrequent(seasons: readonly SeasonId[]): SeasonId | null {
  const countOf = (season: SeasonId) =>
    seasons.filter((other) => other === season).length;
  return seasons.reduce<SeasonId | null>(
    (best, season) =>
      best === null || countOf(season) > countOf(best) ? season : best,
    null,
  );
}

function yearOf(date: string): number {
  return Number(date.slice(0, 4));
}
