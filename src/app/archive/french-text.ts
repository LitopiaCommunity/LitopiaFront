import { MONTHS } from './dates';

const NO_BREAK_SPACE = '\u00a0';
const WORDS_PER_MINUTE = 220;
const ANY_MONTH = MONTHS.join('|');
/** The spaces of « 28 juin 2020 » and « 1er mars ». */
const SPACES_OF_DATES = new RegExp(
  `(?<=\\d|1er) (?=(?:${ANY_MONTH})(?!\\p{L}))|(?<=(?:${ANY_MONTH})) (?=\\d{4})`,
  'giu',
);

/** « 1 lieu », « 307 lieux » */
export function counted(
  count: number,
  singular: string,
  plural = singular + 's',
): string {
  return `${formatNumber(count)} ${count < 2 ? singular : plural}`;
}

/** « 1 545 » */
export function formatNumber(value: number): string {
  return value.toLocaleString('fr-FR');
}

/** « Dreidro, Sekori et Torium », « Dreidro, Sekori, Torium et 4 autres » */
export function enumerate(
  names: readonly string[],
  max = names.length,
): string {
  const others = names.length - max;
  const items =
    others > 0
      ? [...names.slice(0, max), others === 1 ? 'un autre' : `${others} autres`]
      : names;
  return new Intl.ListFormat('fr').format(items);
}

export function capitalized(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** The first letter or figure of a name, in the place of its picture: « A » for « _Alexiis_ ». */
export function initialOf(name: string): string {
  return /[\p{L}\p{N}]/u.exec(name)?.[0].toUpperCase() ?? '?';
}

/** To compare what a visitor types with a name: without accents nor capitals. */
export function simplified(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/** In French quotation marks. Those that the name already holds become “inner” ones. */
export function quoted(name: string): string {
  if (/^«[^«]*»$/.test(name)) {
    return name;
  }
  const inner = name.replace(/«\s*/g, '“').replace(/\s*»/g, '”');
  return `«${NO_BREAK_SPACE}${inner}${NO_BREAK_SPACE}»`;
}

/**
 * A text of the archive as it is printed in French: curved apostrophes, and no line that ends inside
 * « 5 000 », « 28 juin 2020 » or « 20 h », after « or before a mark that takes a space (» : ; ! ?).
 */
export function typeset(text: string): string {
  return (
    text
      // At the end too: the next word can be a link
      .replace(/(?<=\p{L})'(?=[\p{L}\p{N}«]|$)/gu, '’')
      .replace(/« /g, `«${NO_BREAK_SPACE}`)
      .replace(/ (?=[»:;!?])/g, NO_BREAK_SPACE)
      .replace(/(?<=\d) (?=\d{3}(?!\d))/g, NO_BREAK_SPACE)
      .replace(SPACES_OF_DATES, NO_BREAK_SPACE)
      .replace(/(?<=\d) (?=h(?!\p{L}))/gu, NO_BREAK_SPACE)
  );
}

/** The text of a Markdown story, without its links nor its formatting. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** « 7 min de lecture » */
export function readingTime(markdown: string): string {
  const words = plainText(markdown).split(' ').length;
  return `${Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min de lecture`;
}
