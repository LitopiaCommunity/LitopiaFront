import {
  Confidence,
  FicheRef,
  PlayerLink,
  PlayerLinkType,
  PlayerPage,
} from '../../../apis/archive-api';
import { capitalized, enumerate } from '../../french-text';
import { LINK_DOUBTS, PLAYER_TIES } from '../../labels';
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

const SUREST_FIRST: readonly Confidence[] = ['sûr', 'probable', 'approx'];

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
  confidence: Confidence;
  /** The name of the one whose fiche tells it, when it is not the player in the middle. */
  toldBy: string | null;
}

/** All the links of one type between two players: a single line of the star. */
export interface TypedTies {
  type: PlayerLinkType;
  ties: readonly Tie[];
  /** Of the surest one. */
  confidence: Confidence;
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
  player: { slug: string; name: string; mcUuid: string | null };
  /** By type of link, the closest first. */
  people: readonly RelatedPlayer[];
  /** Those he met the most: only for a player without any link. */
  companions: readonly Companion[];
}

/** What a view tells of the relations of a player. */
type PageWithLinks = Pick<
  PlayerPage,
  'player' | 'receivedLinks' | 'companions'
>;

/** A link of the archive, on the fiche of the player or only on the one of the other. */
interface ToldLink {
  link: PlayerLink;
  isReceived: boolean;
}

/** Null when there is nothing to show: the page then leaves out the whole section. */
export function relationsOf(
  { player, receivedLinks, companions }: PageWithLinks,
  refs: RefTable,
): Relations | null {
  const events = new Map(companions.map((met) => [met.player, met.events]));
  const links = [
    ...player.links.map((link) => ({ link, isReceived: false })),
    ...receivedLinks.map((link) => ({ link, isReceived: true })),
    // The archive may know a new type before the site: it has neither words nor place for it
  ].filter(({ link }) => TIE_TYPES.includes(link.type));
  const people = peopleOf(links, refs, events);
  const met =
    people.length > 0 ? [] : companionsOf(companions, refs, MAX_COMPANIONS);
  return people.length > 0 || met.length > 0
    ? {
        player: {
          slug: player.id,
          name: player.name,
          mcUuid: player.mcUuid,
        },
        people,
        companions: met,
      }
    : null;
}

function peopleOf(
  links: readonly ToldLink[],
  refs: RefTable,
  events: ReadonlyMap<string, number>,
): RelatedPlayer[] {
  const linksByPlayer = new Map<string, ToldLink[]>();
  for (const told of links) {
    const { player } = told.link;
    linksByPlayer.set(player, [...(linksByPlayer.get(player) ?? []), told]);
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
  links: readonly ToldLink[],
  refs: RefTable,
  sharedEvents: number | null,
): RelatedPlayer {
  const ties = links
    .map((told) => toTie(told, player, refs))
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

function toTie(
  { link, isReceived }: ToldLink,
  { name }: FicheRef,
  refs: RefTable,
): Tie {
  return {
    type: link.type,
    seasonIds: link.seasons,
    seasonNames: namesOf(link.seasons, refs),
    note: link.note,
    confidence: link.confidence,
    toldBy: isReceived ? name : null,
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

/** The strongest type first. */
export function tiesByType({ ties }: RelatedPlayer): TypedTies[] {
  return [...new Set(ties.map(({ type }) => type))].map((type) => {
    const ofType = ties.filter((tie) => tie.type === type);
    const confidence = SUREST_FIRST.find((level) =>
      ofType.some((tie) => tie.confidence === level),
    )!;
    return { type, ties: ofType, confidence };
  });
}

/** Null when the archive is sure of it. */
export function doubtOf(confidence: Confidence): string | null {
  return confidence === 'sûr' ? null : LINK_DOUBTS[confidence];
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

/** « Ami (lien probable) et coéquipier, Saison 4 · Saison 6 », for those who do not see the lines. */
export function tieSentence(person: RelatedPlayer): string {
  const types = tiesByType(person).map(({ type, confidence }) => {
    const doubt = doubtOf(confidence);
    return `${PLAYER_TIES[type]}${doubt ? ` (${doubt})` : ''}`.toLowerCase();
  });
  const seasons = [
    ...new Set(person.ties.flatMap(({ seasonNames }) => seasonNames)),
  ];
  return [capitalized(enumerate(types)), seasons.join(' · ')]
    .filter(Boolean)
    .join(', ');
}
