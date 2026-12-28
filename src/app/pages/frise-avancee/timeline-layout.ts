import { TimelineEvent } from '../../apis/archive-api';
import { ficheDate } from '../../archive/dates';
import { Day, dayOf, Period } from './time-view';

/** How an event is drawn: a block, a block with its title, or with its title and its date. */
export type Detail = 'dots' | 'titles' | 'dates';

/** From this number of pixels per day. */
const TITLES_FROM = 0.55;
const DATES_FROM = 6;
/** Closer than that, the small stories of the last level come too. */
const DETAILS_FROM = 1.4;

export function detailAt(scale: number): Detail {
  if (scale >= DATES_FROM) {
    return 'dates';
  }
  return scale >= TITLES_FROM ? 'titles' : 'dots';
}

/** The last level to draw. The visitor who asks for one of the first three has all of it at any distance. */
export function levelAt(scale: number, wanted: number): number {
  return wanted < 4 || scale >= DETAILS_FROM ? wanted : 3;
}

/** An event with its day and its date in words, computed once. */
export interface DatedEvent {
  event: TimelineEvent;
  day: Day;
  date: string;
}

/** What only happened « during the season » stands at its opening. */
export function dated(event: TimelineEvent): DatedEvent {
  return { event, day: dayOf(event.sortDate), date: ficheDate(event) };
}

export function byTime(
  one: Pick<DatedEvent, 'day' | 'event'>,
  other: Pick<DatedEvent, 'day' | 'event'>,
): number {
  return (
    one.day - other.day ||
    one.event.level - other.event.level ||
    one.event.id.localeCompare(other.event.id)
  );
}

/** In pixels, the space above included. */
export const LINE_HEIGHT: Record<Detail, number> = {
  dots: 14,
  titles: 25,
  dates: 46,
};
/** On a tall window, the blocks grow until this number of lines fills it. */
const DOT_LINES = 30;
const MAX_GROWTH = 1.6;
const DOT_WIDTH = 12;
export const MAX_TITLE_WIDTH = { titles: 270, dates: 400 };
/** The block of an event, and the room beside it. */
export const TITLE_START = 20;
/** After a title, inside its plate. */
const TITLE_END = 7;
const GAP: Record<Detail, number> = { dots: 2, titles: 5, dates: 7 };

/** The width of a text on the screen. */
export type TextWidth = (text: string) => number;

/** The width of the titles, by what is drawn of an event, of its date, and of the great moments. */
export interface TextWidths {
  titles: TextWidth;
  dates: TextWidth;
  date: TextWidth;
  milestone: TextWidth;
}

export interface Placed extends DatedEvent {
  /** Another one when it is drawn in another way. */
  key: string;
  detail: Detail;
  /** From the first day of the story. */
  x: number;
  /** From the top of the drawing. */
  y: number;
  width: number;
  height: number;
  /** 1, or more for a block on a tall window. */
  growth: number;
}

/** Events that found no room: « +4 ». */
export interface Crowd {
  x: number;
  y: number;
  count: number;
  /** Where to look closer. */
  day: Day;
}

export interface Placement {
  items: Placed[];
  crowds: Crowd[];
}

export interface Room {
  top: number;
  height: number;
}

/** The events that would be on top of each other are counted together over this width. */
const CROWD_WIDTH = 60;

/** The order in which the events take their places. */
export function greatFirst(events: readonly DatedEvent[]): DatedEvent[] {
  return [...events].sort(
    (one, other) => one.event.level - other.event.level || byTime(one, other),
  );
}

/**
 * Puts the events one under the other, without any of them over another one. The first ones take the first
 * lines: see greatFirst(). Those that find no room are only counted, but never the one that is `chosen`.
 */
export function place(
  events: readonly DatedEvent[],
  scale: number,
  start: Day,
  room: Room,
  widths: TextWidths,
  chosen: string | null = null,
): Placement {
  const placement = placeInOrder(events, scale, start, room, widths);
  const isChosen = ({ event }: DatedEvent) => event.id === chosen;
  const hidden = chosen !== null && events.find(isChosen);
  if (!hidden || placement.items.some(isChosen)) {
    return placement;
  }
  // Only then: an event that has its place must not move when one clicks on it
  const others = events.filter((one) => one !== hidden);
  return placeInOrder([hidden, ...others], scale, start, room, widths);
}

function placeInOrder(
  events: readonly DatedEvent[],
  scale: number,
  start: Day,
  room: Room,
  widths: TextWidths,
): Placement {
  const detail = detailAt(scale);
  const growth = detail === 'dots' ? growthIn(room.height) : 1;
  const lineHeight = Math.floor(LINE_HEIGHT[detail] * growth);
  const gap = GAP[detail];
  const lineCount = Math.max(1, Math.floor(room.height / lineHeight));
  const lines = Array.from({ length: lineCount }, () => new Line());
  const items: Placed[] = [];
  const crowds = new Map<number, Crowd>();

  for (const dated of events) {
    const { event, day } = dated;
    const x = (day - start) * scale;
    const width = widthOf(dated, detail, widths) * growth;
    const line = lines.findIndex((one) => one.isFree(x - gap, x + width + gap));
    if (line < 0) {
      const part = Math.floor(x / CROWD_WIDTH);
      const crowd = crowds.get(part);
      if (crowd) {
        crowd.count++;
      } else {
        const y = room.top + lineCount * lineHeight - 2;
        crowds.set(part, { x, y, count: 1, day });
      }
      continue;
    }
    lines[line].take(x, x + width);
    items.push({
      ...dated,
      key: `${event.id}/${detail}`,
      detail,
      x,
      y: room.top + line * lineHeight,
      width,
      height: lineHeight - gap,
      growth,
    });
  }
  return { items, crowds: spaced([...crowds.values()]) };
}

function growthIn(height: number): number {
  const growth = height / DOT_LINES / LINE_HEIGHT.dots;
  return Math.min(MAX_GROWTH, Math.max(1, growth));
}

/** The room of « +12 », in pixels. */
const CROWD_ROOM = 32;

/** Two counts that would touch move apart. */
function spaced(crowds: readonly Crowd[]): Crowd[] {
  let taken = -Infinity;
  return [...crowds]
    .sort((one, other) => one.x - other.x)
    .map((crowd) => {
      const x = Math.max(crowd.x, taken);
      taken = x + CROWD_ROOM;
      return { ...crowd, x };
    });
}

/** What is taken in a line, from left to right. */
class Line {
  private readonly starts: number[] = [];
  private readonly ends: number[] = [];

  isFree(from: number, to: number): boolean {
    const next = this.rankOf(from);
    return (
      (next === 0 || this.ends[next - 1] <= from) &&
      (next === this.starts.length || this.starts[next] >= to)
    );
  }

  take(from: number, to: number) {
    const rank = this.rankOf(from);
    this.starts.splice(rank, 0, from);
    this.ends.splice(rank, 0, to);
  }

  /** Of the first one that starts after `x`. */
  private rankOf(x: number): number {
    let low = 0;
    let high = this.starts.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this.starts[middle] <= x) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    return low;
  }
}

function widthOf(
  { event, date }: DatedEvent,
  detail: Detail,
  widths: TextWidths,
): number {
  if (detail === 'dots') {
    return DOT_WIDTH;
  }
  const title = widths[detail](event.title);
  const text = detail === 'dates' ? Math.max(title, widths.date(date)) : title;
  return (
    TITLE_START + Math.min(MAX_TITLE_WIDTH[detail], Math.ceil(text)) + TITLE_END
  );
}

// ---------- the great moments, on their own line ----------

export interface Milestone extends DatedEvent {
  x: number;
  /** The line of its title, null when it finds no room. */
  line: number | null;
  /** From the moment to the start of its title: the last ones do not go beyond the end of the story. */
  shift: number;
}

/** In pixels: from far away, a long title would leave no room to the others. */
export function milestoneWidthAt(scale: number): number {
  return detailAt(scale) === 'dots' ? 330 : 520;
}

/** The great moments keep their title at any distance, on a few lines. */
export function placeMilestones(
  events: readonly DatedEvent[],
  scale: number,
  whole: Period,
  lineCount: number,
  textWidth: TextWidth,
): Milestone[] {
  const end = (whole.to - whole.from) * scale;
  const maxWidth = milestoneWidthAt(scale);
  const ends = Array.from({ length: lineCount }, () => -Infinity);
  return events.map((dated) => {
    const { event, day } = dated;
    const x = (day - whole.from) * scale;
    const width = Math.min(maxWidth, textWidth(event.title)) + 16;
    const from = Math.min(x, end - width);
    const line = ends.findIndex((taken) => taken <= from);
    if (line >= 0) {
      ends[line] = from + width;
    }
    return {
      ...dated,
      x,
      line: line < 0 ? null : line,
      shift: Math.round(from - x),
    };
  });
}
