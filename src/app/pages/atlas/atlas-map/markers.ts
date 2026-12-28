import type { BluemapMarker } from '@litopiacommunity/bluemap-angular';
import type { AtlasPlace, Route } from '../../../apis/archive-api';
import { linesOf, middleOf, RoutePoint } from '../atlas-routes';
import { nameLines } from './labels';
import {
  knownType,
  PLACE_TYPES,
  placeIconImage,
  SLOT_COLORS,
} from '../place-icon/place-icons';

/** A place, where its pin stands. */
export interface PlacePin {
  place: AtlasPlace;
  position: { x: number; y: number; z: number };
  importance: number;
}

export interface DrawnRoute {
  route: Route;
  color: string;
}

/** The ids of the markers of routes: a place and a route could have the same one. */
const ROUTE = 'chemin:';

/** The route that a marker stands for; null for a place. */
export function routeOfMarker(markerId: string): string | null {
  return markerId.startsWith(ROUTE) ? markerId.slice(ROUTE.length) : null;
}

export function routeMarkerId(routeId: string): string {
  return ROUTE + routeId;
}

/** The icons and the colours of their slots, as variables of the map: hundreds of pins share them. */
export const PIN_ICONS: Readonly<Record<string, string>> = Object.fromEntries(
  PLACE_TYPES.flatMap((type) => [
    [`--pin-${type}`, placeIconImage(type)],
    [`--slot-${type}`, SLOT_COLORS[type]],
  ]),
);

/**
 * The engine inserts this as markup: nothing from the archive goes there without `escapeHtml`. For the mouse
 * only: with a keyboard or a screen reader, the list of the panel leads to the same places.
 */
export function pinMarker({ place, position }: PlacePin): BluemapMarker {
  const { id, name } = place;
  const type = knownType(place.type);
  return {
    id,
    position,
    html:
      `<div class="atlas-pin" data-marker="${escapeHtml(id)}"` +
      ` style="--icon: var(--pin-${type}); --slot: var(--slot-${type})" aria-hidden="true">` +
      `${nameTag(name)}<i></i></div>`,
  };
}

export function routeMarkers(
  { route, color }: DrawnRoute,
  isChosen: boolean,
): BluemapMarker[] {
  const [x, y, z] = middleOf(route);
  const id = routeMarkerId(route.id);
  const rgb = rgbOf(color);
  return [
    ...linesOf(route).map(({ id: lineId, points, isSure }) => ({
      id: ROUTE + lineId,
      line: points.map(aboveGround),
      color: isSure ? rgb : { ...rgb, a: 0.7 },
      width: isChosen ? 9 : 4,
    })),
    {
      id,
      position: aboveGround([x, y, z]),
      html:
        `<div class="atlas-route" data-marker="${escapeHtml(id)}" style="--pin: ${color}"` +
        ` aria-hidden="true">${nameTag(route.name)}</div>`,
    },
  ];
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (mark) => `&#${mark.charCodeAt(0)};`);
}

function nameTag(name: string): string {
  return `<span class="atlas-name">${escapeHtml(nameLines(name).join('\n'))}</span>`;
}

function aboveGround([x, y, z]: RoutePoint) {
  return { x, y: y + 1, z };
}

function rgbOf(color: string) {
  const value = parseInt(color.slice(1), 16);
  return { r: value >> 16, g: (value >> 8) & 255, b: value & 255, a: 1 };
}
