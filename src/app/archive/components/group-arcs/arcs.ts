import { GroupType } from '../../../apis/archive-api';
import { LivedGroup } from '../../factions/factions-view';
import { shortGroupName } from '../../factions/group-name';
import { capitalized, counted, enumerate } from '../../french-text';
import { groupType, theWorld } from '../../labels';
import { SeasonCard } from '../../season-cards.service';

/** The palest block, for a season without any event, in percents of the colour. */
const MIN_STRENGTH = 35;

/** A season of a group. */
export interface ArcBlock {
  /** Its column. */
  index: number;
  /** The figure written on it, if there is one. */
  count: string;
  /** How much of the colour it takes, in percents: the more events, the stronger. */
  strength: number;
  /** « La saison 5 : 9 événements » */
  label: string;
}

/** The seasons that a group spent asleep, between two of its blocks. */
export interface ArcGap {
  from: number;
  to: number;
}

export interface ArcRow {
  group: LivedGroup;
  /** As written in the chart. */
  name: string;
  type: string;
  blocks: ArcBlock[];
  gaps: ArcGap[];
  /** The whole row, for a screen reader. */
  description: string;
}

export interface ArcFilter {
  /** Null: all of them. */
  type: GroupType | null;
  /** Only the groups that lived for several seasons. */
  lasting: boolean;
}

export function filteredGroups(
  groups: readonly LivedGroup[],
  { type, lasting }: ArcFilter,
): LivedGroup[] {
  return groups.filter(
    (group) =>
      (!type || group.type === type) && (!lasting || group.seasons.length > 1),
  );
}

/** The number of events of the busiest season of a group: the strongest colour. */
export function busiestOf(groups: readonly LivedGroup[]): number {
  return Math.max(
    1,
    ...groups.flatMap(({ seasons }) =>
      seasons.map(({ eventCount }) => eventCount),
    ),
  );
}

/**
 * One row per group: the oldest first, and the longest-lived first among those of the same age.
 * `busiest` comes from all the groups, so that a filter does not change the colours.
 */
export function arcRows(
  groups: readonly LivedGroup[],
  seasons: readonly SeasonCard[],
  busiest: number,
): ArcRow[] {
  const columns = new Map(seasons.map(({ id }, index) => [id, index]));
  return groups
    .map((group) => {
      const blocks = group.seasons
        .flatMap((lived) => {
          const index = columns.get(lived.season);
          return index === undefined
            ? []
            : [blockOf(lived, index, seasonName(seasons[index]), busiest)];
        })
        .sort((a, b) => a.index - b.index);
      return {
        group,
        name: shortGroupName(group.name),
        type: groupType(group.type).label,
        blocks,
        gaps: gapsOf(blocks),
        description: enumerate(blocks.map(({ label }) => label)),
      };
    })
    .filter(({ blocks }) => blocks.length > 0)
    .sort(
      (a, b) =>
        a.blocks[0].index - b.blocks[0].index ||
        b.blocks.length - a.blocks.length ||
        a.name.localeCompare(b.name, 'fr'),
    );
}

function blockOf(
  { eventCount }: LivedGroup['seasons'][number],
  index: number,
  seasonName: string,
  busiest: number,
): ArcBlock {
  return {
    index,
    count: eventCount > 0 ? String(eventCount) : '',
    strength: Math.round(
      MIN_STRENGTH +
        // The square root: most seasons have a few events, and one has thirty
        (100 - MIN_STRENGTH) * Math.sqrt(eventCount / busiest),
    ),
    label: `${seasonName} : ${eventCount > 0 ? counted(eventCount, 'événement') : 'aucun événement'}`,
  };
}

function seasonName({ id, name }: SeasonCard): string {
  return capitalized(theWorld(id, name));
}

function gapsOf(blocks: readonly ArcBlock[]): ArcGap[] {
  return blocks.slice(1).flatMap(({ index }, previous) => {
    const from = blocks[previous].index + 1;
    return index > from ? [{ from, to: index }] : [];
  });
}
