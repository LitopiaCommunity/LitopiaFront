import { LISTS } from '../../../testing/archive/views';
import { acceptedSeason } from './accepted-season';

const seasonOf = (date: string) => acceptedSeason(date, LISTS.worlds)?.id;

describe('la saison d’acceptation', () => {
  it('est celle qui était ouverte ce jour-là', () => {
    expect(seasonOf('2020-08-25T13:16:31.000Z')).toBe('s4');
    expect(seasonOf('2026-12-01T10:00:00.000Z')).toBe('ultime');
  });

  it('est celle qui ouvre dans les sept jours', () => {
    expect(seasonOf('2024-06-25T10:00:00.000Z')).toBe('s8');
    expect(seasonOf('2024-06-15T10:00:00.000Z')).toBe('s7');
  });

  it('reste inconnue entre deux saisons', () => {
    expect(seasonOf('2020-02-20T10:00:00.000Z')).toBeUndefined();
    // Kraftopia is not a season of Litopia
    expect(seasonOf('2016-12-20T10:00:00.000Z')).toBeUndefined();
  });
});
