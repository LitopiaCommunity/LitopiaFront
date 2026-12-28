import {
  EventPage,
  GroupPage,
  PlacePage,
  PlayerPage,
  SeasonPage,
  WorldPage,
} from '../apis/archive-api';
import { SITE_URL } from '../utils/seo.service';
import { machineDate, machineSeasonEnd } from './dates';
import { fichePath } from './fiche-path';
import { foundersOf } from './founders';
import { refsOf, RefTable, refTable } from './refs';
import {
  Crumb,
  eventTrail,
  groupTrail,
  placeTrail,
  playerTrail,
  seasonTrail,
  Trail,
  worldTrail,
} from './trail';

/** Structured data (schema.org) of each type of fiche. */

/** What the page also says in its tags. */
export interface PageSummary {
  description: string;
  image?: string;
}

const LITOPIA = { '@type': 'Organization', name: 'Litopia', url: SITE_URL };

export function seasonData(view: SeasonPage, summary: PageSummary): object {
  const { season } = view;
  const trail = seasonTrail(view);
  return graph(trail, {
    '@type': 'CreativeWorkSeason',
    ...describe(trail, summary),
    name: season.name,
    startDate: machineDate(season.start, season.startPrecision),
    endDate: machineSeasonEnd(season),
    partOfSeries: {
      '@type': 'CreativeWorkSeries',
      name: 'Litopia',
      url: SITE_URL,
    },
  });
}

/** An Article, not an Event: search engines would announce a date to come. */
export function eventData(view: EventPage, summary: PageSummary): object {
  const { event } = view;
  const trail = eventTrail(view);
  return graph(trail, {
    ...article(trail, summary),
    temporalCoverage: machineDate(event.date, event.datePrecision),
    about: people(event.players, refTable(view.refs)),
  });
}

/** An Article, not a Place: it exists only in the game. */
export function placeData(view: PlacePage, summary: PageSummary): object {
  const trail = placeTrail(view);
  return graph(trail, {
    ...article(trail, summary),
    about: people(view.place.owners, refTable(view.refs)),
  });
}

export function groupData(view: GroupPage, summary: PageSummary): object {
  const { group } = view;
  const refs = refTable(view.refs);
  const trail = groupTrail(view);
  return graph(trail, {
    '@type': 'Organization',
    ...describe(trail, summary),
    name: group.name,
    alternateName: group.aliases,
    founder: people(foundersOf(group), refs),
    member: people(
      group.members.map(({ player }) => player),
      refs,
    ),
  });
}

export function playerData(
  view: Omit<PlayerPage, 'events'>,
  summary: PageSummary,
): object {
  const { player } = view;
  const refs = refTable(view.refs);
  const trail = playerTrail(view);
  return graph(trail, {
    '@type': 'ProfilePage',
    url: addressOf(trail),
    mainEntity: clean({
      '@type': 'Person',
      ...describe(trail, summary),
      name: player.name,
      alternateName: view.mcName === player.name ? null : view.mcName,
      memberOf: refsOf(view.groups, refs).map((group) => ({
        '@type': 'Organization',
        name: group.name,
        url: SITE_URL + fichePath('group', group.slug),
      })),
    }),
  });
}

export function worldData(view: WorldPage, summary: PageSummary): object {
  const trail = worldTrail(view);
  return graph(trail, {
    '@type': 'CollectionPage',
    ...describe(trail, summary),
    name: `Les lieux : ${view.world.shortName}`,
  });
}

/** A list page, directly under the home page. */
export function listData(page: Crumb, summary: PageSummary): object {
  return graph([page], {
    '@type': 'CollectionPage',
    ...describe([page], summary),
    name: page.name,
  });
}

function article(trail: Trail, summary: PageSummary): object {
  return {
    '@type': 'Article',
    ...describe(trail, summary),
    headline: trail[trail.length - 1].name,
    inLanguage: 'fr',
    author: LITOPIA,
    publisher: LITOPIA,
  };
}

function describe(trail: Trail, { description, image }: PageSummary): object {
  return { url: addressOf(trail), description, image };
}

function addressOf(trail: Trail): string {
  return SITE_URL + trail[trail.length - 1].path;
}

function people(ids: readonly string[], refs: RefTable): object[] {
  return refsOf(ids, refs).map((player) => ({
    '@type': 'Person',
    name: player.name,
    url: SITE_URL + fichePath('player', player.slug),
  }));
}

function graph(trail: Trail, page: object): object {
  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: SITE_URL + path,
    })),
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [clean(page), breadcrumbs],
  };
}

/** Without the facts that are not known. */
function clean(data: object): object {
  const known = Object.entries(data).filter(
    ([, value]) =>
      value != null && !(Array.isArray(value) && value.length === 0),
  );
  return Object.fromEntries(known);
}
