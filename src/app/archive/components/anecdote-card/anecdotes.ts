import { EventCard } from '../../../apis/archive-api';

/** The third level holds the small stories; the fourth one, dry details. */
const LEVEL = 3;
/** In characters: a story that is told in one breath. */
const MIN_LENGTH = 50;
const MAX_LENGTH = 180;
/** Fewer would soon come back. */
const MIN_COUNT = 8;

/** The small stories of a season, that its great moments leave aside. Empty when there are too few. */
export function anecdotesOf(events: readonly EventCard[]): EventCard[] {
  const anecdotes = events.filter(
    ({ level, summary }) =>
      level === LEVEL &&
      !!summary &&
      summary.length >= MIN_LENGTH &&
      summary.length <= MAX_LENGTH,
  );
  return anecdotes.length < MIN_COUNT ? [] : anecdotes;
}

/**
 * The first one to show: always the same for a page, on the server and in the browser. Rather one that
 * quotes somebody, « je me sentais seul », and that has a picture.
 */
export function firstAnecdote(anecdotes: readonly EventCard[]): number {
  const scores = anecdotes.map(
    ({ title, thumb }) => (title.startsWith('«') ? 2 : 0) + (thumb ? 1 : 0),
  );
  return scores.indexOf(Math.max(...scores));
}

/** In disorder, each one once. */
export function shuffled<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items];
  for (let last = result.length - 1; last > 0; last--) {
    const chosen = Math.floor(random() * (last + 1));
    [result[last], result[chosen]] = [result[chosen], result[last]];
  }
  return result;
}
