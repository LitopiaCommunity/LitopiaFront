import {
  EventCard,
  GroupPage,
  GroupTimelineEntry,
  SeasonId,
} from '../../../apis/archive-api';
import { ficheDate, formatDate, machineDate } from '../../../archive/dates';
import { RefTable } from '../../../archive/refs';
import { printed } from '../group-text';

/** The last priority of the archive: only « Tout » shows it. */
const DETAIL = 4;

/** One line of the timeline: an event, or a step of the group that has no fiche of its own. */
export interface TimelineStep {
  id: string;
  season: SeasonId;
  date: string;
  machineDate: string | null;
  title: string;
  /** Only for a step: an event has its fiche to tell more. */
  text: string | null;
  /** The event itself, or the one that the step belongs to. */
  event: EventCard | null;
  level: number;
}

/**
 * All the events of the group, and the steps of its own timeline, by date. A step of the very day
 * of its event is left out: the event already tells it.
 */
export function groupTimeline(
  { group, events }: GroupPage,
  refs: RefTable,
): TimelineStep[] {
  const steps = group.timeline.flatMap((entry, index) => {
    const event = events.find(({ id }) => id === entry.event) ?? null;
    return event && event.date === entry.date
      ? []
      : [
          {
            step: stepOf(entry, index, event),
            // Without a date, at the opening of its season
            sortDate: entry.date ?? refs.get(entry.season)?.date ?? '',
          },
        ];
  });
  return [
    ...events.map((event) => ({
      step: eventStep(event),
      sortDate: event.sortDate,
    })),
    ...steps,
  ]
    .sort((a, b) => (a.sortDate < b.sortDate ? -1 : +(a.sortDate > b.sortDate)))
    .map(({ step }) => step);
}

/** The number of steps of each priority, as the choice of level wants them. */
export function levelCountsOf(
  steps: readonly TimelineStep[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const { level } of steps) {
    counts[level] = (counts[level] ?? 0) + 1;
  }
  return counts;
}

function eventStep(event: EventCard): TimelineStep {
  return {
    id: event.id,
    season: event.season,
    date: printed(ficheDate(event)),
    machineDate: machineDate(event.date, event.datePrecision),
    title: printed(event.title),
    text: null,
    event,
    level: event.level,
  };
}

function stepOf(
  entry: GroupTimelineEntry,
  index: number,
  event: EventCard | null,
): TimelineStep {
  return {
    id: `etape-${index}`,
    season: entry.season,
    date: printed(
      entry.date
        ? formatDate(entry.date, entry.precision)
        : 'Pendant la saison',
    ),
    machineDate: machineDate(entry.date, entry.precision),
    title: printed(entry.title),
    text: entry.text ? printed(entry.text) : null,
    event,
    level: DETAIL,
  };
}
