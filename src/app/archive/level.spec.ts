import { SEASONS } from '../../testing/archive/views';
import { countAt, isShownAt } from './level';

describe('les niveaux de détail', () => {
  const { events, levelCounts } = SEASONS.rich;

  it('montre de plus en plus d’événements', () => {
    const shown = (level: Parameters<typeof isShownAt>[0]) =>
      events.filter((event) => isShownAt(level, event));

    expect(shown('essentiel').every((event) => event.level === 1)).toBe(true);
    expect(shown('detaille').some((event) => event.level === 2)).toBe(true);
    expect(shown('detaille').some((event) => event.level === 3)).toBe(false);
    expect(shown('tout')).toEqual(events);
  });

  it('compte comme la vue', () => {
    expect(countAt('detaille', levelCounts)).toBe(
      events.filter((event) => isShownAt('detaille', event)).length,
    );
    expect(countAt('tout', levelCounts)).toBe(events.length);
  });
});
