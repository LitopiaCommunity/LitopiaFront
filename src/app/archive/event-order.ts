import { EventCard } from '../apis/archive-api';

/** What only happened « Pendant la saison » does not come before its opening. */
export function undatedLast(events: readonly EventCard[]): EventCard[] {
  return [
    ...events.filter(({ date }) => date),
    ...events.filter(({ date }) => !date),
  ];
}
