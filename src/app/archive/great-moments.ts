import { EventCard } from '../apis/archive-api';

const MAX_MOMENTS = 4;
const ESSENTIAL = 1;
/** Essential, or important. */
const LAST_LEVEL = 2;

/**
 * The few events of a player or a group that are worth a large picture, by date. They are taken from as
 * many seasons as possible, from the first one to the last one, so that they tell a whole life. All essential,
 * when enough of those have a picture.
 */
export function greatMoments(events: readonly EventCard[]): EventCard[] {
  const essentials = events.filter(
    ({ level, thumb }) => level === ESSENTIAL && thumb,
  );
  const lastLevel = essentials.length < MAX_MOMENTS ? LAST_LEVEL : ESSENTIAL;
  const candidates = events
    .filter(({ level }) => level <= lastLevel)
    .sort((a, b) => rank(a) - rank(b));
  const bestOfSeasons = candidates.filter(
    ({ season }, index) =>
      candidates.findIndex((event) => event.season === season) === index,
  );
  const pictured = bestOfSeasons.filter(({ thumb }) => thumb);
  const spread = spreadOut(
    byDate(pictured.length < MAX_MOMENTS ? bestOfSeasons : pictured, events),
  );
  // A Set, because the first ones are also among the candidates
  const chosen = [...new Set([...spread, ...candidates])];
  return byDate(chosen.slice(0, MAX_MOMENTS), events);
}

/** With a picture first, then the most important. */
function rank({ thumb, level }: EventCard): number {
  return (thumb ? 0 : LAST_LEVEL) + level;
}

/** The events of a view are already in order. */
function byDate(
  chosen: readonly EventCard[],
  events: readonly EventCard[],
): EventCard[] {
  return events.filter((event) => chosen.includes(event));
}

/** The first, the last, and those at equal distance between them. */
function spreadOut(events: readonly EventCard[]): EventCard[] {
  const step = (events.length - 1) / (MAX_MOMENTS - 1);
  return events.length <= MAX_MOMENTS
    ? [...events]
    : Array.from(
        { length: MAX_MOMENTS },
        (_, index) => events[Math.round(index * step)],
      );
}
