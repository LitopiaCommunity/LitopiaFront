import { FicheRef, GroupCard, GroupType } from '../../apis/archive-api';
import { groupType } from '../../archive/labels';
import { RefTable, refsOf } from '../../archive/refs';

export interface ListedGroup extends GroupCard {
  seasonRefs: FicheRef[];
}

/** The groups that lived at the same time. */
export interface GroupShelf {
  anchor: string;
  title: string;
  groups: ListedGroup[];
}

export interface TypeChoice {
  type: GroupType;
  label: string;
  count: number;
}

/** Those that lasted come first, the longest at the top; then the groups of each season.
 * Those with a picture open each list: their cards are larger. */
export function shelvesOf(
  groups: readonly GroupCard[],
  refs: RefTable,
): GroupShelf[] {
  const listed = groups.map((group) => ({
    ...group,
    seasonRefs: refsOf(group.seasons, refs),
  }));
  const lasting = listed
    .filter(({ seasons }) => seasons.length > 1)
    .sort((a, b) => picturedFirst(a, b) || b.seasons.length - a.seasons.length);
  const seasons = [...refs.values()]
    .filter(({ type }) => type === 'season')
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
  return [
    { anchor: 'durables', title: 'Au fil des saisons', groups: lasting },
    ...seasons.map(({ id, name }) => ({
      anchor: id,
      title: name,
      groups: listed
        .filter(
          (group) => group.seasons.length === 1 && group.seasons[0] === id,
        )
        .sort((a, b) => picturedFirst(a, b) || b.eventCount - a.eventCount),
    })),
  ].filter(({ groups }) => groups.length > 0);
}

function picturedFirst(a: GroupCard, b: GroupCard): number {
  return Number(!!b.thumb) - Number(!!a.thumb);
}

/** The types that exist, the most frequent first. */
export function typeChoices(groups: readonly GroupCard[]): TypeChoice[] {
  const counts = new Map<GroupType, number>();
  for (const { type } of groups) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return [...counts]
    .map(([type, count]) => ({ type, label: labelOf(type), count }))
    .sort((a, b) => b.count - a.count);
}

/** « Groupe » says nothing among the other types. */
function labelOf(type: GroupType): string {
  return type === 'autre' ? 'Autre' : groupType(type).label;
}
