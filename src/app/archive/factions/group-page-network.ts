import {
  EventCard,
  FicheRef,
  GroupPage,
  GroupTie,
  GroupType,
} from '../../apis/archive-api';
import { NamedGroup } from './factions-view';
import { distinctTies } from './group-ties';

/** All that the drawing of the ties of a group needs. */
export interface GroupPageNetwork {
  centre: string;
  groups: NamedGroup[];
  ties: GroupTie[];
  events: EventCard[];
}

/** The ties of the group of a page, with the names of its neighbours. */
export function groupPageNetwork({
  group,
  ties,
  refs,
  events,
}: GroupPage): GroupPageNetwork {
  const others = refs.filter(
    ({ type, id }) => type === 'group' && id !== group.id,
  );
  return {
    centre: group.id,
    groups: [
      // No link leads to the page that is already open: its slug is never read
      { id: group.id, slug: group.id, name: group.name, type: group.type },
      ...others.map(namedGroup),
    ],
    ties: distinctTies(ties),
    events,
  };
}

function namedGroup({ id, slug, name, kind }: FicheRef): NamedGroup {
  return { id, slug, name, type: (kind ?? 'autre') as GroupType };
}
