import { FicheRef, PlayerMembership } from '../../apis/archive-api';
import { enumerate } from '../../archive/french-text';
import { RefTable, refsOf } from '../../archive/refs';

/** A group of a player, with what he did in it. */
export interface PlayerGroup {
  group: FicheRef;
  parts: GroupPart[];
}

export interface GroupPart {
  /** « Saison 4 et Better MC » */
  seasons: string;
  role: string | null;
}

/** In the order of the ids. The seasons where he had the same role are told together. */
export function playerGroups(
  groups: readonly string[],
  memberships: readonly PlayerMembership[],
  refs: RefTable,
): PlayerGroup[] {
  return refsOf(groups, refs).map((group) => {
    const seasonsByRole = new Map<string | null, string[]>();
    for (const { group: id, season, role } of memberships) {
      if (id === group.id) {
        const name = refs.get(season)?.name ?? season;
        seasonsByRole.set(role, [...(seasonsByRole.get(role) ?? []), name]);
      }
    }
    return {
      group,
      parts: [...seasonsByRole].map(([role, seasons]) => ({
        seasons: enumerate(seasons),
        role,
      })),
    };
  });
}
