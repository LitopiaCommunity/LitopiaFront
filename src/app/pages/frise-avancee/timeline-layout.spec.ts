import { TimelineEvent } from '../../apis/archive-api';
import { LISTS } from '../../../testing/archive/views';
import {
  dated,
  DatedEvent,
  detailAt,
  greatFirst,
  levelAt,
  place,
  placeMilestones,
  TextWidths,
  TITLE_START,
} from './timeline-layout';
import { dateOf, dayOf } from './time-view';

const [model] = LISTS.timeline.events;
const START = dayOf('2020-01-01');
const ROOM = { top: 0, height: 200 };
const textWidth = (text: string) => text.length * 7;
const WIDTHS: TextWidths = {
  titles: textWidth,
  dates: textWidth,
  date: textWidth,
  milestone: textWidth,
};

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
  it('passe des blocs aux titres, puis ajoute les dates', () => {
    expect([0.3, 1, 10].map(detailAt)).toEqual(['dots', 'titles', 'dates']);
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
    for (const scale of [0.3, 1, 8]) {
      const { items, crowds } = place(events, scale, START, ROOM, WIDTHS);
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

  it('donne les premières lignes aux grands événements', () => {
    const events = eventsAt([0, 4], [0, 3], [0, 2]);
    const { items } = place(greatFirst(events), 0.3, START, ROOM, WIDTHS);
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
      place(events, 1, START, ROOM, WIDTHS, chosen).items.map(
        ({ event }) => event.id,
      );
    expect(shown(null)).not.toContain('e39');
    expect(shown('e39')).toContain('e39');
    // One that is already there does not move the others
    expect(shown('e0')).toEqual(shown(null));
  });

  it('garde un titre entier de près, et la place de sa date', () => {
    const [short, long] = eventsAt([0, 2], [100, 2]);
    long.event.title = 'x'.repeat(50);
    short.date = 'du 28 juin au 3 juillet 2020';
    const widthsAt = (scale: number) =>
      place([short, long], scale, START, ROOM, WIDTHS).items.map(
        ({ width }) => width - TITLE_START,
      );
    expect(widthsAt(1)[0]).toBeLessThan(textWidth(short.date));
    expect(widthsAt(1)[1]).toBeLessThan(textWidth(long.event.title));
    expect(widthsAt(8)[0]).toBeGreaterThan(textWidth(short.date));
    expect(widthsAt(8)[1]).toBeGreaterThan(textWidth(long.event.title));
  });

  it('agrandit les blocs quand la fenêtre est haute', () => {
    const events = eventsAt([0, 2], [0, 2]);
    const linesIn = (height: number) => {
      const room = { top: 0, height };
      const { items } = place(events, 0.3, START, room, WIDTHS);
      return items[1].y - items[0].y;
    };
    expect(linesIn(300)).toBe(14);
    expect(linesIn(600)).toBe(20);
    expect(linesIn(5000)).toBe(22);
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
