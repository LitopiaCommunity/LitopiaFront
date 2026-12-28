import { TimelineEvent } from '../../apis/archive-api';
import { Day, dayOf, Period } from './time-view';

/** How an event is drawn: a block, a block with its title, a card with its picture. */
export type Detail = 'dots' | 'titles' | 'cards';

/** From this number of pixels per day. */
const TITLES_FROM = 0.55;
const CARDS_FROM = 3.2;
/** Closer than that, the small stories of the last level come too. */
const DETAILS_FROM = 1.4;

export function detailAt(scale: number): Detail {
  if (scale >= CARDS_FROM) {
    return 'cards';
  }
  return scale >= TITLES_FROM ? 'titles' : 'dots';
}

/** The last level to draw. The visitor who asks for one of the first three has all of it at any distance. */
export function levelAt(scale: number, wanted: number): number {
  return wanted < 4 || scale >= DETAILS_FROM ? wanted : 3;
}

/** An event with its day, computed once. */
export interface DatedEvent {
  event: TimelineEvent;
  day: Day;
}

/** What only happened « during the season » stands at its opening. */
export function dated(event: TimelineEvent): DatedEvent {
  return { event, day: dayOf(event.sortDate) };
}

export function byTime(one: DatedEvent, other: DatedEvent): number {
  return (
    one.day - other.day ||
    one.event.level - other.event.level ||
    one.event.id.localeCompare(other.event.id)
  );
}

/** In pixels, the space above included. */
export const ROW_HEIGHT: Record<Detail, number> = {
  dots: 14,
  titles: 23,
  cards: 66,
};
export const CARD_WIDTH = 204;
/** A great moment, that takes two rows when it can. */
export const LARGE_CARD_WIDTH = 330;
const DOT_WIDTH = 12;
export const MAX_TITLE_WIDTH = 216;
/** The block of an event, and the room beside it. */
export const TITLE_START = 20;
const GAP: Record<Detail, number> = { dots: 2, titles: 8, cards: 8 };

/** The width of a text on the screen. */
export type TextWidth = (text: string) => number;

export interface Placed extends DatedEvent {
  /** Unique, even when an event is in several rows. */
  key: string;
  detail: Detail;
  /** From the first day of the story. */
  x: number;
  /** From the top of the drawing. */
  y: number;
  width: number;
  height: number;
  isLarge: boolean;
}

/** Events that found no room: « +4 ». */
export interface Crowd {
  key: string;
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
  /** For the keys: the row that it is. */
  name: string;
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
 * rows: see greatFirst(). Those that find no room are only counted, but never the one that is `chosen`.
 */
export function place(
  events: readonly DatedEvent[],
  scale: number,
  start: Day,
  room: Room,
  textWidth: TextWidth,
  chosen: string | null = null,
): Placement {
  const placement = placeInOrder(events, scale, start, room, textWidth);
  const isChosen = ({ event }: DatedEvent) => event.id === chosen;
  const hidden = chosen !== null && events.find(isChosen);
  if (!hidden || placement.items.some(isChosen)) {
    return placement;
  }
  // Only then: an event that has its place must not move when one clicks on it
  const others = events.filter((one) => one !== hidden);
  return placeInOrder([hidden, ...others], scale, start, room, textWidth);
}

function placeInOrder(
  events: readonly DatedEvent[],
  scale: number,
  start: Day,
  room: Room,
  textWidth: TextWidth,
): Placement {
  const detail = detailAt(scale);
  const rowHeight = ROW_HEIGHT[detail];
  const gap = GAP[detail];
  const rowCount = Math.max(1, Math.floor(room.height / rowHeight));
  const rows = Array.from({ length: rowCount }, () => new Row());
  const items: Placed[] = [];
  const crowds = new Map<number, Crowd>();

  for (const { event, day } of events) {
    const x = (day - start) * scale;
    const isLarge = detail === 'cards' && event.level === 1 && rowCount > 1;
    const width = isLarge
      ? LARGE_CARD_WIDTH
      : widthOf(event, detail, textWidth);
    const span = isLarge ? 2 : 1;
    const row = rows.findIndex(
      (_, index) =>
        index + span <= rowCount &&
        rows
          .slice(index, index + span)
          .every((one) => one.isFree(x - gap, x + width + gap)),
    );
    if (row < 0) {
      const part = Math.floor(x / CROWD_WIDTH);
      const crowd = crowds.get(part);
      if (crowd) {
        crowd.count++;
      } else {
        const y = room.top + rowCount * rowHeight - 2;
        const key = `${room.name}/${part}`;
        crowds.set(part, { key, x, y, count: 1, day });
      }
      continue;
    }
    rows.slice(row, row + span).forEach((one) => one.take(x, x + width));
    items.push({
      event,
      day,
      key: `${room.name}/${event.id}/${detail}`,
      detail,
      x,
      y: room.top + row * rowHeight,
      width,
      height: span * rowHeight - gap,
      isLarge,
    });
  }
  return { items, crowds: spaced([...crowds.values()]) };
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

/** What is taken in a row, from left to right. */
class Row {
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
  { title }: TimelineEvent,
  detail: Detail,
  textWidth: TextWidth,
): number {
  switch (detail) {
    case 'dots':
      return DOT_WIDTH;
    case 'titles':
      return Math.min(
        MAX_TITLE_WIDTH,
        Math.ceil(textWidth(title)) + TITLE_START,
      );
    case 'cards':
      return CARD_WIDTH;
  }
}

// ---------- the great moments, on their own line ----------

export interface Milestone extends DatedEvent {
  x: number;
  /** The line of its title, null when it finds no room. */
  line: number | null;
  /** From the moment to the start of its title: the last ones do not go beyond the end of the story. */
  shift: number;
}

const MAX_MILESTONE_WIDTH = 330;

/** From far away, the great moments keep their title, on a few lines. */
export function placeMilestones(
  events: readonly DatedEvent[],
  scale: number,
  whole: Period,
  lineCount: number,
  textWidth: TextWidth,
): Milestone[] {
  const end = (whole.to - whole.from) * scale;
  const ends = Array.from({ length: lineCount }, () => -Infinity);
  return events.map(({ event, day }) => {
    const x = (day - whole.from) * scale;
    const width = Math.min(MAX_MILESTONE_WIDTH, textWidth(event.title)) + 16;
    const from = Math.min(x, end - width);
    const line = ends.findIndex((taken) => taken <= from);
    if (line >= 0) {
      ends[line] = from + width;
    }
    return {
      event,
      day,
      x,
      line: line < 0 ? null : line,
      shift: Math.round(from - x),
    };
  });
}

// ---------- the rows ----------

/** A group, a player or a type of place, with its events. */
export interface Lane {
  id: string;
  label: string;
  events: DatedEvent[];
}

export interface PlacedLane extends Lane {
  top: number;
  height: number;
}

const MIN_LANE: Record<Detail, number> = { dots: 34, titles: 42, cards: 86 };
const MAX_LANE = 104;

/** They share the height; when there are too many of them, one goes down to the next ones. */
export function placeLanes(
  lanes: readonly Lane[],
  height: number,
  detail: Detail,
): PlacedLane[] {
  const each = Math.max(
    MIN_LANE[detail],
    Math.min(MAX_LANE, Math.floor(height / Math.max(1, lanes.length))),
  );
  return lanes.map((lane, index) => ({
    ...lane,
    top: index * each,
    height: each,
  }));
}
