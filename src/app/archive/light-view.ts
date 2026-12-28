import { EventCard, FicheRef } from '../apis/archive-api';
import { eventRef, refTable } from './refs';

/** The page of a group, or of a season. */
interface ViewWithEvents {
  events: EventCard[];
  refs: FicheRef[];
}

/**
 * The cards of the events and the table of the fiches say the same thing twice. The server hands the view
 * over inside the page: for a group with 160 events, one of the two is a tenth of its weight.
 */
export function lightened<View extends ViewWithEvents>(view: View): View {
  const events = new Set(view.events.map(({ id }) => id));
  return { ...view, refs: view.refs.filter(({ id }) => !events.has(id)) };
}

/** The view with all its fiches again: those of its events come from their cards. */
export function completed<View extends ViewWithEvents>(view: View): View {
  const refs = refTable(view.refs);
  return {
    ...view,
    refs: [
      ...view.refs,
      ...view.events.map((event) => ({
        ...eventRef(event),
        seasonName: refs.get(event.season)?.name ?? null,
      })),
    ],
  };
}
