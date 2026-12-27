import {
  FicheRef,
  PlayerLink,
  PlayerLinkType,
  PlayerPage,
} from '../../../apis/archive-api';
import { capitalized, enumerate } from '../../french-text';
import { PLAYER_TIES } from '../../labels';
import { namesOf, RefTable } from '../../refs';
import { SEASON_COLORS } from '../../season-colors';

/** The types of links, clockwise from the top of the star: from the warmest to the coldest. */
export const TIE_TYPES: readonly PlayerLinkType[] = [
  'amour',
  'famille',
  'ami',
  'coequipier',
  'rival',
  'ennemi',
];

/** Of the types that link two players, the one that says the most about them. */
const STRONGEST_FIRST: readonly PlayerLinkType[] = [
  'amour',
  'famille',
  'ennemi',
  'rival',
  'ami',
  'coequipier',
];

/** The events or the seasons shared from which a player is as close as can be. */
const MANY_EVENTS = 50;
const MANY_SEASONS = 5;

const MAX_COMPANIONS = 5;

/** What links two players: one of the links of the archive. */
export interface Tie {
  type: PlayerLinkType;
  seasonIds: readonly string[];
  seasonNames: readonly string[];
  note: string | null;
  /** The archive only has a clue of it. */
  isGuess: boolean;
}

/** Someone around a player, once, whatever the number of their links. */
export interface RelatedPlayer {
  player: FicheRef;
  /** The strongest first. */
  ties: readonly Tie[];
  /** The type of the strongest one. */
  type: PlayerLinkType;
  /** How many events name them both; null if the archive does not tell. */
  sharedEvents: number | null;
  /** From 0 to 1. */
  closeness: number;
}

export interface Companion {
  player: FicheRef;
  events: number;
}

/** All that surrounds a player. */
export interface Relations {
  player: { name: string; mcUuid: string | null };
  /** By type of link, the closest first. */
  people: readonly RelatedPlayer[];
  /** Those he met the most: only for a player without any link. */
  companions: readonly Companion[];
}

/** What a view tells of the relations of a player. The archive adds `companions` in its 0.10.0. */
type PageWithLinks = Pick<PlayerPage, 'player'> & {
  companions?: readonly { player: string; events: number }[];
};

/** Null when there is nothing to show: the page then leaves out the whole section. */
export function relationsOf(
  { player, companions = [] }: PageWithLinks,
  refs: RefTable,
): Relations | null {
  const events = new Map(companions.map((met) => [met.player, met.events]));
  const people = peopleOf(player.links, refs, events);
  const met =
    people.length > 0 ? [] : companionsOf(companions, refs, MAX_COMPANIONS);
  return people.length > 0 || met.length > 0
    ? {
        player: { name: player.name, mcUuid: player.mcUuid },
        people,
        companions: met,
      }
    : null;
}

function peopleOf(
  links: readonly PlayerLink[],
  refs: RefTable,
  events: ReadonlyMap<string, number>,
): RelatedPlayer[] {
  const linksByPlayer = new Map<string, PlayerLink[]>();
  for (const link of links) {
    linksByPlayer.set(link.player, [
      ...(linksByPlayer.get(link.player) ?? []),
      link,
    ]);
  }
  return [...linksByPlayer]
    .flatMap(([id, links]) => {
      const player = refs.get(id);
      return player
        ? [relatedPlayer(player, links, refs, events.get(id) ?? null)]
        : [];
    })
    .sort(
      (a, b) =>
        TIE_TYPES.indexOf(a.type) - TIE_TYPES.indexOf(b.type) ||
        closestFirst(a, b),
    );
}

function relatedPlayer(
  player: FicheRef,
  links: readonly PlayerLink[],
  refs: RefTable,
  sharedEvents: number | null,
): RelatedPlayer {
  const ties = links
    .map((link) => toTie(link, refs))
    .sort(
      (a, b) =>
        STRONGEST_FIRST.indexOf(a.type) - STRONGEST_FIRST.indexOf(b.type),
    );
  const seasonCount = new Set(ties.flatMap(({ seasonIds }) => seasonIds)).size;
  // The root: from 1 to 10 events there is more to see than from 41 to 50
  const closeness =
    sharedEvents === null
      ? seasonCount / MANY_SEASONS
      : Math.sqrt(sharedEvents / MANY_EVENTS);
  return {
    player,
    ties,
    type: ties[0].type,
    sharedEvents,
    closeness: Math.min(1, closeness),
  };
}

function toTie(link: PlayerLink, refs: RefTable): Tie {
  return {
    type: link.type,
    seasonIds: link.seasons,
    seasonNames: namesOf(link.seasons, refs),
    note: link.note,
    isGuess: link.confidence === 'approx',
  };
}

function companionsOf(
  companions: readonly { player: string; events: number }[],
  refs: RefTable,
  max: number,
): Companion[] {
  return companions
    .flatMap(({ player: id, events }) => {
      const player = refs.get(id);
      return player && events > 0 ? [{ player, events }] : [];
    })
    .sort((a, b) => b.events - a.events || byName(a.player, b.player))
    .slice(0, max);
}

/** Never a tie, so that the server and the browser always agree. */
export function closestFirst(a: RelatedPlayer, b: RelatedPlayer): number {
  return b.closeness - a.closeness || byName(a.player, b.player);
}

function byName(a: FicheRef, b: FicheRef): number {
  return a.name.localeCompare(b.name, 'fr') || (a.id < b.id ? -1 : 1);
}

/** What the visitor puts forward: a type of link, or a season. */
export type RelationFilter =
  | { type: PlayerLinkType; season?: undefined }
  | { season: string; type?: undefined };

export function tieMatches(tie: Tie, filter: RelationFilter | null): boolean {
  return (
    !filter ||
    (filter.type
      ? tie.type === filter.type
      : tie.seasonIds.includes(filter.season!))
  );
}

export function matches(
  { ties }: RelatedPlayer,
  filter: RelationFilter | null,
): boolean {
  return ties.some((tie) => tieMatches(tie, filter));
}

/** The seasons of all the links, in the order of time. */
export function seasonsOf(people: readonly RelatedPlayer[]): string[] {
  const lived = new Set(
    people.flatMap(({ ties }) => ties.flatMap(({ seasonIds }) => seasonIds)),
  );
  return Object.keys(SEASON_COLORS).filter((id) => lived.has(id));
}

/** « Ami et coéquipier, Saison 4 · Saison 6 », for those who do not see the lines. */
export function tieSentence({ ties }: RelatedPlayer): string {
  const types = [...new Set(ties.map(({ type }) => PLAYER_TIES[type]))];
  const seasons = [...new Set(ties.flatMap(({ seasonNames }) => seasonNames))];
  return [
    capitalized(enumerate(types.map((type) => type.toLowerCase()))),
    seasons.join(' · '),
  ]
    .filter(Boolean)
    .join(', ');
}
