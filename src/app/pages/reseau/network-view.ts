import {
  Confidence,
  FactionPlayer,
  NetworkPage,
  PlayerLinkType,
  PlayerTie,
  SeasonId,
} from '../../apis/archive-api';
import { TIE_TYPES } from '../../archive/components/relation-star/relations';
import { shortGroupName } from '../../archive/factions/group-name';
import { typeset } from '../../archive/french-text';
import { refTable } from '../../archive/refs';
import { placeHeads, Spot } from './network-layout';

/** The unit of the drawing. On a phone that stands up, it is turned over: see network-camera.ts. */
export const DRAWING = { width: 1000, height: 700 };

/** The side of a head: it grows with the number of players that he knows. */
const SMALLEST_HEAD = 26;
const LARGEST_HEAD = 64;

export interface Someone {
  id: string;
  slug: string;
  name: string;
  mcUuid: string | null;
}

/** A player who is linked to others, and where his head stands. */
export interface NetworkPlayer extends Someone, Spot {
  size: number;
  /** How many players he is linked to. */
  known: number;
  events: number;
  seasons: readonly SeasonId[];
  mainGroup: string | null;
  groupBySeason: Readonly<Record<string, string>>;
}

export interface NetworkNote {
  text: string;
  seasons: readonly SeasonId[];
  /** The only one whose fiche tells it, by his rank; null when both do. */
  teller: number | null;
}

/** What links two players, that are given by their ranks. */
export interface NetworkTie {
  from: number;
  to: number;
  type: PlayerLinkType;
  seasons: readonly SeasonId[];
  confidence: Confidence;
  notes: readonly NetworkNote[];
  events: number;
}

export interface NetworkGroup {
  id: string;
  slug: string;
  name: string;
}

/** What the page shows of the view of the archive, already placed: the browser does not do it again. */
export interface Network {
  /** Those who know the most players first. */
  players: readonly NetworkPlayer[];
  ties: readonly NetworkTie[];
  /** Of the linked players, by name. */
  groups: readonly NetworkGroup[];
  /** « Saison 4 », by its id. */
  seasonNames: Readonly<Record<string, string>>;
  /** Those that no link names yet. */
  alone: readonly Someone[];
}

export function networkOf({
  seasons,
  players,
  ties,
  refs,
}: NetworkPage): Network {
  const names = new Set(players.map(({ id }) => id));
  const known = new Map<string, Set<string>>();
  const drawn = ties.filter(
    // The archive may know a new type before the site: it has neither words nor colour for it
    ({ from, to, type }) =>
      TIE_TYPES.includes(type) && names.has(from) && names.has(to),
  );
  for (const { from, to } of drawn) {
    known.set(from, (known.get(from) ?? new Set()).add(to));
    known.set(to, (known.get(to) ?? new Set()).add(from));
  }
  const countOf = ({ id }: FactionPlayer) => known.get(id)?.size ?? 0;

  const linked = players
    .filter((player) => countOf(player) > 0)
    .sort(
      (a, b) =>
        countOf(b) - countOf(a) ||
        b.eventCount - a.eventCount ||
        (a.id < b.id ? -1 : 1),
    );
  const most = linked.length > 0 ? countOf(linked[0]) : 0;
  const ranks = new Map(linked.map(({ id }, rank) => [id, rank]));
  const lines = drawn.map((tie) => networkTie(tie, ranks));
  const heads = linked.map((player) => ({
    size: headSize(countOf(player), most),
  }));
  const spots = placeHeads(heads, lines, DRAWING);

  const table = refTable(refs);
  const groups = new Set(
    linked.flatMap(({ groupBySeason }) => Object.values(groupBySeason)),
  );
  return {
    players: linked.map((player, rank) => ({
      ...someone(player),
      ...spots[rank],
      ...heads[rank],
      known: countOf(player),
      events: player.eventCount,
      seasons: player.seasons,
      mainGroup: player.mainGroup,
      groupBySeason: player.groupBySeason,
    })),
    ties: lines,
    groups: [...groups]
      .flatMap((id) => table.get(id) ?? [])
      .map(({ id, slug, name }) => ({
        id,
        slug,
        name: typeset(shortGroupName(name)),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    seasonNames: Object.fromEntries(
      seasons.map((id) => [id, table.get(id)?.name ?? id]),
    ),
    alone: players.filter((player) => countOf(player) === 0).map(someone),
  };
}

function someone({ id, slug, name, mcUuid }: FactionPlayer): Someone {
  return { id, slug, name, mcUuid };
}

/** The square root: from 1 to 5 players there is more to see than from 21 to 25. */
function headSize(count: number, most: number): number {
  const part = most > 1 ? Math.sqrt((count - 1) / (most - 1)) : 1;
  return Math.round(SMALLEST_HEAD + (LARGEST_HEAD - SMALLEST_HEAD) * part);
}

function networkTie(
  { from, to, type, seasons, confidence, notes, events }: PlayerTie,
  ranks: ReadonlyMap<string, number>,
): NetworkTie {
  return {
    from: ranks.get(from)!,
    to: ranks.get(to)!,
    type,
    seasons,
    confidence,
    events,
    notes: notes.map(({ text, seasons, toldBy }) => ({
      text,
      seasons,
      teller: toldBy.length === 1 ? (ranks.get(toldBy[0]) ?? null) : null,
    })),
  };
}
