import { formatDate } from '../../archive/dates';
import { capitalized } from '../../archive/french-text';
import { PictureSize } from '../../archive/screen-pictures';
import { WallPicture } from './pictures';

/** The month of the pictures without a date, in its address too: « s4-sans-date ». */
export const UNDATED = 'sans-date';

export interface MonthPicture extends WallPicture {
  /** On a computer, its part of the width of its row, from 0 to 1… */
  share: number;
  /** …without the spaces between it and these other pictures. */
  mates: number;
}

/** The pictures of a month, or a part of them. */
export interface WallMonth {
  /** « 2020-07 », or UNDATED. */
  id: string;
  /** « Juillet 2020 » */
  label: string;
  /** Minecraft and real life, on the wall. */
  pictures: MonthPicture[];
  /** The strips of the game, of a middle size, under the wall. */
  strips: WallPicture[];
  /** Those of a screen, small, after the others. */
  screens: WallPicture[];
  /** The rank of its first picture in the season. */
  first: number;
  /** All its pictures, even those that are not there yet. */
  count: number;
  /** Its wall holds in one row of a computer: another month can stand beside it. */
  isShort: boolean;
  /** Short, but neither the month before nor the next one can. */
  isAlone: boolean;
  /** The length of the wall and of the shelf, when all their pictures stand in one row of height 1. */
  wallRatio: number;
  shelfRatio: number;
}

/** Up to here, a wall holds in one row. */
const ONE_ROW = 5;
/** In pixels, on a computer, as in the styles: the page, and the space between two pictures or two months. */
const PAGE = 1022;
const GAP = 12;
/** The widest strip of the game. */
const STRIP = 640;

/** What a row of the wall looks for. */
const ROW_HEIGHT = 230;
const MAX_ROW = 6;
/** What it costs to a row to be as long as the one above, against its height. */
const SAME_LENGTH = 0.6;

const DAY = 24 * 60 * 60 * 1000;
/** In days: the last pictures of a season were often sent a few weeks after its end. */
const AFTERWARDS = 62;

/**
 * The day a picture was sent, as long as it says when it was taken. In 2026, the players sent hundreds of
 * pictures of the old seasons: their date is the one of the archive.
 */
export function pictureDate(
  date: string | null,
  seasonEnd: string | null,
): string | null {
  const isLate =
    date &&
    seasonEnd &&
    Date.parse(date) - Date.parse(seasonEnd) > AFTERWARDS * DAY;
  return isLate ? null : date;
}

/** The months of a season, in their order; what has no date is at the end. */
export function wallMonths(pictures: readonly WallPicture[]): WallMonth[] {
  const byMonth = new Map<string, WallPicture[]>();
  for (const picture of pictures) {
    const id = picture.image.date?.slice(0, 7) ?? UNDATED;
    byMonth.set(id, [...(byMonth.get(id) ?? []), picture]);
  }
  let first = 0;
  const months = [...byMonth]
    .sort(([a], [b]) => rank(a).localeCompare(rank(b)))
    .map(([id, all]) => {
      const month = monthOf(id, all, first);
      first += all.length;
      return month;
    });
  return withNeighbours(months);
}

/** The first pictures of the season, month after month. A month keeps its measures: it only fills up. */
export function firstOf(
  months: readonly WallMonth[],
  limit: number,
): WallMonth[] {
  return months
    .filter(({ first }) => first < limit)
    .map((month) => {
      const room = limit - month.first;
      const pictures = month.pictures.slice(0, room);
      const strips = month.strips.slice(0, room - pictures.length);
      return {
        ...month,
        pictures,
        strips,
        screens: month.screens.slice(0, room - pictures.length - strips.length),
      };
    });
}

function monthOf(id: string, all: WallPicture[], first: number): WallMonth {
  const byDate = [...all].sort((a, b) =>
    (a.image.date ?? '').localeCompare(b.image.date ?? ''),
  );
  const ofSize = (wanted: PictureSize) =>
    byDate.filter(({ size }) => size === wanted);
  const onWall = ofSize('large');
  const wallRatio = sumOfRatios(onWall);
  const isShort = wallRatio <= ONE_ROW;
  const pictures = (isShort ? [onWall] : fullRows(onWall)).flatMap((row) => {
    const width = sumOfRatios(row);
    return row.map((picture) => ({
      ...picture,
      share: picture.ratio / width,
      mates: row.length - 1,
    }));
  });
  const screens = ofSize('small');
  const isUndated = id === UNDATED;
  return {
    id,
    label: isUndated
      ? 'Date inconnue'
      : capitalized(formatDate(`${id}-01`, 'month')),
    pictures,
    strips: ofSize('medium'),
    screens,
    first,
    count: all.length,
    isShort,
    isAlone: isShort,
    wallRatio,
    shelfRatio: sumOfRatios(screens),
  };
}

/** The short months fill the rows of the page like words: finds those that have a row to themselves. */
function withNeighbours(months: readonly WallMonth[]): WallMonth[] {
  const rows: WallMonth[][] = [];
  let room = 0;
  for (const month of months) {
    const width = month.isShort ? wantedWidth(month) : PAGE;
    if (width > room) {
      rows.push([]);
      room = PAGE;
    }
    rows.at(-1)!.push(month);
    room -= width + GAP;
  }
  return rows.flatMap((row) =>
    row.map((month) => ({ ...month, isAlone: month.isShort && !row[1] })),
  );
}

/** The one that gallery-month.component.scss gives to a short month. */
function wantedWidth(month: WallMonth): number {
  const { wallRatio, shelfRatio, pictures, strips } = month;
  return Math.max(
    wallRatio * 165 + (pictures.length - 1) * GAP,
    Math.min(shelfRatio * 92 + 40, 416),
    strips.length > 0 ? STRIP : 0,
    240,
  );
}

interface Rows {
  rows: WallPicture[][];
  cost: number;
}

/**
 * Cuts the wall in rows that are as wide as the page and neither too high nor too low. Two rows that follow
 * each other rather have not the same number of pictures: the wall is not a table.
 */
function fullRows(pictures: readonly WallPicture[]): WallPicture[][] {
  // The best way to place the first pictures, by the length of the last row
  const best: Map<number, Rows>[] = [new Map([[0, { rows: [], cost: 0 }]])];
  for (let end = 1; end <= pictures.length; end++) {
    const ways = new Map<number, Rows>();
    for (let size = 1; size <= Math.min(MAX_ROW, end); size++) {
      const row = pictures.slice(end - size, end);
      const height = (PAGE - (size - 1) * GAP) / sumOfRatios(row);
      const effort = Math.abs(Math.log(height / ROW_HEIGHT));
      for (const [previous, { rows, cost }] of best[end - size]) {
        const total =
          cost + effort ** 2 * 10 + (previous === size ? SAME_LENGTH : 0);
        if (total < (ways.get(size)?.cost ?? Infinity)) {
          ways.set(size, { rows: [...rows, row], cost: total });
        }
      }
    }
    best.push(ways);
  }
  return [...best[pictures.length].values()].reduce((a, b) =>
    b.cost < a.cost ? b : a,
  ).rows;
}

function rank(month: string): string {
  return month === UNDATED ? '9999' : month;
}

function sumOfRatios(pictures: readonly WallPicture[]): number {
  return pictures.reduce((total, { ratio }) => total + ratio, 0);
}
