import { PlayerCard } from '../../../apis/archive-api';
import { fichePath } from '../../../archive/fiche-path';
import { simplified } from '../../../archive/french-text';

/** A line of the general leaderboard, as the game answers it: its names are French (packages/shared/src/api.ts there). */
interface Standing {
  rang: number;
  pseudo: string;
  points: number;
  or: number;
  argent: number;
  bronze: number;
}

/** A line of the leaderboard on the site. */
export interface RankedPlayer {
  rank: number;
  name: string;
  points: number;
  /** Gold, silver, bronze. */
  medals: readonly number[];
  /** Null for a player that the archive does not know. */
  path: string | null;
  mcUuid: string | null;
}

/** The first lines of an answer of the game. Empty for an answer that cannot be read: it is another site. */
export function readStandings(answer: unknown, max: number): Standing[] {
  const lines = (answer as { classement?: unknown } | null)?.classement;
  return Array.isArray(lines) ? lines.filter(isStanding).slice(0, max) : [];
}

function isStanding(line: unknown): line is Standing {
  const { pseudo, ...numbers } = (line ?? {}) as Partial<Standing>;
  return (
    typeof pseudo === 'string' &&
    [
      numbers.rang,
      numbers.points,
      numbers.or,
      numbers.argent,
      numbers.bronze,
    ].every(Number.isFinite)
  );
}

/** With their page and their head, for those that the archive knows by this name. */
export function rankedPlayers(
  standings: readonly Standing[],
  cards: readonly PlayerCard[],
): RankedPlayer[] {
  return standings.map(({ rang, pseudo, points, or, argent, bronze }) => {
    const card = cards.find(({ name, mcName }) =>
      [name, mcName].some(
        (known) => known && simplified(known) === simplified(pseudo),
      ),
    );
    return {
      rank: rang,
      name: pseudo,
      points,
      medals: [or, argent, bronze],
      path: card ? fichePath('player', card.slug) : null,
      mcUuid: card?.mcUuids[0] ?? null,
    };
  });
}
