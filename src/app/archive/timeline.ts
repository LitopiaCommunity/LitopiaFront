import { EventCard } from '../apis/archive-api';
import { isShownAt, Level } from './level';

/** Up to this number of events, they are all shown, without a choice of level. */
const FEW_EVENTS = 10;
/** When a timeline opens on all the events, it only shows the first ones. */
const MAX_FIRST_EVENTS = 12;

/** What only happened « Pendant la saison » does not come before its opening. */
export function undatedLast(events: readonly EventCard[]): EventCard[] {
  return [
    ...events.filter(({ date }) => date),
    ...events.filter(({ date }) => !date),
  ];
}

/** What a timeline shows at first, under the great moments of the page. */
export interface TimelineOpening {
  /** Empty when it would only repeat the moments. */
  timeline: readonly EventCard[];
  hasLevels: boolean;
  firstLevel: Level;
  maxEvents: number;
}

/** « Détaillé » must show more than the moments: the timeline otherwise opens on « Tout ». */
export function timelineOpening(
  events: readonly EventCard[],
  moments: readonly EventCard[],
): TimelineOpening {
  const isDetailUseful = events.some(
    (event) => isShownAt('detaille', event) && !moments.includes(event),
  );
  return {
    timeline: events.length > moments.length ? events : [],
    hasLevels: events.length > FEW_EVENTS,
    firstLevel: isDetailUseful ? 'detaille' : 'tout',
    maxEvents: isDetailUseful ? Infinity : MAX_FIRST_EVENTS,
  };
}
