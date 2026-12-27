import {
  GroupRelationType,
  GroupType,
  PlaceSeason,
} from '../../apis/archive-api';

/**
 * What the archive is expected to publish about the groups: v1/pages/factions.json, and the links
 * between groups on the page of each of them. To be replaced by the generated client once it has them.
 */

export interface FactionsView {
  groups: FactionGroup[];
  players: FactionPlayer[];
  /** Between all the groups. Each one is told once, whichever fiche tells it. */
  ties: GroupTie[];
}

/** The little that is needed to name a group and to draw it. */
export interface NamedGroup {
  id: string;
  slug: string;
  name: string;
  type: GroupType;
}

export interface FactionGroup extends NamedGroup {
  /** The seasons when it lived, in their order. */
  seasons: GroupSeasonCount[];
}

export interface GroupSeasonCount {
  season: PlaceSeason;
  /** Its events of the season. Null: the archive does not say. */
  eventCount: number | null;
}

export interface FactionPlayer {
  id: string;
  slug: string;
  name: string;
  mcUuid: string | null;
  /** The seasons when he played. */
  seasons: PlaceSeason[];
  eventCount: number | null;
  /** The group he followed the longest. Null: none is known. */
  group: string | null;
  /**
   * His side of each season: among his groups of the time, the one he followed the longest, the staff
   * last. Null: the archive does not say.
   */
  seasonGroups: PlayerSeasonGroup[] | null;
}

export interface PlayerSeasonGroup {
  season: PlaceSeason;
  group: string;
}

/** What links two groups. It reads « `from` est allié de `to` », « `from` succède à `to` »… */
export interface GroupTie {
  from: string;
  to: string;
  type: GroupRelationType;
  /** False when it goes both ways (allies), or when the archive does not say which way it goes. */
  directed: boolean;
  seasons: PlaceSeason[];
  /** What happened between them, one sentence per episode. */
  notes: string[];
}

/** The events that the group of the page shares with another one, the most important first. */
export interface CommonEvents {
  group: string;
  /** Their ids: their cards are already in the page of the group. */
  events: string[];
}

/** What the page of a group is expected to say about its ties (GroupPage). */
export interface GroupLinks {
  ties: GroupTie[];
  commonEvents: CommonEvents[];
}
