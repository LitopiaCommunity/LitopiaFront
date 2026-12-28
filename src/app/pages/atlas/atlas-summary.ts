import {
  AtlasPage,
  AtlasPlace,
  Route,
  WorldCard,
} from '../../apis/archive-api';
import { listSeo } from '../../archive/fiche-seo';
import { atlasPath } from '../../archive/fiche-path';
import { counted, formatNumber } from '../../archive/french-text';
import { ofWorld, ofWorldOfLitopia, theWorld } from '../../archive/labels';
import { PageSeo, TITLE_SUFFIX } from '../../utils/seo.service';
import { landmarksOf } from './atlas-places';

const MOST_LANDMARKS = 12;

/** What the page says of a world before its places are there: the server writes nothing more. */
export interface AtlasSummary {
  world: WorldCard;
  /** Those that have a place on the map. */
  placedCount: number;
  routeCount: number;
  /** In blocks, all the routes together. */
  routeLength: number;
  landmarks: AtlasPlace[];
}

/** What the page shows. The places of the first page come after it, in a request of their own. */
export interface AtlasView extends AtlasSummary {
  whole: Whole | null;
}

export interface Whole {
  places: readonly AtlasPlace[];
  routes: readonly Route[];
}

export function summaryOf({ world, places, routes }: AtlasPage): AtlasSummary {
  return {
    world,
    placedCount: places.filter(({ coord }) => coord).length,
    routeCount: routes.length,
    routeLength: routes.reduce((sum, { length }) => sum + length, 0),
    landmarks: landmarksOf(places, MOST_LANDMARKS),
  };
}

/** The season that is being played has no archive yet: its map is the live one. */
export function isBeingPlayed({ type, map, end }: WorldCard): boolean {
  return type === 'season' && !map && !end;
}

export function atlasTitle({ id, shortName }: WorldCard): string {
  return `L’Atlas ${ofWorld(id, shortName)}`;
}

export function atlasLead(summary: AtlasSummary): string {
  const { world, placedCount, routeCount, routeLength } = summary;
  const name = ofWorldOfLitopia(world.id, world.shortName);
  if (isBeingPlayed(world)) {
    return `Le monde ${name} est encore habité : voici sa carte, en direct, avec ses joueurs.`;
  }
  if (!world.map) {
    return `La carte ${name} est perdue. Ses lieux, eux, ont gardé leur histoire.`;
  }
  const places = counted(placedCount, 'lieu', 'lieux');
  if (world.map.terrainOnly) {
    return `La carte finale ${name} est perdue. Celle-ci montre le monde avant les constructions, et où se trouvaient ${places}.`;
  }
  const routes =
    routeCount > 0
      ? ` et ${counted(routeCount, 'chemin')} (${formatNumber(routeLength)} blocs)`
      : '';
  return `Le monde ${name} en 3D, avec ${places} à leur place${routes}.`;
}

export function atlasSeo(summary: AtlasSummary): PageSeo {
  const { world } = summary;
  const title = atlasTitle(world);
  return listSeo(
    { name: title, path: atlasPath(world.id) },
    `${title}, la carte 3D${TITLE_SUFFIX}`,
    atlasLead(summary),
  );
}

/** « Les hauts lieux de la saison 4 » */
export function landmarksTitle({ id, shortName }: WorldCard): string {
  return `Les hauts lieux ${ofWorld(id, shortName)}`;
}

export function storyTitle({ id, shortName }: WorldCard): string {
  return `Découvrir ${theWorld(id, shortName)}`;
}
