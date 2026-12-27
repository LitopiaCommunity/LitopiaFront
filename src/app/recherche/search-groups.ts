import { FicheType, SearchEntry } from '../apis/archive-api';
import { BadgeTone } from '../archive/components/badge/badge.component';
import { FICHE_TYPES_PLURAL } from '../archive/labels';
import { SearchResult } from './search-ranking';

/** The constructions of the creative servers stand apart: they would hide the places of the seasons. */
type GroupKey = FicheType | 'creative';

/** When several groups answer as well. */
const ORDER: readonly GroupKey[] = [
  'season',
  'player',
  'group',
  'place',
  'event',
  'creative',
];

export interface SearchGroup {
  key: GroupKey;
  title: string;
  tone: BadgeTone;
  results: SearchResult[];
}

/** The results by type. The group of the best result comes first; the creative ones stay at the end. */
export function groupResults(results: readonly SearchResult[]): SearchGroup[] {
  return ORDER.map((key) => ({
    key,
    title: key === 'creative' ? 'Lieux en créatif' : FICHE_TYPES_PLURAL[key],
    tone: key === 'creative' ? 'place' : typeTone(key),
    results: results.filter(({ entry }) => groupOf(entry) === key),
  }))
    .filter((group) => group.results.length > 0)
    .sort(
      (a, b) =>
        Number(a.key === 'creative') - Number(b.key === 'creative') ||
        a.results[0].rank - b.results[0].rank,
    );
}

export function typeTone(type: FicheType): BadgeTone {
  return type === 'season' || type === 'world' ? 'neutral' : type;
}

export function isCreative({ season }: SearchEntry): boolean {
  return season?.startsWith('crea-') ?? false;
}

function groupOf(entry: SearchEntry): GroupKey {
  return isCreative(entry) ? 'creative' : entry.type;
}
