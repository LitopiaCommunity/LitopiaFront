import { FicheRef, Player, SeasonId } from '../../apis/archive-api';
import { formatDate } from '../../archive/dates';
import { formatNumber } from '../../archive/french-text';
import { RefTable, refsOf } from '../../archive/refs';
import { EventTrace } from './member-view.service';

/** A season of a player, all his accounts together. */
export interface PlayedSeasonRow {
  season: FicheRef;
  eventCount: number;
  /** Null when no save of the world tells it. */
  hours: number | null;
  firstSeen: string | null;
  lastSeen: string | null;
}

/** All his seasons, in order. */
export function playedSeasonRows(
  { seasons, playedSeasons }: Player,
  refs: RefTable,
  events: readonly EventTrace[],
): PlayedSeasonRow[] {
  return refsOf(seasons, refs).map((season) => {
    const played = playedSeasons.filter((entry) => entry.season === season.id);
    const hours = known(played.map(({ playtimeHours }) => playtimeHours));
    return {
      season,
      eventCount: events.filter((event) => event.season === season.id).length,
      hours: hours.length > 0 ? hours.reduce((sum, time) => sum + time) : null,
      firstSeen:
        known(played.map(({ firstSeen }) => firstSeen)).sort()[0] ?? null,
      lastSeen:
        known(played.map(({ lastSeen }) => lastSeen))
          .sort()
          .at(-1) ?? null,
    };
  });
}

/** Whether more is known than his presence. */
export function hasDetails({ hours, firstSeen }: PlayedSeasonRow): boolean {
  return hours !== null || firstSeen !== null;
}

/** Whether a chart has something to compare: events, and at least two seasons that tell something. */
export function hasSeasonChart(rows: readonly PlayedSeasonRow[]): boolean {
  const telling = rows.filter((row) => row.eventCount > 0 || hasDetails(row));
  return telling.length > 1 && rows.some(({ eventCount }) => eventCount > 0);
}

/** Zero for less than an hour: it is not worth a large number. */
export function totalHours(rows: readonly PlayedSeasonRow[]): number {
  const total = rows.reduce((sum, { hours }) => sum + (hours ?? 0), 0);
  return total < 1 ? 0 : Math.round(total);
}

/** Where he played the most, or else the last one: it gives its colour to the page. */
export function mainSeason(rows: readonly PlayedSeasonRow[]): SeasonId | null {
  const row = rows.reduce<PlayedSeasonRow | undefined>(
    (best, next) => ((next.hours ?? 0) >= (best?.hours ?? 0) ? next : best),
    undefined,
  );
  return (row?.season.id as SeasonId | undefined) ?? null;
}

/** « 591 h », « moins d’une heure » */
export function hoursLabel(hours: number): string {
  return hours < 1
    ? 'moins d’une heure'
    : `${formatNumber(Math.round(hours))} h`;
}

/** « du 25 août 2020 au 12 mars 2021 », « le 26 juillet 2018 » */
export function presenceLabel({
  firstSeen,
  lastSeen,
}: PlayedSeasonRow): string | null {
  if (!firstSeen || !lastSeen) {
    return null;
  }
  const first = formatDate(firstSeen, 'day');
  return firstSeen === lastSeen
    ? `le ${first}`
    : `du ${first} au ${formatDate(lastSeen, 'day')}`;
}

function known<Value>(values: readonly (Value | null)[]): Value[] {
  return values.filter((value) => value !== null);
}
