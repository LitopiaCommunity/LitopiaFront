import { Group, GroupRelationType, PlaceSeason } from '../../apis/archive-api';
import { printed } from '../../pages/groupe/group-text';
import { GroupTie } from './factions-view';

/** What one fiche says of another group. */
interface Statement {
  speaker: string;
  other: string;
  type: GroupRelationType;
  seasons: readonly PlaceSeason[];
  note: string | null;
}

/** A tie being gathered, with the fiche whose words are kept. */
interface GatheredTie extends GroupTie {
  speaker: string;
}

/**
 * The ties that these fiches tell, each one once. Both groups often tell the same tie, each in its own
 * words: only those of the first one are kept, so give the group of the page first.
 */
export function tiesOf(groups: readonly Group[]): GroupTie[] {
  const general = generalStatements(groups);
  const detailed = seasonStatements(groups);
  const ties = new Map<string, GatheredTie>();
  for (const statement of [...general, ...withoutTold(detailed, general)]) {
    const { speaker, other, type, seasons, note } = statement;
    const key = `${pairOf(speaker, other)} ${type}`;
    let tie = ties.get(key);
    if (!tie) {
      tie = {
        from: speaker,
        to: other,
        type,
        // The only one whose direction is sure: « filiale » is written the same way on both fiches
        directed: type === 'membre-de',
        seasons: [],
        notes: [],
        events: [],
        speaker,
      };
      ties.set(key, tie);
    }
    tie.seasons = [...new Set([...tie.seasons, ...seasons])];
    const text = note && printed(note);
    if (text && speaker === tie.speaker) {
      tie.notes.push({ text, seasons: [...seasons], toldBy: [speaker] });
    }
  }
  return distinctTies(
    withDirections([...ties.values()], [...general, ...detailed]).map(toTie),
  );
}

/**
 * A branch is often said to be « membre de » its parent company too: it is the same tie, told once. If
 * need be, « membre de » tells which of the two is the branch.
 */
export function distinctTies(ties: readonly GroupTie[]): GroupTie[] {
  const isBranchOf = (tie: GroupTie, member: GroupTie) =>
    tie.type === 'filiale' &&
    member.type === 'membre-de' &&
    pairOf(tie.from, tie.to) === pairOf(member.from, member.to);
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

function generalStatements(groups: readonly Group[]): Statement[] {
  return groups.flatMap(({ id, relations }) =>
    relations
      .filter(({ group }) => group !== id)
      .map(({ group, type, seasons, note }) => ({
        speaker: id,
        other: group,
        type,
        seasons,
        note,
      })),
  );
}

function seasonStatements(groups: readonly Group[]): Statement[] {
  return groups.flatMap(({ id, bySeason }) =>
    bySeason.flatMap(({ season, relations }) =>
      relations
        .filter(({ group }) => group !== id)
        .map(({ group, type, note }) => ({
          speaker: id,
          other: group,
          type,
          seasons: [season],
          note,
        })),
    ),
  );
}

/** For the same groups in the same season, the general relation is the most accurate. */
function withoutTold(
  detailed: readonly Statement[],
  general: readonly Statement[],
): Statement[] {
  const episode = ({ speaker, other }: Statement, season: PlaceSeason) =>
    `${pairOf(speaker, other)} ${season}`;
  const told = new Set(
    general.flatMap((statement) =>
      statement.seasons.map((season) => episode(statement, season)),
    ),
  );
  return detailed.filter(
    (statement) => !told.has(episode(statement, statement.seasons[0])),
  );
}

/** The fiche of a branch often says elsewhere that it is « membre de » its parent company. */
function withDirections(
  ties: readonly GatheredTie[],
  statements: readonly Statement[],
): GatheredTie[] {
  return ties.map((tie) => {
    const member =
      tie.type === 'filiale' &&
      statements.find(
        ({ type, speaker, other }) =>
          type === 'membre-de' &&
          pairOf(tie.from, tie.to) === pairOf(speaker, other),
      );
    return member
      ? { ...tie, from: member.speaker, to: member.other, directed: true }
      : tie;
  });
}

function toTie(tie: GatheredTie): GroupTie {
  const { from, to, type, directed, seasons, notes, events } = tie;
  return { from, to, type, directed, seasons, notes, events };
}

function pairOf(one: string, other: string): string {
  return [one, other].sort().join(' ');
}
