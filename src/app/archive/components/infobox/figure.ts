import { Figure } from './infobox.component';

/** « 95 joueurs », that leads to the section of the players. */
export function figure(
  count: number,
  singular: string,
  plural: string,
  anchor: string,
): Figure {
  return { count, label: count === 1 ? singular : plural, anchor };
}
