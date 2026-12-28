import { TimelineEvent } from '../../apis/archive-api';
import { LISTS } from '../../../testing/archive/views';
import {
  CARD_WIDTH,
  dated,
  DatedEvent,
  detailAt,
  greatFirst,
  LARGE_CARD_WIDTH,
  levelAt,
  place,
  placeLanes,
  placeMilestones,
} from './timeline-layout';
import { dateOf, dayOf } from './time-view';

const [model] = LISTS.timeline.events;
const START = dayOf('2020-01-01');
const ROOM = { top: 0, height: 200, name: '' };
const textWidth = (text: string) => text.length * 7;

/** Days after the start, then levels. */
function eventsAt(...places: [day: number, level: number][]): DatedEvent[] {
  return places.map(([day, level], index) =>
    dated({
      ...model,
      id: `e${index}`,
      title: `Événement ${index}`,
      level: level as TimelineEvent['level'],
      sortDate: dateOf(START + day),
    }),
  );
}

describe('les niveaux de détail', () => {
  it('passe des blocs aux titres, puis aux cartes', () => {
    expect([0.3, 1, 10].map(detailAt)).toEqual(['dots', 'titles', 'cards']);
  });

  it('ne montre les petites histoires que de près, sauf aux premiers niveaux', () => {
    expect(levelAt(0.3, 4)).toBe(3);
    expect(levelAt(2, 4)).toBe(4);
    expect(levelAt(10, 2)).toBe(2);
  });
});

describe('place', () => {
  it('ne met jamais un événement sur un autre', () => {
    const events = eventsAt(
      ...Array.from({ length: 80 }, (_, index): [number, number] => [
        (index * 37) % 60,
        1 + (index % 4),
      ]),
    );
    for (const scale of [0.3, 1, 5]) {
      const { items, crowds } = place(events, scale, START, ROOM, textWidth);
      for (const one of items) {
        const over = items.filter(
          (other) =>
            other !== one &&
            other.x < one.x + one.width &&
            one.x < other.x + other.width &&
            other.y < one.y + one.height &&
            one.y < other.y + other.height,
        );
        expect(over).toEqual([]);
      }
      const hidden = crowds.reduce((sum, { count }) => sum + count, 0);
      expect(items.length + hidden).toBe(80);
      expect(hidden).toBeGreaterThan(0);
    }
  });

  it('donne les premières rangées aux grands événements', () => {
    const events = eventsAt([0, 4], [0, 3], [0, 2]);
    const { items } = place(greatFirst(events), 0.3, START, ROOM, textWidth);
    expect(items.map(({ event }) => event.level)).toEqual([2, 3, 4]);
    expect(items[0].y).toBeLessThan(items[2].y);
  });

  it('montre toujours l’événement choisi, même au milieu d’une foule', () => {
    const events = greatFirst(
      eventsAt(
        ...Array.from({ length: 40 }, (_, index): [number, number] => [
          index % 3,
          index < 39 ? 2 : 4,
        ]),
      ),
    );
    const shown = (chosen: string | null) =>
      place(events, 1, START, ROOM, textWidth, chosen).items.map(
        ({ event }) => event.id,
      );
    expect(shown(null)).not.toContain('e39');
    expect(shown('e39')).toContain('e39');
    // One that is already there does not move the others
    expect(shown('e0')).toEqual(shown(null));
  });

  it('fait d’un moment essentiel une grande carte, s’il a la place', () => {
    const events = eventsAt([0, 1]);
    const [large] = place(events, 5, START, ROOM, textWidth).items;
    expect([large.isLarge, large.width]).toEqual([true, LARGE_CARD_WIDTH]);
    const row = { ...ROOM, height: 70 };
    const [small] = place(events, 5, START, row, textWidth).items;
    expect([small.isLarge, small.width]).toEqual([false, CARD_WIDTH]);
  });
});

describe('placeMilestones', () => {
  it('écrit les titres sur quelques lignes, et tait les autres', () => {
    const events = eventsAt([0, 1], [1, 1], [2, 1], [3, 1]);
    const whole = { from: START, to: START + 3000 };
    const lines = (count: number) =>
      placeMilestones(events, 1, whole, count, textWidth).map(
        ({ line }) => line,
      );
    expect(lines(3)).toEqual([0, 1, 2, null]);
    expect(lines(4)).toEqual([0, 1, 2, 3]);
  });

  it('retient le dernier titre dans la fenêtre', () => {
    const [last] = placeMilestones(
      eventsAt([95, 1]),
      1,
      { from: START, to: START + 100 },
      3,
      textWidth,
    );
    expect(last.x + last.shift + textWidth('Événement 0')).toBeLessThan(100);
  });
});

describe('placeLanes', () => {
  const lanes = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      id: String(index),
      label: '',
      events: [],
    }));

  it('partage la hauteur, puis laisse défiler', () => {
    expect(placeLanes(lanes(5), 400, 'dots').at(-1)).toMatchObject({
      top: 320,
      height: 80,
    });
    const last = placeLanes(lanes(100), 400, 'dots').at(-1)!;
    expect(last.top).toBeGreaterThan(400);
  });
});
