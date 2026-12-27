import { PlaceSeason } from '../../../apis/archive-api';
import { FactionGroup, FactionPlayer } from '../../factions/factions-view';
import { shortGroupName } from '../../factions/group-names';
import { counted } from '../../french-text';
import { theWorld } from '../../labels';
import { SeasonCard } from '../../season-cards.service';
import { TypeChoice } from '../type-filter/type-filter.component';

/** A player and his side. */
export interface TaggedPlayer {
  player: FactionPlayer;
  group: FactionGroup | null;
  groupName: string;
}

/**
 * The players of a season with their group of that time, or all of them with the group they followed the
 * longest. Those who have a group come first, then the ones the archive tells the most about.
 */
export function playersOf(
  players: readonly FactionPlayer[],
  groups: readonly FactionGroup[],
  season: PlaceSeason | null,
): TaggedPlayer[] {
  const table = new Map(groups.map((group) => [group.id, group]));
  return players
    .filter((player) => !season || wasThere(player, season))
    .map((player) => {
      const group = table.get(groupIdOf(player, season) ?? '') ?? null;
      return {
        player,
        group,
        groupName: group ? shortGroupName(group.name) : '',
      };
    })
    .sort(
      (a, b) =>
        Number(!!b.group) - Number(!!a.group) ||
        (b.player.eventCount ?? 0) - (a.player.eventCount ?? 0) ||
        a.player.name.localeCompare(b.player.name, 'fr'),
    );
}

/** « 95 joueurs pendant la saison 4, dont 41 dans un groupe. » */
export function whoSentence(
  players: readonly TaggedPlayer[],
  season: SeasonCard | null,
): string {
  const tagged = players.filter(({ group }) => group).length;
  const during = season ? ` pendant ${theWorld(season.id, season.name)}` : '';
  return `${counted(players.length, 'joueur')}${during}, dont ${tagged} dans un groupe.`;
}

/** The seasons when someone played, with the number of players. Empty when nobody knows their groups. */
export function seasonChoices(
  players: readonly FactionPlayer[],
  seasons: readonly SeasonCard[],
): TypeChoice<PlaceSeason>[] {
  if (!players.some(({ seasonGroups }) => seasonGroups?.length)) {
    return [];
  }
  return seasons
    .map(({ id, label }) => ({
      type: id,
      label,
      count: players.filter((player) => wasThere(player, id)).length,
    }))
    .filter(({ count }) => count > 0);
}

function wasThere(
  { seasons, seasonGroups }: FactionPlayer,
  season: PlaceSeason,
): boolean {
  return (
    seasons.includes(season) ||
    !!seasonGroups?.some((membership) => membership.season === season)
  );
}

function groupIdOf(
  { group, seasonGroups }: FactionPlayer,
  season: PlaceSeason | null,
): string | null {
  if (!season) {
    return group;
  }
  return seasonGroups?.find((one) => one.season === season)?.group ?? null;
}
