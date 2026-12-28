type Counts = Record<string, number>;

/** Each number at its highest: the same object when nothing went up, so that nothing is computed again. */
export function highest<T extends object>(known: T, received: Partial<T>): T {
  const knownCounts = known as Counts;
  const higher = Object.entries(received as Counts).filter(
    ([id, count]) => count > (knownCounts[id] ?? -1),
  );
  return higher.length ? { ...known, ...Object.fromEntries(higher) } : known;
}

/** The same for the Minecraft statistics: type, then identifier. */
export function highestStats(
  known: Record<string, Counts>,
  received: Record<string, Counts> = {},
): Record<string, Counts> {
  const merged = Object.entries(received).map(([type, counts]) => [
    type,
    highest(known[type] ?? {}, counts),
  ]);
  return { ...known, ...Object.fromEntries(merged) };
}
