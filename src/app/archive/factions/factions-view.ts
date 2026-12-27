import {
  GroupRelationType,
  GroupType,
  PlaceSeason,
} from '../../apis/archive-api';

/**
 * What the charts of the groups need. These are the names and the shapes of the archive 0.10.0
 * (v1/pages/factions.json, and `ties` on the page of a group), without what the charts do not read. To be
 * replaced by the generated client once it has them; null is then only for `factionsFromCards`.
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
  /** The group he followed the longest; the staff only counts without any other. Null: none is known. */
  mainGroup: string | null;
  /** The same, season by season; without those when he had none. Null: the archive does not say. */
  groupBySeason: Partial<Record<PlaceSeason, string>> | null;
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
  notes: GroupTieNote[];
  /** The events that they share, the most important first. */
  events: string[];
}

export interface GroupTieNote {
  text: string;
  seasons: PlaceSeason[];
  /** The groups whose fiche says it. */
  toldBy: string[];
}
