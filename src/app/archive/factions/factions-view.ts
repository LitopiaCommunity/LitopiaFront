import {
  FactionGroup,
  FactionPlayer,
  FactionSeason,
  GroupTie,
} from '../../apis/archive-api';

/** The little that is needed to name a group and to draw it. */
export type NamedGroup = Pick<FactionGroup, 'id' | 'slug' | 'name' | 'type'>;

/** A group with the seasons when it lived, in their order. */
export interface LivedGroup extends NamedGroup {
  seasons: Pick<FactionSeason, 'season' | 'eventCount'>[];
}

/** What the charts of the groups read in v1/pages/factions.json. */
export interface FactionsView {
  groups: LivedGroup[];
  players: FactionPlayer[];
  /** Between all the groups, each one once. */
  ties: GroupTie[];
}
