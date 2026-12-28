import {
  EventPage,
  GroupPage,
  PlacePage,
  PlayerPage,
  SeasonPage,
  WorldPage,
} from '../apis/archive-api';
import { fichePath, LIST_PATHS, worldPath } from './fiche-path';
import { simplified } from './french-text';
import { RefTable, refTable } from './refs';

export interface Crumb {
  name: string;
  path: string;
}

/** From the list to the page itself. The one before the last is where « Retour » leads. */
export type Trail = readonly Crumb[];

export const CHRONICLES: Crumb = {
  name: 'Chroniques',
  path: LIST_PATHS.chronicles,
};
export const TIMELINE: Crumb = {
  name: 'Frise chronologique',
  path: LIST_PATHS.timeline,
};
export const GALLERY: Crumb = { name: 'Galerie', path: LIST_PATHS.gallery };
export const WORLDS: Crumb = { name: 'Lieux', path: LIST_PATHS.worlds };
export const GROUPS: Crumb = { name: 'Groupes', path: LIST_PATHS.groups };
export const MEMBERS: Crumb = { name: 'Membres', path: LIST_PATHS.members };

/** « Le World Tour (Saison 4) ». Some names already say their season: « Spawn de la Saison 4 ». */
export function withWorld(name: string, world: string): string {
  return tellsWorld(name, world) ? name : `${name} (${world})`;
}

export function tellsWorld(name: string, world: string): boolean {
  return simplified(name).includes(simplified(world));
}

export function seasonTrail({ season }: SeasonPage): Trail {
  return [
    CHRONICLES,
    { name: season.shortName, path: fichePath('season', season.id) },
  ];
}

export function eventTrail({ event, refs }: EventPage): Trail {
  return [
    CHRONICLES,
    {
      name: worldName(event.season, refTable(refs)),
      path: fichePath('season', event.season),
    },
    { name: event.title, path: fichePath('event', event.slug) },
  ];
}

/** With the place that holds it: from a house, « Retour » leads to its village. */
export function placeTrail({ place, refs }: PlacePage): Trail {
  const table = refTable(refs);
  const parent = place.parent && table.get(place.parent);
  return [
    WORLDS,
    { name: worldName(place.season, table), path: worldPath(place.season) },
    ...(parent
      ? [{ name: parent.name, path: fichePath('place', parent.slug) }]
      : []),
    { name: place.name, path: fichePath('place', place.slug) },
  ];
}

export function worldTrail({ world }: WorldPage): Trail {
  return [WORLDS, { name: world.shortName, path: worldPath(world.id) }];
}

export function groupTrail({ group }: GroupPage): Trail {
  return [GROUPS, { name: group.name, path: fichePath('group', group.id) }];
}

export function playerTrail({ player }: Pick<PlayerPage, 'player'>): Trail {
  return [MEMBERS, { name: player.name, path: fichePath('player', player.id) }];
}

/** « Saison 4 », « Créatif 2019-2021 » */
export function worldName(id: string, refs: RefTable): string {
  return refs.get(id)?.name ?? id;
}
