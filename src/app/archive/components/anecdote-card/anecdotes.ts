import { EventCard } from '../../../apis/archive-api';

/** The third level holds the small stories; the fourth one, dry details. */
const LEVEL = 3;
/** In characters: a story that is told in one breath. */
const MIN_LENGTH = 50;
const MAX_LENGTH = 180;
/** Fewer would soon come back. */
const MIN_COUNT = 5;
/** In days, before or after: close enough to say that it happened at this time of the year. */
const SAME_WEEK = 3;
const DAY = 24 * 60 * 60 * 1000;

/**
 * The small stories of a season, that its great moments leave aside: an event told twice on a page would
 * be a repetition. Empty when there are too few.
 */
export function anecdotesOf(
  events: readonly EventCard[],
  moments: readonly EventCard[],
): EventCard[] {
  const anecdotes = events.filter(
    (event) =>
      event.level === LEVEL &&
      !!event.summary &&
      event.summary.length >= MIN_LENGTH &&
      event.summary.length <= MAX_LENGTH &&
      !moments.includes(event),
  );
  return anecdotes.length < MIN_COUNT ? [] : anecdotes;
}

/**
 * The first one to show: what happened on this day of the year, or in this week, or else one that changes
 * every day; rather with a picture. The server and the browser find the same one. Never the picture that opens the page: the
 * visitor has just seen it.
 */
export function anecdoteOfTheDay(
  anecdotes: readonly EventCard[],
  today: string,
  seenThumb?: string | null,
): EventCard {
  const unseen = anecdotes.filter(({ thumb }) => !thumb || thumb !== seenThumb);
  const candidates = unseen.length > 0 ? unseen : anecdotes;
  const [closest] = picturedFirst(
    candidates
      .filter((event) => daysFrom(event, today) <= SAME_WEEK)
      .sort((a, b) => daysFrom(a, today) - daysFrom(b, today)),
  );
  const others = candidates.some(({ thumb }) => thumb)
    ? candidates.filter(({ thumb }) => thumb)
    : candidates;
  return closest ?? ofTheDay(others, today)!;
}

/** « Ce jour-là » when it is its anniversary, « Le saviez-vous ? » the other days. */
export function anecdoteLabel(event: EventCard, today: string): string {
  const distance = daysFrom(event, today);
  if (distance > SAME_WEEK) {
    return 'Le saviez-vous ?';
  }
  return distance === 0 ? 'Ce jour-là' : 'Cette semaine-là';
}

/** « 2026-12-27 », for the players: the server lives in another time zone. */
export function todayInFrance(now = new Date()): string {
  // Canada writes its dates like that
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function picturedFirst(events: readonly EventCard[]): EventCard[] {
  return [
    ...events.filter(({ thumb }) => thumb),
    ...events.filter(({ thumb }) => !thumb),
  ];
}

/** One of them, another one every day: the server and the browser find the same. */
export function ofTheDay<T>(
  items: readonly T[],
  today = todayInFrance(),
): T | undefined {
  return items[(dayNumber(today) / DAY) % items.length];
}

/** How far the event is from this day of the year, whatever the year. Infinite without an exact day. */
function daysFrom({ date, datePrecision }: EventCard, today: string): number {
  if (!date || datePrecision !== 'day') {
    return Infinity;
  }
  // In the same leap year, that has every day
  const inYear = (day: string) => dayNumber(`2024${day.slice(4)}`);
  const days = Math.abs(inYear(date) - inYear(today)) / DAY;
  return Math.min(days, 366 - days);
}

function dayNumber(day: string): number {
  return Date.parse(`${day}T00:00:00Z`);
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
