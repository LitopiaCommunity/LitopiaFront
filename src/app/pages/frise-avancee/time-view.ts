import { MONTHS } from '../../archive/dates';
import { capitalized } from '../../archive/french-text';

/** Days since 1970: a date of the archive has no hour, and one day has always the same width. */
export type Day = number;

/** What the window shows of the time: the day at its left edge, and the pixels of a day. */
export interface TimeView {
  from: Day;
  scale: number;
}

/** From a day to another one. */
export interface Period {
  from: Day;
  to: Day;
}

/** The window over the time, in pixels. */
export interface Frame {
  width: number;
  /** Taken by the names of the rows. */
  left: number;
  /** Under the sheet. */
  right: number;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;
/** Five days across a computer. */
export const MAX_SCALE = 320;

export function dayOf(date: string): Day {
  return Math.round(Date.parse(`${date}T00:00:00Z`) / DAY_IN_MS);
}

/** « 2020-06-28 » */
export function dateOf(day: Day): string {
  return new Date(Math.round(day) * DAY_IN_MS).toISOString().slice(0, 10);
}

/** Of what nothing covers. */
export function openWidth({ width, left, right }: Frame): number {
  return Math.max(1, width - left - right);
}

export function xOf(day: Day, view: TimeView, frame: Frame): number {
  return frame.left + (day - view.from) * view.scale;
}

export function dayAt(x: number, view: TimeView, frame: Frame): Day {
  return view.from + (x - frame.left) / view.scale;
}

/** The days in sight, sheet left out. */
export function shownPeriod(view: TimeView, frame: Frame): Period {
  return { from: view.from, to: view.from + openWidth(frame) / view.scale };
}

/** The view that shows a period from edge to edge. */
export function viewOver({ from, to }: Period, frame: Frame): TimeView {
  return { from, scale: openWidth(frame) / Math.max(0.1, to - from) };
}

/** Never beyond the ends of the story, nor closer than the days. */
export function kept(view: TimeView, whole: Period, frame: Frame): TimeView {
  const width = openWidth(frame);
  const scale = Math.min(
    MAX_SCALE,
    Math.max(width / (whole.to - whole.from), view.scale),
  );
  const last = whole.to - width / scale;
  return { from: Math.max(whole.from, Math.min(last, view.from)), scale };
}

/** Closer when `factor` is over 1; the day under `x` does not move. */
export function zoomedAt(
  view: TimeView,
  factor: number,
  x: number,
  whole: Period,
  frame: Frame,
): TimeView {
  const day = dayAt(x, view, frame);
  // The scale first: at the end of the zoom, the time would otherwise slide
  const { scale } = kept({ ...view, scale: view.scale * factor }, whole, frame);
  return kept({ from: day - (x - frame.left) / scale, scale }, whole, frame);
}

/** `days` on each side of a day, and more if the window cannot come that close to the ends. */
export function around(day: Day, days: number): Period {
  return { from: day - days, to: day + days };
}

/** Beyond this number of windows, a flight climbs to see where it goes. */
const FAR = 1.5;

/** Part of the way between two views, from 0 to 1. */
export function between(from: TimeView, to: TimeView, time: number): TimeView {
  if (time >= 1) {
    return to;
  }
  const eased = time < 0.5 ? 4 * time ** 3 : 1 - (2 - 2 * time) ** 3 / 2;
  const scale = from.scale * (to.scale / from.scale) ** eased;
  // While it comes closer, the day that does not move on the screen stays the same
  const part =
    Math.abs(to.scale / from.scale - 1) < 0.01
      ? eased
      : (1 / from.scale - 1 / scale) / (1 / from.scale - 1 / to.scale);
  return { from: from.from + (to.from - from.from) * part, scale };
}

/** The same from the middle of a window, for two views that are far from each other: up, across, then down. */
export function flight(
  from: TimeView,
  to: TimeView,
  frame: Frame,
): (time: number) => TimeView {
  const width = openWidth(frame);
  const start = from.from + width / from.scale / 2;
  const end = to.from + width / to.scale / 2;
  const windows =
    (Math.abs(end - start) * Math.min(from.scale, to.scale)) / width;
  if (windows <= FAR) {
    return (time) => between(from, to, time);
  }
  const climb = Math.log(windows / FAR + 1);
  return (time) => {
    if (time >= 1) {
      return to;
    }
    const eased = time < 0.5 ? 2 * time * time : 1 - 2 * (1 - time) ** 2;
    const scale =
      from.scale *
      (to.scale / from.scale) ** eased *
      Math.exp(-climb * Math.sin(Math.PI * eased));
    const middle = start + (end - start) * eased;
    return { from: middle - width / scale / 2, scale };
  };
}

// ---------- the marks of the axis ----------

export interface Tick {
  day: Day;
  label: string;
  /** The start of a year: the strongest mark. */
  isYear: boolean;
}

/** The first days of a month that carry a mark, from the finest step to the coarsest. */
const DAY_STEPS: readonly (readonly number[])[] = [
  Array.from({ length: 31 }, (_, index) => index + 1),
  [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29],
  [1, 8, 15, 22],
];
const DAY_STEP_LENGTHS = [1, 2, 7];
/** In months. */
const MONTH_STEPS = [1, 3, 6];
const MONTH = 30.4;

/** The marks between two days, at least `gap` pixels from each other. */
export function ticksOver(
  { from, to }: Period,
  scale: number,
  gap: number,
): Tick[] {
  const minDays = gap / scale;
  const dayStep = DAY_STEP_LENGTHS.findIndex((length) => length >= minDays);
  const monthStep = MONTH_STEPS.find((months) => months * MONTH >= minDays);
  const months = dayStep >= 0 ? 1 : (monthStep ?? 12);
  // On a phone, two years or more between two marks
  const years = Math.max(1, Math.ceil(minDays / 365.3));
  const days = dayStep >= 0 ? DAY_STEPS[dayStep] : [1];

  const ticks: Tick[] = [];
  const first = new Date(from * DAY_IN_MS);
  let year = first.getUTCFullYear();
  let month = Math.floor(first.getUTCMonth() / months) * months;
  for (;;) {
    for (const date of days) {
      const day = Date.UTC(year, month, date) / DAY_IN_MS;
      // February has no 30th: it would be a day of March
      if (new Date(day * DAY_IN_MS).getUTCMonth() !== month) {
        continue;
      }
      if (day > to) {
        return ticks;
      }
      const isSkipped = months === 12 && year % years !== 0;
      if (day >= from && !isSkipped) {
        ticks.push({
          day,
          label: tickLabel(year, month, date),
          isYear: month === 0 && date === 1,
        });
      }
    }
    month += months;
    if (month > 11) {
      month = 0;
      year++;
    }
  }
}

function tickLabel(year: number, month: number, date: number): string {
  if (date > 1) {
    return `${date} ${MONTHS[month]}`;
  }
  return month === 0 ? String(year) : capitalized(MONTHS[month]);
}

/** Every month of the story, by its first day. */
export function monthsOf({ from, to }: Period): Day[] {
  const first = new Date(from * DAY_IN_MS);
  const months: Day[] = [];
  for (let month = first.getUTCMonth(); ; month++) {
    const day = Date.UTC(first.getUTCFullYear(), month, 1) / DAY_IN_MS;
    if (day > to) {
      return months;
    }
    months.push(day);
  }
}
