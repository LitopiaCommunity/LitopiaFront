import {
  EventPage,
  GroupPage,
  Media,
  PlacePage,
  SeasonPage,
  WorldPage,
} from '../apis/archive-api';
import {
  PageSeo,
  shortenDescription,
  TITLE_SUFFIX,
} from '../utils/seo.service';
import { playerHeadFile, publicArchiveFile } from './archive-file';
import { seasonYears } from './dates';
import {
  eventSentence,
  groupSentence,
  placeSentence,
  PlayerFacts,
  playerSentence,
  seasonSentence,
  worldSentence,
} from './fact-sentence';
import { plainText } from './french-text';
import { ofWorld } from './labels';
import { refTable } from './refs';
import {
  eventData,
  groupData,
  listData,
  placeData,
  playerData,
  seasonData,
  worldData,
} from './structured-data';
import { Crumb, withWorld, worldName } from './trail';

/** The title, the description, the image and the structured data of each type of fiche. */

/** A shorter description is completed with the fact sentence. */
const MIN_DESCRIPTION = 70;

type PageImage = Pick<PageSeo, 'image' | 'imageAlt'>;

export function seasonSeo(view: SeasonPage): PageSeo {
  const { season } = view;
  const image = mainImage(view.media);
  const description = describe(
    season.summary ?? season.description,
    seasonSentence(view),
  );
  return {
    title: `${season.shortName} (${seasonYears(season)})${TITLE_SUFFIX}`,
    description,
    type: 'article',
    ...image,
    jsonLd: seasonData(view, { description, ...image }),
  };
}

export function eventSeo(view: EventPage): PageSeo {
  const { event } = view;
  const image = mainImage(view.media);
  const description = describe(
    event.summary ?? event.story,
    eventSentence(view),
  );
  return {
    title:
      withWorld(event.title, worldName(event.season, refTable(view.refs))) +
      TITLE_SUFFIX,
    description,
    type: 'article',
    ...image,
    jsonLd: eventData(view, { description, ...image }),
  };
}

export function placeSeo(view: PlacePage): PageSeo {
  const { place } = view;
  const image = place.vignette
    ? { image: publicArchiveFile(place.vignette), imageAlt: place.name }
    : mainImage(view.media);
  const description = describe(place.description, placeSentence(view));
  return {
    title:
      withWorld(place.name, worldName(place.season, refTable(view.refs))) +
      TITLE_SUFFIX,
    description,
    type: 'article',
    ...image,
    jsonLd: placeData(view, { description, ...image }),
  };
}

export function groupSeo(view: GroupPage): PageSeo {
  const { group } = view;
  const image = mainImage(view.media);
  const description = describe(
    group.summary ?? group.description,
    groupSentence(view),
  );
  return {
    title: group.name + TITLE_SUFFIX,
    description,
    type: 'article',
    ...image,
    jsonLd: groupData(view, { description, ...image }),
  };
}

export function playerSeo(view: PlayerFacts): PageSeo {
  const { player } = view;
  const image = player.mcUuid
    ? {
        image: publicArchiveFile(playerHeadFile(player.mcUuid, 256)),
        imageAlt: player.name,
      }
    : mainImage(view.media);
  const description = describe(
    player.summary ?? player.presentation,
    playerSentence(view),
  );
  return {
    title: `${player.name}, joueur de Litopia`,
    description,
    type: 'profile',
    ...image,
    jsonLd: playerData(view, { description, ...image }),
  };
}

export function worldSeo(view: WorldPage): PageSeo {
  const { world } = view;
  const image = world.image
    ? { image: publicArchiveFile(world.image.src), imageAlt: world.name }
    : {};
  const description = worldSentence(view);
  return {
    title: `${worldTitle(view)}${TITLE_SUFFIX}`,
    description,
    ...image,
    jsonLd: worldData(view, { description, ...image }),
  };
}

/** « Les 307 lieux de la saison 4 » */
export function worldTitle({ world, places }: WorldPage): string {
  const count = places.length > 1 ? `${places.length} ` : '';
  return `Les ${count}lieux ${ofWorld(world.id, world.shortName)}`;
}

export function listSeo(
  page: Crumb,
  title: string,
  description: string,
): PageSeo {
  return { title, description, jsonLd: listData(page, { description }) };
}

function describe(text: string | null, factSentence: string): string {
  const description = plainText(text ?? '');
  return shortenDescription(
    description.length < MIN_DESCRIPTION
      ? `${description} ${factSentence}`.trim()
      : description,
  );
}

/** The archive puts the best image first, and videos last. */
function mainImage([first]: readonly Media[]): PageImage {
  return first?.kind === 'image'
    ? {
        image: publicArchiveFile(first.src),
        imageAlt: first.caption ?? undefined,
      }
    : {};
}
