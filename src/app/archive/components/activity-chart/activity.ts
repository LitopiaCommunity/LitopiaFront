import { EventCard } from '../../../apis/archive-api';
import { MONTHS } from '../../dates';

/** Under these numbers, a chart would only say « once » or « twice ». */
const MIN_ACTIVE_MONTHS = 4;
const MIN_EVENTS = 15;

/** What the archive tells of a month. */
export interface ActiveMonth {
  /** « 2020-07 » */
  id: string;
  /** « juillet 2020 » */
  label: string;
  /** « J » */
  initial: string;
  /** The year, over its first month only. */
  year: string | null;
  events: readonly EventCard[];
  /** The essential events among them. */
  majorCount: number;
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
