import { EventCard, GroupPage, GroupType } from '../../apis/archive-api';
import {
  CommonEvents,
  GroupLinks,
  GroupTie,
  NamedGroup,
} from './factions-view';
import { tiesOf } from './group-ties';

/** All that the drawing of the ties of a group needs. */
export interface GroupPageNetwork {
  centre: string;
  groups: NamedGroup[];
  ties: GroupTie[];
  common: CommonEvents[];
  events: EventCard[];
}

/**
 * The ties of the group of a page. As long as the archive does not prepare them, they come from the
 * fiche itself: without the events in common, nor what only the fiches of the others tell.
 */
export function groupPageNetwork(
  page: GroupPage & Partial<GroupLinks>,
): GroupPageNetwork {
  const { group, refs, events } = page;
  const groups = refs
    .filter(({ type }) => type === 'group')
    .map(({ id, slug, name, kind }) => ({
      id,
      slug,
      name,
      type: (kind ?? 'autre') as GroupType,
    }));
  const isNamed = groups.some(({ id }) => id === group.id);
  return {
    centre: group.id,
    groups: isNamed
      ? groups
      : [
          { id: group.id, slug: group.id, name: group.name, type: group.type },
          ...groups,
        ],
    ties: page.ties ?? tiesOf([group]),
    common: page.commonEvents ?? [],
    events,
  };
}
