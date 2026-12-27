const NO_BREAK_SPACE = '\u00a0';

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

/** In French quotation marks. Those that the name already holds become “inner” ones. */
export function quoted(name: string): string {
  if (/^«[^«]*»$/.test(name)) {
    return name;
  }
  const inner = name.replace(/«\s*/g, '“').replace(/\s*»/g, '”');
  return `«${NO_BREAK_SPACE}${inner}${NO_BREAK_SPACE}»`;
}

/** The text of a Markdown story, without its links nor its formatting. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
