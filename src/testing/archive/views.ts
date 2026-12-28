import {
  AtlasPage,
  Chronicles,
  CirclesPage,
  EventPage,
  FactionsPage,
  GalleryPage,
  GroupCards,
  GroupPage,
  NetworkPage,
  PlacePage,
  PlayerPage,
  SeasonGallery,
  SeasonPage,
  SeasonTimeline,
  TimelinePage,
  WorldCard,
  WorldPage,
} from '../../app/apis/archive-api';
import kraftopiaAtlas from './v1/pages/atlas/kraftopia.json';
import s4Atlas from './v1/pages/atlas/s4.json';
import chronicles from './v1/pages/chronicles.json';
import circles from './v1/pages/circles.json';
import c011 from './v1/pages/events/c011-a-qui-appartient-cette-ile.json';
import s8Record from './v1/pages/events/x-log-s8-record.json';
import factions from './v1/pages/factions.json';
import gallery from './v1/pages/gallery.json';
import noelGallery from './v1/pages/gallery/noel.json';
import groupCards from './v1/pages/groups.json';
import licorp from './v1/pages/groups/likorp.json';
import zebicorps from './v1/pages/groups/zebicorps.json';
import network from './v1/pages/network.json';
import blackCathedral from './v1/pages/places/crea-2019-2021-cathedrale-noire-aux-vitraux-verts-de-dreidro.json';
import dreidroBase from './v1/pages/places/s4-base-de-dreidro-et-itsvmade.json';
import alexiis from './v1/pages/players/alexiis.json';
import dreidro from './v1/pages/players/dreidro.json';
import oubliee from './v1/pages/seasons/oubliee.json';
import s4 from './v1/pages/seasons/s4.json';
import s8 from './v1/pages/seasons/s8.json';
import timeline from './v1/pages/timeline.json';
import s2Timeline from './v1/pages/timeline/s2.json';
import worldCards from './v1/pages/worlds.json';
import kraftopiaPlaces from './v1/pages/worlds/kraftopia.json';
import s1Places from './v1/pages/worlds/s1.json';

/**
 * Real views of the archive: for each type, a fiche with a lot to show and one with almost nothing.
 * The other files of v1/pages only serve check-site; vue-incomplete.json is broken on purpose.
 */

export const SEASONS = {
  rich: s4 as unknown as SeasonPage,
  /** Without summary, story nor highlights. */
  poor: s8 as unknown as SeasonPage,
  /** Its description is not Markdown. */
  oubliee: oubliee as unknown as SeasonPage,
};

export const EVENTS = {
  rich: c011 as unknown as EventPage,
  poor: s8Record as unknown as EventPage,
};

export const PLACES = {
  rich: dreidroBase as unknown as PlacePage,
  /** On a creative server, without any image of its time. */
  poor: blackCathedral as unknown as PlacePage,
};

export const GROUPS = {
  rich: licorp as unknown as GroupPage,
  /** Without members. */
  poor: zebicorps as unknown as GroupPage,
};

export const PLAYERS = {
  rich: dreidro as unknown as PlayerPage,
  poor: alexiis as unknown as PlayerPage,
};

export const WORLDS = {
  rich: kraftopiaPlaces as unknown as WorldPage,
  /** A single place. */
  poor: s1Places as unknown as WorldPage,
};

/** The worlds as the 3D map shows them. */
export const ATLASES = {
  /** Some of its places and routes: in each dimension, without height, framing or coordinates. */
  rich: s4Atlas as unknown as AtlasPage,
  /** Its map is lost. */
  poor: kraftopiaAtlas as unknown as AtlasPage,
};

export const LISTS = {
  chronicles: chronicles as unknown as Chronicles,
  worlds: worldCards as unknown as WorldCard[],
  groups: groupCards as unknown as GroupCards,
  /** All the seasons, but only the places of Kraftopia, of the season 1 and of ATLASES.rich. */
  circles: circles as unknown as CirclesPage,
  factions: factions as unknown as FactionsPage,
  /** Dreidro, those he is linked to and a few others; three players without any tie. */
  network: network as unknown as NetworkPage,
  /** All the seasons, but only the events of Kraftopia, 2, Noël, Litorona and Ultime. */
  timeline: timeline as unknown as TimelinePage,
  /** All the seasons, with three pictures at most. */
  gallery: gallery as unknown as GalleryPage,
};

/** What the lists ask for, season by season. */
export const SEASON_PARTS = {
  /** The 35 events of the season 2. */
  timeline: s2Timeline as unknown as SeasonTimeline,
  /** The 28 pictures of the season of Christmas. */
  gallery: noelGallery as unknown as SeasonGallery,
};
