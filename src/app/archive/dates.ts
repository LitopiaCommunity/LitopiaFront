import { DatePrecision, SeasonStartPrecision } from '../apis/archive-api';

/**
 * The dates of the archive are days without an hour (« 2020-06-28 »). They are read as text:
 * a Date object would move them by one day in some time zones.
 */

export const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

interface FicheDate {
  date: string | null;
  datePrecision: DatePrecision | null;
  /** The date to show, when it is a special one: « Été 2020 ». */
  dateLabel: string | null;
  endDate?: string | null;
}

interface Period {
  start: string;
  startPrecision: SeasonStartPrecision;
  /** Null: not over yet. */
  end: string | null;
}

/** The date of an event or a season, no more precise than what is known. */
export function ficheDate(fiche: FicheDate): string {
  if (fiche.dateLabel) {
    return fiche.dateLabel;
  }
  if (!fiche.date) {
    return 'Pendant la saison';
  }
  return fiche.endDate
    ? dayRange(fiche.date, fiche.endDate)
    : formatDate(fiche.date, fiche.datePrecision ?? 'day');
}

export function formatDate(date: string, precision: DatePrecision): string {
  const { year, month, day } = parse(date);
  switch (precision) {
    case 'day':
      return `${dayOfMonth(day)} ${month} ${year}`;
    case 'month':
      return `${month} ${year}`;
    case 'approx':
      return `vers ${month} ${year}`;
    case 'year':
      return String(year);
    case 'season':
      return 'Pendant la saison';
  }
}

/** For the datetime attribute and the structured data; null if there is no exact date to give. */
export function machineDate(
  date: string | null,
  precision: DatePrecision,
): string | null {
  switch (precision) {
    case 'day':
      return date;
    case 'month':
      return date && date.slice(0, 7);
    case 'year':
      return date && date.slice(0, 4);
    default:
      return null;
  }
}

/** « du 28 juin 2020 au 10 juillet 2021 », « depuis le 25 juillet 2026 » */
export function seasonPeriod({ start, startPrecision, end }: Period): string {
  const from = formatDate(start, startPrecision);
  if (startPrecision === 'day') {
    return end
      ? `du ${from} au ${formatDate(end, 'day')}`
      : `depuis le ${from}`;
  }
  if (!end) {
    return `depuis ${from}`;
  }
  const to = formatDate(end, endPrecision(startPrecision));
  return `${startsWithVowel(from) ? 'd’' : 'de '}${from} à ${to}`;
}

/** A vague start often goes with an end that is only the start of the next season: no day either. */
function endPrecision(startPrecision: SeasonStartPrecision): DatePrecision {
  return startPrecision === 'day' ? 'day' : 'month';
}

/** For the structured data: null as long as the season is not over. */
export function machineSeasonEnd({ startPrecision, end }: Period) {
  return machineDate(end, endPrecision(startPrecision));
}

/** « 2020-2021 », « 2017 », « depuis 2026 » */
export function seasonYears({ start, end }: Period): string {
  const first = parse(start).year;
  if (!end) {
    return `depuis ${first}`;
  }
  const last = parse(end).year;
  return first === last ? String(first) : `${first}-${last}`;
}

/** An instant of the site (LitopiaBack), at the French hour whatever the server's one. */
export function siteDate(instant: string): string {
  return formatDate(dayInFrance(new Date(instant)), 'day');
}

/** « 2024-06-25 », for the players: the server lives in another time zone. */
export function dayInFrance(instant: Date): string {
  // Canada writes its dates like that
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);
}

/** « 6 au 8 mai 2019 », without repeating the month or the year */
function dayRange(start: string, end: string): string {
  const from = parse(start);
  const to = parse(end);
  const day = dayOfMonth(from.day);
  if (from.year !== to.year) {
    return `${formatDate(start, 'day')} au ${formatDate(end, 'day')}`;
  }
  return from.month === to.month
    ? `${day} au ${formatDate(end, 'day')}`
    : `${day} ${from.month} au ${formatDate(end, 'day')}`;
}

function parse(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month: MONTHS[month - 1], day };
}

function dayOfMonth(day: number): string {
  return day === 1 ? '1er' : String(day);
}

function startsWithVowel(text: string): boolean {
  return /^[aoâ]/.test(text);
}
