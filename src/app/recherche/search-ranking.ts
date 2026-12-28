import { PlaceType, SearchEntry } from '../apis/archive-api';
import { simplified } from '../archive/french-text';
import { groupType, placeType } from '../archive/labels';

/** Shorter, a query would find almost everything. */
const MIN_QUERY_LENGTH = 2;

/** Not worth looking for next to other words: « maison de dreidro » is « maison dreidro ». */
const SMALL_WORDS = new Set(
  'a au aux d de des du en et l la le les un une'.split(' '),
);

/** What visitors also call the types of places. */
const PLACE_SYNONYMS: Partial<Record<PlaceType, string>> = {
  base: 'maison',
  shop: 'magasin shop',
};

/** How well a fiche answers a query, the best first. */
enum Rank {
  Exact,
  StartOfName,
  StartOfWords,
  InsideName,
  InsideAliases,
  WithContext,
  KindAndSeason,
}

/** A fiche of the index, with its texts ready to be compared. */
export interface SearchDocument {
  entry: SearchEntry;
  ids: readonly string[];
  name: string;
  aliases: readonly string[];
  /** A player of whom the visitor may only know a part of the name: « Mr », « Solarius ». */
  partsOfPseudo: readonly string[];
  /** Its name and its aliases. */
  names: string;
  /** « ville » */
  kind: string;
  /** « saison 5 » */
  season: string;
}

export interface SearchResult {
  entry: SearchEntry;
  rank: number;
  /** The other name that was found, when the name alone does not explain the result. */
  alias: string | null;
}

export function toDocument(entry: SearchEntry): SearchDocument {
  const name = comparable(entry.name);
  const aliases = entry.aliases.map(comparable);
  return {
    entry,
    ids: [entry.id, entry.slug, ...entry.oldIds].map(comparable),
    name,
    aliases,
    partsOfPseudo: entry.type === 'player' ? partsOf(entry.name) : [],
    names: [name, ...aliases].join(' '),
    kind: comparable(kindOf(entry)),
    season: comparable(entry.seasonName ?? ''),
  };
}

/** Whether there is enough to look for. */
export function isSearchable(query: string): boolean {
  return comparable(query).length >= MIN_QUERY_LENGTH;
}

/** The fiches that hold every word of the query, in any order. The best first, then the richest. */
export function search(
  documents: readonly SearchDocument[],
  query: string,
): SearchResult[] {
  if (!isSearchable(query)) {
    return [];
  }
  const text = comparable(query);
  const words = usefulWords(text);
  return documents
    .map((document) => ({ document, rank: rankOf(document, text, words) }))
    .filter((found) => found.rank !== null)
    .map(({ document, rank }) => ({
      entry: document.entry,
      rank: rank as number,
      alias: foundAlias(document, text, words),
    }))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        b.entry.weight - a.entry.weight ||
        a.entry.name.localeCompare(b.entry.name, 'fr'),
    );
}

/**
 * A fiche at random. The square of the weight favours those that have something to tell: with the
 * weight alone, one draw out of five would lead to an almost empty place.
 *
 * @param random from 0 to 1, without 1, as Math.random() gives it
 */
export function drawEntry(
  entries: readonly SearchEntry[],
  random: number,
): SearchEntry | undefined {
  const total = entries.reduce((sum, entry) => sum + chance(entry), 0);
  let rest = random * total;
  return entries.find((entry) => (rest -= chance(entry)) < 0);
}

function chance({ weight }: SearchEntry): number {
  return weight ** 2;
}

/** Without accents, capitals nor punctuation: « _Alexiis_ » is « alexiis ». */
export function comparable(text: string): string {
  return simplified(text)
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Players often leave out the start of a pseudo that has several capitals: « MrSolarius ». */
function partsOf(pseudo: string): string[] {
  const parts = comparable(pseudo.replace(/(?<=\p{Ll})(?=\p{Lu})/gu, ' '));
  return parts.split(' ');
}

export function usefulWords(text: string): string[] {
  const words = text.split(' ');
  const useful = words.filter((word) => !SMALL_WORDS.has(word));
  return useful.length > 0 ? useful : words;
}

function kindOf({ type, kind }: SearchEntry): string {
  switch (type) {
    case 'place':
      return `${placeType(kind).label} ${PLACE_SYNONYMS[kind as PlaceType] ?? ''}`;
    case 'group':
      return groupType(kind).label;
    default:
      return '';
  }
}

/** Whether the best result is what the visitor has typed, letter for letter. */
export function isExact(results: readonly SearchResult[]): boolean {
  return results[0]?.rank === Rank.Exact;
}

function rankOf(
  { ids, name, aliases, partsOfPseudo, names, kind, season }: SearchDocument,
  text: string,
  words: readonly string[],
): Rank | null {
  if (name === text || ids.includes(text)) {
    return Rank.Exact;
  }
  // A whole part of a pseudo is how everyone calls the player
  if (partsOfPseudo.includes(text)) {
    return Rank.Exact;
  }
  // An old name typed in full is as good as the start of the current one
  if (name.startsWith(text) || aliases.includes(text)) {
    return Rank.StartOfName;
  }
  if (words.every((word) => startsAWord(name, word))) {
    return Rank.StartOfWords;
  }
  if (words.every((word) => name.includes(word))) {
    return Rank.InsideName;
  }
  if (words.every((word) => names.includes(word))) {
    return Rank.InsideAliases;
  }
  const isOfKind = (word: string) => startsAWord(kind, word);
  const isOfSeason = (word: string) => startsAWord(season, word);
  const isComplete = words.every(
    (word) => names.includes(word) || isOfKind(word) || isOfSeason(word),
  );
  if (!isComplete) {
    return null;
  }
  if (words.some((word) => names.includes(word))) {
    return Rank.WithContext;
  }
  // « ville saison 5 » asks for a list; « ville » or « saison 5 » alone would give far too many
  return words.some(isOfKind) && words.some(isOfSeason)
    ? Rank.KindAndSeason
    : null;
}

export function startsAWord(text: string, start: string): boolean {
  return ` ${text}`.includes(` ${start}`);
}

function foundAlias(
  { entry, name, aliases }: SearchDocument,
  text: string,
  words: readonly string[],
): string | null {
  const missing = words.filter((word) => !name.includes(word));
  if (missing.length === 0) {
    return null;
  }
  const exact = aliases.indexOf(text);
  const index =
    exact >= 0
      ? exact
      : aliases.findIndex((alias) =>
          missing.some((word) => alias.includes(word)),
        );
  return entry.aliases[index] ?? null;
}
