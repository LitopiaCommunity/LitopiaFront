import type { BluemapMarker } from '@litopiacommunity/bluemap-angular';
import type { ResolvedLivePlayerState } from '@litopiacommunity/bluemap-core';
import { escapeHtml } from './markers';

/** A player to go and see. A new object is a new wish, even for the same player. */
export interface Pursuit {
  uuid: string;
}

/** The ids of the markers of players: nothing else has a colon but the routes. */
const PLAYER = 'joueur:';
/** In blocks: the marker of a player is that high above his feet, over his head. */
export const MARKER_HEIGHT = 2;

export function playerMarkerId(uuid: string): string {
  return PLAYER + uuid;
}

/** The player that a marker stands for; null for a place or a route. */
export function playerOfMarker(markerId: string): string | null {
  return markerId.startsWith(PLAYER) ? markerId.slice(PLAYER.length) : null;
}

/**
 * The face of a player over his place, with his name. The one of the engine would also show, at a wrong place,
 * those who are in another dimension. From one position to the next, only `position` may change: the engine then
 * moves the marker, in `moveDurationMs` if it is given; it would make another one for anything else.
 */
export function playerMarker(
  { uuid, name, position }: ResolvedLivePlayerState,
  faceUrl: string,
  moveDurationMs?: number,
): BluemapMarker {
  return {
    id: playerMarkerId(uuid),
    position: { ...position, y: position.y + MARKER_HEIGHT },
    moveDurationMs,
    html:
      `<div class="atlas-player" aria-hidden="true">` +
      `<img src="${escapeHtml(faceUrl)}" alt="" width="32" height="32" />` +
      `<span>${escapeHtml(name)}</span></div>`,
  };
}
