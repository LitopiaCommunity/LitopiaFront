import {
  FicheRef,
  Group,
  GroupRelationType,
  SeasonId,
} from '../../../apis/archive-api';
import { enumerate } from '../../../archive/french-text';
import { GROUP_RELATIONS } from '../../../archive/labels';
import { namesOf, RefTable } from '../../../archive/refs';
import { printed } from '../group-text';

export interface LinkedGroup {
  group: FicheRef;
  /** « Saison 5 et Ultime Saison » */
  seasons: string;
  /** What happened between them, one sentence per episode. */
  notes: string[];
}

/** The groups linked in the same way: « Alliés », « Rivaux »… */
export interface RelationList {
  type: GroupRelationType;
  title: string;
  groups: LinkedGroup[];
}

interface Relation {
  group: string;
  type: GroupRelationType;
  seasons: SeasonId[];
  notes: string[];
}

/** One list per kind of relation. Each group is once in a list, with all that is known about them. */
export function relationLists(group: Group, refs: RefTable): RelationList[] {
  const relations = relationsOf(group);
  return (Object.keys(GROUP_RELATIONS) as GroupRelationType[])
    .map((type) => ({
      type,
      title: GROUP_RELATIONS[type],
      groups: relations
        .filter((relation) => relation.type === type)
        .flatMap((relation) => {
          const other = refs.get(relation.group);
          const seasons = enumerate(namesOf(relation.seasons, refs));
          return other
            ? [{ group: other, seasons, notes: relation.notes.map(printed) }]
            : [];
        }),
    }))
    .filter(({ groups }) => groups.length > 0);
}

/**
 * The relations of the group, completed with those that only the detail of a season tells. When
 * both speak of the same group in the same season, the general one is the most accurate.
 */
function relationsOf(group: Group): Relation[] {
  const relations: Relation[] = [];
  const add = (
    other: string,
    type: GroupRelationType,
    seasons: readonly SeasonId[],
    note: string | null,
  ) => {
    let relation = relations.find(
      (known) => known.group === other && known.type === type,
    );
    if (!relation) {
      relation = { group: other, type, seasons: [], notes: [] };
      relations.push(relation);
    }
    relation.seasons = group.seasons.filter(
      (season) => relation.seasons.includes(season) || seasons.includes(season),
    );
    if (note) {
      relation.notes.push(note);
    }
  };

  for (const { group: other, type, seasons, note } of group.relations) {
    add(other, type, seasons, note);
  }
  for (const { season, relations: ofSeason } of group.bySeason) {
    for (const { group: other, type, note } of ofSeason) {
      const isKnown = group.relations.some(
        (relation) =>
          relation.group === other && relation.seasons.includes(season),
      );
      if (!isKnown) {
        add(other, type, [season], note);
      }
    }
  }
  return relations;
}
