import { FicheRef, Group, GroupMember } from '../../../apis/archive-api';
import { capitalized, counted } from '../../../archive/french-text';
import { RefTable } from '../../../archive/refs';
import { printed } from '../group-text';

export interface MemberCard {
  player: FicheRef;
  /** « Cofondateur et dirigeant · 6 saisons » */
  detail: string;
}

/** The members in the order of the archive, each with the role that tells the most about him. */
export function memberCards(group: Group, refs: RefTable): MemberCard[] {
  const hasSeasons = group.seasons.length > 1;
  return group.members.flatMap((member) => {
    const player = refs.get(member.player);
    if (!player) {
      return [];
    }
    const seasonCount = new Set(member.roles.map(({ season }) => season)).size;
    const detail = [
      capitalized(printed(mainRole(member) ?? '')),
      hasSeasons && seasonCount > 0 && counted(seasonCount, 'saison'),
    ];
    return [{ player, detail: detail.filter(Boolean).join(' · ') }];
  });
}

/** To have founded the group matters the most; otherwise, the last known role. */
function mainRole({ roles }: GroupMember): string | null {
  const known = roles
    .map(({ role }) => role)
    .filter((role): role is string => !!role);
  return known.find((role) => /fondat/i.test(role)) ?? known.at(-1) ?? null;
}
