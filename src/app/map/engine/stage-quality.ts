import type { BluemapRendering } from '@litopiacommunity/bluemap-angular';
import type { QualityPreset } from '@litopiacommunity/bluemap-core';
import type { MapQuality } from '../map-settings';

/** What a view asks for while the visitor has not chosen anything. */
export interface AutomaticQuality {
  /** In blocks. */
  details: number;
  relief: number;
  /** The most dots for each dot of the page: a screen that has fewer keeps its own. */
  pixelRatio: number;
}

/** For the inputs of <bluemap-map>. */
export interface StageQuality extends AutomaticQuality {
  preset: QualityPreset;
  rendering: BluemapRendering;
}

/** In blocks, the smallest radius of the engine when it adapts itself. */
const NEAREST_DETAILS = 48;

/**
 * What a map is drawn with. Nothing in it goes back to undefined from one choice to another: the engine would
 * have to start again. A fixed choice leaves one level only to the engine, that has nothing left to adapt.
 */
export function stageQuality(
  automatic: AutomaticQuality,
  chosen: MapQuality | null,
  isPhone: boolean,
): StageQuality {
  const { details, relief } = chosen ?? automatic;
  return {
    preset: chosen ? 'quality' : 'auto',
    details,
    relief,
    pixelRatio: chosen ? 1 : automatic.pixelRatio,
    rendering: {
      minHiresViewDistance: chosen ? details : NEAREST_DETAILS,
      maxHiresViewDistance: details,
      // More dots than those of the screen: only the engine can make them
      superSampling: chosen ? chosen.sharpness : 1,
      ...(isPhone && phoneLimits(details)),
    },
  };
}

/** What a Galaxy S9+ can draw and keep, measured in LitopiaElytra; more for someone who wants to see farther. */
function phoneLimits(details: number): BluemapRendering {
  return {
    hiresTriangleLimit: details > 96 ? 3e6 : 1.8e6,
    hiresHeldTriangles: 3e6,
  };
}
