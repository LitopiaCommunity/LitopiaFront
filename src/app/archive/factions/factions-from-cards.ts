import { GroupCards, PlayerCards } from '../../apis/archive-api';
import { FactionsView } from './factions-view';

/**
 * What the two lists of the archive already tell. They say neither how many events a group had each
 * season, nor the group of a player at that time, nor the ties: the components do without.
 */
export function factionsFromCards(
  { groups }: Pick<GroupCards, 'groups'>,
  { players }: Pick<PlayerCards, 'players'>,
): FactionsView {
  return {
    groups: groups.map(({ id, slug, name, type, seasons }) => ({
      id,
      slug,
      name,
      type,
      seasons: seasons.map((season) => ({ season, eventCount: null })),
    })),
    players: players.map(({ id, slug, name, mcUuids, seasons, group }) => ({
      id,
      slug,
      name,
      mcUuid: mcUuids[0] ?? null,
      seasons,
      eventCount: null,
      mainGroup: group,
      groupBySeason: null,
    })),
    ties: [],
  };
}
