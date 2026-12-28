import type { BluemapCamera } from '@litopiacommunity/bluemap-angular';
import type { NetherRoof, PlaceType, PlaceView } from '../../apis/archive-api';
import { type ArchiveMap, findMap, hasNight, mapIdAt } from '../map-catalogue';
import {
  type CameraPath,
  type CameraPose,
  orbitPath,
  pathOf,
  toEngineCamera,
} from './camera-path';
import { defaultPose, indoorPose } from './default-pose';
import { groundOf } from './ground';

/** What a map shows of a place. */
export interface PlaceScene {
  mapId: string;
  start: BluemapCamera;
  /** Null: the camera stays where it starts. */
  path: CameraPath | null;
  /**
   * Whether the camera of a visitor follows the ground, as on the BlueMap site. Not inside a building nor in
   * the Nether: the ground is then the roof, and the camera would jump over it.
   */
  followsGround: boolean;
  hasNight: boolean;
}

export interface SceneOptions {
  mapFolder: string;
  type: PlaceType;
  /** The still view, for a place that has one. */
  isStill: boolean;
  /** What the visitor wants to see of the roof of the Nether: it goes before the choice made for the place. */
  roof?: NetherRoof | null;
}

/** Null when the place cannot be seen on any map. */
export async function findScene(
  { coord, camera, map }: PlaceView,
  maps: readonly ArchiveMap[],
  { mapFolder, type, isStill, roof }: SceneOptions,
): Promise<PlaceScene | null> {
  const archiveMap = findMap(maps, map.season, coord.dimension);
  if (!archiveMap) {
    return null;
  }
  // A camera set in another dimension shows something else
  const framing = camera?.dimension === coord.dimension ? camera : null;
  const mapId = mapIdAt(archiveMap, coord.y, roof ?? framing?.toit);

  const followsGround =
    coord.dimension !== 'nether' && framing?.orbite !== false;
  const sceneAt = (pose: CameraPose, path: CameraPath | null): PlaceScene => ({
    mapId,
    start: toEngineCamera(pose),
    path,
    followsGround,
    hasNight: hasNight(coord.dimension),
  });

  if (isStill && framing?.fixe) {
    return sceneAt(framing.fixe, null);
  }
  if (framing) {
    return sceneAt(framing, pathOf(framing));
  }
  if (mapId === archiveMap.roof?.full) {
    // Dug in the rock. Without it, the place shows from outside like any other
    return sceneAt(indoorPose(coord), null);
  }
  const pose = await defaultPose(
    coord,
    type,
    groundOf(mapFolder, archiveMap.id),
  );
  return sceneAt(pose, orbitPath(toEngineCamera(pose)));
}
