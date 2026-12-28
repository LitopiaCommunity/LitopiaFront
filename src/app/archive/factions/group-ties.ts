import { GroupTie } from '../../apis/archive-api';

/**
 * A branch is often said to be « membre de » its parent company too: it is the same tie, told once. If
 * need be, « membre de » tells which of the two is the branch.
 */
export function distinctTies(ties: readonly GroupTie[]): GroupTie[] {
  return ties
    .filter((member) => !ties.some((tie) => isBranchOf(tie, member)))
    .map((tie) => {
      const member = ties.find((one) => isBranchOf(tie, one));
      if (!member) {
        return tie;
      }
      const { from, to } = tie.directed ? tie : member;
      return {
        ...tie,
        from,
        to,
        directed: true,
        seasons: [...new Set([...tie.seasons, ...member.seasons])],
        notes: [...tie.notes, ...member.notes],
        events: [...new Set([...tie.events, ...member.events])],
      };
    });
}

function isBranchOf(tie: GroupTie, member: GroupTie): boolean {
  return (
    tie.type === 'filiale' &&
    member.type === 'membre-de' &&
    pairOf(tie) === pairOf(member)
  );
}

/** The same for both directions. */
export function pairOf({ from, to }: Pick<GroupTie, 'from' | 'to'>): string {
  return [from, to].sort().join(' ');
}
