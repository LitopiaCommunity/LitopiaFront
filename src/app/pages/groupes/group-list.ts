import { FicheRef, GroupCard, GroupType } from '../../apis/archive-api';
import {
  countTypes,
  TypeChoice,
} from '../../archive/components/type-filter/type-filter.component';
import { groupType } from '../../archive/labels';
import { RefTable, refsOf } from '../../archive/refs';

const GROUP_TYPES_PLURAL: Record<GroupType, string> = {
  corporation: 'Corporations',
  faction: 'Factions',
  nation: 'Nations',
  culte: 'Cultes',
  guilde: 'Guildes',
  confrerie: 'Confréries',
  equipe: 'Équipes',
  alliance: 'Alliances',
  staff: 'Équipe du serveur',
  rassemblement: 'Rassemblements',
  autre: 'Autres',
};

export interface ListedGroup extends GroupCard {
  seasonRefs: FicheRef[];
}

/** The groups that lived at the same time. */
export interface GroupShelf {
  anchor: string;
  title: string;
  groups: ListedGroup[];
  /** The same ones, in two lists. */
  pictured: ListedGroup[];
  plain: ListedGroup[];
}

/** Those that lasted come first, the longest at the top; then the groups of each season.
 * Those with a picture open each shelf: their cards are larger. */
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
    .sort((a, b) => b.seasons.length - a.seasons.length);
  const seasons = [...refs.values()]
    .filter(({ type }) => type === 'season')
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
  return [
    { anchor: 'durables', title: 'Sur plusieurs saisons', groups: lasting },
    ...seasons.map(({ id, name }) => ({
      anchor: id,
      title: name,
      groups: listed
        .filter(
          (group) => group.seasons.length === 1 && group.seasons[0] === id,
        )
        .sort((a, b) => b.eventCount - a.eventCount),
    })),
  ]
    .filter(({ groups }) => groups.length > 0)
    .map((shelf) => ({
      ...shelf,
      pictured: shelf.groups.filter(({ thumb }) => thumb),
      plain: shelf.groups.filter(({ thumb }) => !thumb),
    }));
}

/** The types that exist, the most frequent first, « Autres » at the end. */
export function typeChoices(
  groups: readonly GroupCard[],
): TypeChoice<GroupType>[] {
  return countTypes(
    groups.map(({ type }) => type),
    (type) => GROUP_TYPES_PLURAL[type] ?? groupType(type).label,
  );
}
