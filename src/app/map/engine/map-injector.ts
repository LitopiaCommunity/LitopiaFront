import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import {
  BluemapRendering,
  provideBluemap,
} from '@litopiacommunity/bluemap-angular';

const MEBIBYTE = 1024 * 1024;

/**
 * Measured in the game LitopiaElytra: two draw calls per tile instead of one per kind of block, tiles
 * prepared out of the main thread, and at most one mebibyte sent to the graphics card at each frame, so
 * that the page never freezes.
 */
const SMOOTH: BluemapRendering = {
  hiresBatching: true,
  hiresBatchingGeometry: 'compact',
  hiresBatchingWorkers: true,
  tileUploadBytesPerFrame: MEBIBYTE,
};

/** The settings of every map of the site. They cannot be in the providers of a component. */
export function createMapInjector(
  parent: EnvironmentInjector,
  mapFolder: string,
): EnvironmentInjector {
  return createEnvironmentInjector(
    [
      provideBluemap({
        mapDataRoot: mapFolder,
        rendering: SMOOTH,
        createHiresTileWorker: () =>
          new Worker(new URL('./hires-tile.worker', import.meta.url), {
            type: 'module',
          }),
      }),
    ],
    parent,
    'BlueMap',
  );
}
