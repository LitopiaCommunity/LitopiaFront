import { EventCard } from '../apis/archive-api';

/** How much of the story to show. The value is the one of ?niveau= in the address. */
export type Level = 'essentiel' | 'detaille' | 'tout';

interface LevelChoice {
  level: Level;
  label: string;
  /** The events of the archive go from 1 (major) to 4 (detail). */
  lastPriority: number;
}

export const LEVELS: readonly LevelChoice[] = [
  { level: 'essentiel', label: 'Essentiel', lastPriority: 1 },
  { level: 'detaille', label: 'Détaillé', lastPriority: 2 },
  { level: 'tout', label: 'Tout', lastPriority: 4 },
];

export function isShownAt(level: Level, event: EventCard): boolean {
  return event.level <= choiceOf(level).lastPriority;
}

/** From the levelCounts of a view: the number of events of each priority. */
export function countAt(
  level: Level,
  countByPriority: Record<string, number>,
): number {
  const { lastPriority } = choiceOf(level);
  return Object.entries(countByPriority)
    .filter(([priority]) => Number(priority) <= lastPriority)
    .reduce((total, [, count]) => total + count, 0);
}

/** The number of items of each priority, as the levelCounts of a season. */
export function levelCountsOf(
  items: readonly { level: number }[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const { level } of items) {
    counts[level] = (counts[level] ?? 0) + 1;
  }
  return counts;
}

function choiceOf(level: Level): LevelChoice {
  return LEVELS.find((choice) => choice.level === level) ?? LEVELS[0];
}
