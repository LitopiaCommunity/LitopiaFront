/**
 * What the archive 0.10 says about the 3D maps, until the client in src/app/apis/archive-api is generated
 * from it. These types then come from there, and this file goes.
 */
import {
  Camera,
  FicheRef,
  PlaceCoordinates,
  PlaceType,
  Route,
  WorldCard,
} from '../apis/archive-api';

/** The map of a world, by the name of its season in the archive of the maps. */
export interface WorldMap {
  /** « litopia-s4 » */
  season: string;
  /** The world as it was before the players built in it: the real one is lost. */
  terrainOnly: boolean;
}

export type MappedWorldCard = WorldCard & { map?: WorldMap | null };

/** A place, seen on the map of its world. */
export interface PlaceView {
  /** The id of the place. */
  place: string;
  coord: PlaceCoordinates | null;
  /** Null: to be worked out. */
  camera: Camera | null;
  /** Null: this world has no map. */
  map: WorldMap | null;
}

/** v1/pages/circles.json */
export interface CirclesPage {
  worlds: MappedWorldCard[];
  places: CirclePlace[];
}

export interface CirclePlace extends Pick<FicheRef, 'id' | 'name' | 'thumb'> {
  type: PlaceType;
  /** The id of its season. */
  world: string;
  /** The place that holds it. */
  parent: string | null;
  eventCount: number;
  hasCoord: boolean;
}

/** v1/pages/atlas/<world>.json */
export interface AtlasPage {
  world: MappedWorldCard;
  places: AtlasPlace[];
  routes: Route[];
}

export interface AtlasPlace extends Omit<CirclePlace, 'world' | 'hasCoord'> {
  coord: PlaceCoordinates | null;
  /** The camera of the place, without its movement. Null: to be worked out. */
  view: AtlasCamera | null;
}

/** `toit` tells which map of the Nether to show, see mapIdAt(). */
export type AtlasCamera = CameraPose & Pick<Camera, 'dimension' | 'toit'>;

/** Where a camera stands, by what it looks at. The angles are in radians. */
export type CameraPose = Pick<
  Camera,
  'x' | 'y' | 'z' | 'distance' | 'rotation' | 'angle'
>;
