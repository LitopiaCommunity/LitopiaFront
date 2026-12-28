import { EventCard } from '../../../apis/archive-api';
import { ficheDate, MONTHS } from '../../dates';
import { capitalized } from '../../french-text';

/** What hangs on the line of a timeline, one after the other: its years, or its months. */
export type TimelineUnit = 'year' | 'month';

export interface TimelineGroup {
  /** « 2020 », « 2020-07 »; « undated » for what only happened during the season. */
  id: string;
  /** « 2020 », « Juillet 2020 » */
  label: string;
  items: TimelineItem[];
}

export interface TimelineItem {
  event: EventCard;
  /** The cards go from one side of the line to the other, whatever the group. */
  side: 'left' | 'right';
}

/**
 * The events under their year or their month, in the order given. An event whose month nobody knows stays
 * with the ones around it.
 */
export function timelineGroups(
  events: readonly EventCard[],
  unit: TimelineUnit,
): TimelineGroup[] {
  const groups: TimelineGroup[] = [];
  events.forEach((event, index) => {
    const last = groups.at(-1);
    const id = groupId(event, unit, last?.id);
    if (id !== last?.id) {
      groups.push({ id, label: groupLabel(id, event), items: [] });
    }
    groups
      .at(-1)!
      .items.push({ event, side: index % 2 === 0 ? 'left' : 'right' });
  });
  return groups;
}

function groupId(
  { date, datePrecision }: EventCard,
  unit: TimelineUnit,
  previous: string | undefined,
): string {
  if (!date) {
    return 'undated';
  }
  const year = date.slice(0, 4);
  if (unit === 'year') {
    return year;
  }
  if (datePrecision === 'year' || datePrecision === 'season') {
    return previous?.startsWith(year) ? previous : year;
  }
  return date.slice(0, 7);
}

function groupLabel(id: string, event: EventCard): string {
  if (id === 'undated') {
    return ficheDate({ ...event, date: null, dateLabel: null });
  }
  const [year, month] = id.split('-');
  return month ? `${capitalized(MONTHS[Number(month) - 1])} ${year}` : year;
}
