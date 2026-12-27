import { SEASONS } from '../../testing/archive/views';
import { EventCard } from '../apis/archive-api';
import { timelineOpening, undatedLast } from './timeline';

const [model] = SEASONS.rich.events;
const event = (id: string, level: 1 | 2 | 3 | 4): EventCard => ({
  ...model,
  id,
  level,
});

describe('l’ouverture d’une chronologie', () => {
  const minor = Array.from({ length: 20 }, (_, i) => event(`mineur-${i}`, 3));
  const major = event('majeur', 1);

  it('s’ouvre sur « Détaillé » quand il ajoute quelque chose aux grands moments', () => {
    const events = [major, event('important', 2), ...minor];

    expect(timelineOpening(events, [major])).toEqual({
      timeline: events,
      hasLevels: true,
      firstLevel: 'detaille',
      maxEvents: Infinity,
    });
  });

  it('s’ouvre sinon sur les premiers de « Tout »', () => {
    const { firstLevel, maxEvents } = timelineOpening(
      [major, ...minor],
      [major],
    );

    expect(firstLevel).toBe('tout');
    expect(maxEvents).toBe(12);
  });

  it('est vide quand elle répéterait les grands moments', () => {
    expect(timelineOpening([major], [major]).timeline).toEqual([]);
  });

  it('met à la fin ce qui n’a pas de date', () => {
    const undated = { ...major, date: null };
    expect(undatedLast([undated, minor[0]])).toEqual([minor[0], undated]);
  });
});
