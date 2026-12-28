import { Route, RouteKind } from '../../apis/archive-api';

/** The routes that are shown or hidden together. */
export interface RouteLayer {
  id: string;
  label: string;
  color: string;
  routes: readonly Route[];
}

/** One line to draw on the map. */
export interface RouteLine {
  id: string;
  points: readonly RoutePoint[];
  /** False: the archive only supposes it, or it is a bridge or a crossing. */
  isSure: boolean;
}

export type RoutePoint = readonly [x: number, y: number, z: number];

const KINDS: Record<RouteKind, { label: string; color: string }> = {
  chemin: { label: 'Chemins de terre', color: '#ffc454' },
  pave: { label: 'Routes pavées', color: '#d5d8e4' },
  bois: { label: 'Chemins de bois', color: '#d08c4f' },
  rail: { label: 'Voies ferrées', color: '#ff7d7d' },
  glace: { label: 'Routes de glace', color: '#7fe3ff' },
  tunnel: { label: 'Tunnels', color: '#c79bff' },
  autre: { label: 'Autres voies', color: '#f2f2f2' },
};

const NETWORK_COLORS = ['#ffb454', '#7fe3ff', '#c79bff', '#8fe388', '#ff8fa3'];
const NO_NETWORK = { id: '', label: 'Autres routes', color: '#f2f2f2' };

/** In blocks: the dashes of a line that is not sure, and the most of them in one line. */
const DASH = 8;
const MOST_DASHES = 60;

/**
 * By network where the archive knows some: the old and the new paths of the Nether are both made of ice.
 * Otherwise by what they are made of.
 */
export function routeLayers(routes: readonly Route[]): RouteLayer[] {
  const networks = [
    ...new Set(routes.flatMap(({ network }) => network ?? [])),
  ].sort((a, b) => a.localeCompare(b, 'fr'));
  const lookOf = ({ network, kind }: Route) => {
    if (networks.length === 0) {
      return { id: kind, ...(KINDS[kind] ?? KINDS.autre) };
    }
    return network
      ? {
          id: network,
          label: network,
          color:
            NETWORK_COLORS[networks.indexOf(network) % NETWORK_COLORS.length],
        }
      : NO_NETWORK;
  };

  const layers = new Map<string, RouteLayer>();
  for (const route of routes) {
    const look = lookOf(route);
    const known = layers.get(look.id)?.routes ?? [];
    layers.set(look.id, { ...look, routes: [...known, route] });
  }
  return [...layers.values()].sort((a, b) => b.routes.length - a.routes.length);
}

/** The engine only draws whole lines: a line that is not sure is cut in dashes. */
export function linesOf(route: Route): RouteLine[] {
  return route.segments.flatMap(({ kind, points }, index): RouteLine[] => {
    const id = `${route.id}-${index}`;
    const line = points as unknown as RoutePoint[];
    return kind === 'trace'
      ? [{ id, points: line, isSure: true }]
      : dashesOf(line).map((dash, rank) => ({
          id: `${id}-${rank}`,
          points: dash,
          isSure: false,
        }));
  });
}

function dashesOf(points: readonly RoutePoint[]): RoutePoint[][] {
  const length = lengthOf(points);
  const step = Math.max(DASH, length / MOST_DASHES);
  const dashes: RoutePoint[][] = [];
  for (let start = 0; start < length; start += step) {
    dashes.push([
      pointAt(points, start),
      pointAt(points, Math.min(length, start + step * 0.6)),
    ]);
  }
  return dashes;
}

/** Where the name of a route goes. */
export function middleOf({ segments }: Route): RoutePoint {
  const points = segments.flatMap(
    (segment) => segment.points as unknown as RoutePoint[],
  );
  return pointAt(points, lengthOf(points) / 2);
}

function lengthOf(points: readonly RoutePoint[]): number {
  return points
    .slice(1)
    .reduce((sum, point, index) => sum + distance(points[index], point), 0);
}

/** The point at this distance from the start of a line. */
function pointAt(points: readonly RoutePoint[], from: number): RoutePoint {
  let left = from;
  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1];
    const end = points[index];
    const length = distance(start, end);
    if (left <= length) {
      const progress = length === 0 ? 0 : left / length;
      return [0, 1, 2].map(
        (axis) => start[axis] + (end[axis] - start[axis]) * progress,
      ) as unknown as RoutePoint;
    }
    left -= length;
  }
  return points[points.length - 1];
}

function distance(a: RoutePoint, b: RoutePoint): number {
  return Math.hypot(b[0] - a[0], b[2] - a[2]);
}
