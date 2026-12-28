import { PlaceSeason } from '../../../apis/archive-api';
import { shortLabel } from '../../season-cards.service';
import { SEASON_COLORS } from '../../season-colors';

/** A season on the small map of the time. */
export interface TimeStop {
  id: string;
  /** « Saison 4, 2020-2021 » */
  name: string;
  /** « S4 » */
  label: string;
  color: string;
  /** Its share of the map. */
  size: number;
  /** Its great moments, from 0 (its first day) to 1 (its last one). */
  marks: readonly number[];
}

/** Where the visitor is. */
export interface TimePosition {
  id: string;
  /** From 0 to 1, in the season. */
  progress: number;
  /** « juil. 2020 » */
  label: string;
}

interface Season {
  id: string;
  name: string;
  shortName: string;
  years?: string;
  start: string | null;
  /** Null: not over yet. */
  end: string | null;
}

const DAY = 24 * 60 * 60 * 1000;

/** The real length of the seasons, softened: Christmas lasted six weeks, and the first one two years. */
export function timeStop(
  season: Season,
  moments: readonly (string | null)[],
  today: string,
): TimeStop {
  const { start, end } = season;
  const days = start ? (Date.parse(end ?? today) - Date.parse(start)) / DAY : 1;
  return {
    id: season.id,
    name: [season.name, season.years].filter(Boolean).join(', '),
    label: shortLabel(season.shortName),
    color: SEASON_COLORS[season.id as PlaceSeason],
    size: Math.round(Math.sqrt(Math.max(1, days))),
    marks: moments
      .filter((date) => date !== null)
      .map((date) => progressIn(season, date, today)),
  };
}

/** Where a day is in its season, from 0 to 1. */
export function progressIn(
  { start, end }: Pick<Season, 'start' | 'end'>,
  date: string | null,
  today: string,
): number {
  if (!start || !date) {
    return 0;
  }
  const first = Date.parse(start);
  const length = Date.parse(end ?? today) - first;
  const progress = (Date.parse(date) - first) / Math.max(DAY, length);
  return Math.round(Math.min(1, Math.max(0, progress)) * 1000) / 1000;
}

const SHORT_MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

/** « juil. 2020 », or « 2015 » when the month is not known. */
export function shortDate(date: string, isYearOnly = false): string {
  const [year, month] = date.split('-');
  return isYearOnly ? year : `${SHORT_MONTHS[Number(month) - 1]} ${year}`;
}
