import { EventCard, FicheRef, PlaceSeason } from '../../../apis/archive-api';
import { MONTHS } from '../../dates';
import { shortLabel } from '../../season-cards.service';
import { SEASON_COLORS } from '../../season-colors';

/** Under these numbers, a chart would only say « once » or « twice ». */
const MIN_ACTIVE_MONTHS = 4;
const MIN_EVENTS = 15;
const MIN_ACTIVE_SEASONS = 3;
const MIN_EVENTS_OF_SEASONS = 10;

/** What the archive tells of a month, or of a season. */
export interface ActiveMonth {
  /** « 2020-07 », « s4 » */
  id: string;
  /** « juillet 2020 », « Saison 4 » */
  label: string;
  /** « J », « S4 » */
  initial: string;
  /** The year, over its first month only. */
  year: string | null;
  events: readonly EventCard[];
  /** The essential events among them. */
  majorCount: number;
  /** The one of a season, among others. */
  color?: string;
}

/** « 2020-07 », or null when nobody knows the month of the event. */
export function monthOf({ date, datePrecision }: EventCard): string | null {
  return date && datePrecision !== 'year' && datePrecision !== 'season'
    ? date.slice(0, 7)
    : null;
}

/**
 * From the first month with an event to the last one, without skipping the empty ones: the silences are
 * part of the story. Empty when there is too little to draw.
 */
export function activityOf(events: readonly EventCard[]): ActiveMonth[] {
  const byMonth = new Map<string, EventCard[]>();
  for (const event of events) {
    const id = monthOf(event);
    if (id) {
      byMonth.set(id, [...(byMonth.get(id) ?? []), event]);
    }
  }
  const ids = [...byMonth.keys()].sort();
  const dated = [...byMonth.values()].flat().length;
  if (ids.length < MIN_ACTIVE_MONTHS || dated < MIN_EVENTS) {
    return [];
  }

  return monthsBetween(ids[0], ids[ids.length - 1]).map((id, index) => {
    const [year, month] = id.split('-');
    const name = MONTHS[Number(month) - 1];
    const ofMonth = byMonth.get(id) ?? [];
    return {
      id,
      label: `${name} ${year}`,
      initial: name.charAt(0).toUpperCase(),
      year: index === 0 || month === '01' ? year : null,
      events: ofMonth,
      majorCount: ofMonth.filter(({ level }) => level === 1).length,
    };
  });
}

/**
 * The same for what lasted several seasons, that would have too many months: a bar per season, in the order
 * given. Empty when there is too little to draw.
 */
export function activityBySeason(
  events: readonly EventCard[],
  seasons: readonly FicheRef[],
): ActiveMonth[] {
  const bars = seasons.map(({ id, name }) => {
    const ofSeason = events.filter(({ season }) => season === id);
    return {
      id,
      label: name,
      initial: shortLabel(name),
      year: null,
      events: ofSeason,
      majorCount: ofSeason.filter(({ level }) => level === 1).length,
      color: SEASON_COLORS[id as PlaceSeason],
    };
  });
  const active = bars.filter(({ events: { length } }) => length > 0);
  return active.length < MIN_ACTIVE_SEASONS ||
    events.length < MIN_EVENTS_OF_SEASONS
    ? []
    : bars;
}

function monthsBetween(first: string, last: string): string[] {
  const ids: string[] = [];
  let [year, month] = first.split('-').map(Number);
  for (let id = first; id <= last;) {
    ids.push(id);
    [year, month] = month === 12 ? [year + 1, 1] : [year, month + 1];
    id = `${year}-${String(month).padStart(2, '0')}`;
  }
  return ids;
}
