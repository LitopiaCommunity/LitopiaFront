/** « LICorp (Litopian ImproV Corporation) » → « LICorp »: a chart has little room. */
export function shortGroupName(name: string): string {
  return name.replace(/\s*\([^)]*\)$/, '') || name;
}

/** The first words that call for an article. The other names do without: « selon SuS Society ». */
const ARTICLES: readonly [RegExp, string][] = [
  [/^(Culte|Duché|Royaume|Tribunal|Village) /, 'le '],
  [/^(Confrérie|Principauté|Société|Team) |^[\p{L} ]+Corp$/u, 'la '],
  [/^(Litodieux|Racailles) ?/, 'les '],
  [/^(Alliance|Empire|Entreprise|Union) /, 'l’'],
];

/** Inside a sentence: « la LICorp », « l’Union Litopiste », « le Crew-Lag ». */
export function groupInSentence(name: string): string {
  const short = shortGroupName(name);
  const article = ARTICLES.find(([names]) => names.test(short))?.[1] ?? '';
  return article + short.replace(/^(Les?|La) /, (own) => own.toLowerCase());
}
