import { SEASONS } from '../../testing/archive/views';
import { withoutCardSizes, withoutSmallSummaries } from './light-view';

describe('withoutSmallSummaries', () => {
  const { season, events } = SEASONS.rich;
  const light = withoutSmallSummaries(SEASONS.rich);
  const told = light.events.filter(({ summary }) => summary);

  it('garde tous les événements, et les résumés que la page écrit', () => {
    expect(light.events.length).toBe(events.length);
    const written = events.filter(
      ({ id, level, summary }) =>
        summary && (level <= 2 || season.highlights.includes(id)),
    );
    expect(told.map(({ id }) => id)).toEqual(
      expect.arrayContaining(written.map(({ id }) => id)),
    );
  });

  it('ne garde que quelques petites histoires', () => {
    const small = told.filter(
      ({ id, level }) => level > 2 && !season.highlights.includes(id),
    );
    expect(small.length).toBe(24);
    expect(small.every(({ level }) => level === 3)).toBe(true);
  });
});

describe('withoutCardSizes', () => {
  const light = withoutCardSizes(SEASONS.rich);

  it('laisse les vignettes aux événements et aux fiches, sans les tailles', () => {
    for (const list of ['events', 'refs'] as const) {
      expect(light[list].map(({ thumb }) => thumb)).toEqual(
        SEASONS.rich[list].map(({ thumb }) => thumb),
      );
      expect(light[list].every(({ picture }) => picture === null)).toBe(true);
    }
  });

  it('garde les tailles des images de la page', () => {
    expect(light.media).toEqual(SEASONS.rich.media);
  });
});
