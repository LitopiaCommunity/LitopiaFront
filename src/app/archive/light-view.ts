import { EventCard, FicheRef, SeasonPage } from '../apis/archive-api';
import {
  closestAnecdotes,
  todayInFrance,
} from './components/anecdote-card/anecdotes';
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

/**
 * For the page of the server only: its cards and its previews show the thumbnails, and the sizes of a picture
 * weigh more than its event. The media keep theirs. An image without its sizes shows its thumbnail.
 */
export function withoutCardSizes<View extends ViewWithEvents>(
  view: View,
): View {
  return {
    ...view,
    events: view.events.map((event) => ({ ...event, picture: null })),
    refs: view.refs.map((ref) => ({ ...ref, picture: null })),
  };
}

/** The last priority whose summaries the page of a season writes. */
const LAST_TOLD = 2;
/** Enough small stories for a visitor who asks for another one several times. */
const MAX_ANECDOTES = 24;

/**
 * For the page of the server only: the summaries that it does not write stay out of it. A season has up to
 * 200 events, and the small ones only show theirs in a preview: its timeline then asks for them.
 */
export function withoutSmallSummaries(view: SeasonPage): SeasonPage {
  const { highlights } = view.season;
  const anecdotes = closestAnecdotes(
    view.events,
    todayInFrance(),
    MAX_ANECDOTES,
  );
  return {
    ...view,
    events: view.events.map((event) =>
      event.level <= LAST_TOLD ||
      highlights.includes(event.id) ||
      anecdotes.includes(event)
        ? event
        : { ...event, summary: null },
    ),
  };
}
