import { hierarchy, HierarchyCircularNode, pack } from 'd3-hierarchy';
import {
  AtlasPage,
  CirclePlace,
  CirclesPage,
  PlaceType,
  WorldCard,
} from '../../apis/archive-api';
import { fichePath, worldPath } from '../../archive/fiche-path';
import { placeTypePlural } from '../../archive/labels';

/** The side of the square that holds all the circles. Any number would do: it is the unit of `x`, `y`, `r`. */
export const SIDE = 1000;

/** On a phone: from this number of circles, those that hold nothing are sorted out by type. */
const SHELVES_FROM = 30;
/** Fewer places of a type stay as they are. */
const SHELF_FROM = 3;
/** Between two circles: the worlds have more air than the places. */
const WORLD_GAP = 12;
const PLACE_GAP = 3;

/** A place of a season, or of a creative server. */
export type CircledPlace = Omit<CirclePlace, 'world'>;

/** A world and all its places. */
export interface CircledWorld {
  world: WorldCard;
  places: readonly CircledPlace[];
}

interface CircleContent {
  /** Of its world or of its place. `s4:ferme` for the farms of the season 4, sorted out on a phone. */
  id: string;
  kind: 'all' | 'world' | 'place' | 'shelf';
  name: string;
  /** Null for a world, and for the circle that holds them all. */
  type: PlaceType | null;
  /** Null for the circle that holds all the worlds. */
  world: WorldCard | null;
  place: CircledPlace | null;
}

/** A circle, where it is among the others. */
export interface Circle extends CircleContent {
  x: number;
  y: number;
  r: number;
  /** 0 for the circle that holds them all, 1 for a world. */
  depth: number;
  parent: Circle | null;
  children: readonly Circle[];
  /** All the places inside, at every depth. */
  placeCount: number;
}

interface Branch extends CircleContent {
  /** What this circle weighs by itself, besides what it holds. */
  size: number;
  /** Only takes room: the events of a place that holds others make its circle larger. */
  isFiller?: boolean;
  children: Branch[];
}

export interface CircleTree {
  root: Circle;
  /** By id. */
  byId: ReadonlyMap<string, Circle>;
  /** From the outside to the inside: drawn in this order, none hides what it holds. */
  circles: readonly Circle[];
}

/** The seasons of the view, without those that have no place. */
export function seasonsOf({ worlds, places }: CirclesPage): CircledWorld[] {
  return worlds
    .map((world) => ({
      world,
      places: places.filter((place) => place.world === world.id),
    }))
    .filter((season) => season.places.length > 0);
}

/** A creative server, read in the view of its Atlas. */
export function creativeWorld({ world, places }: AtlasPage): CircledWorld {
  return {
    world,
    places: places.map(({ coord, ...place }) => ({
      ...place,
      hasCoord: coord !== null,
    })),
  };
}

/**
 * Puts the circles inside each other: world, place, places inside.
 * @param withShelves for a phone, that shows one level at a time: no level has too many circles to be touched
 */
export function circleTree(
  worlds: readonly CircledWorld[],
  { withShelves = false } = {},
): CircleTree {
  const all: Branch = {
    id: '',
    kind: 'all',
    name: 'Toutes les saisons',
    type: null,
    world: null,
    place: null,
    size: 0,
    children: worlds.map((world) => worldBranch(world, withShelves)),
  };
  const packed = pack<Branch>()
    .size([SIDE, SIDE])
    .padding(({ depth }) => (depth === 0 ? WORLD_GAP : PLACE_GAP))(
    hierarchy(all)
      .sum(({ size }) => size)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
  );
  const root = toCircle(packed, null);
  const circles = [root];
  // Grows while it is read: level after level
  for (const { children } of circles) {
    circles.push(...children);
  }
  return {
    root,
    circles: circles.slice(1),
    byId: new Map(circles.map((circle) => [circle.id, circle])),
  };
}

/** The circle that an address names. On a computer, « s4:ferme », shared from a phone, is the season 4. */
export function findCircle(
  { byId }: CircleTree,
  id: string | null,
): Circle | null {
  if (!id) {
    return null;
  }
  return byId.get(id) ?? byId.get(id.split(':')[0]) ?? null;
}

/** From the world to this circle. */
export function pathTo(circle: Circle): Circle[] {
  return circle.parent ? [...pathTo(circle.parent), circle] : [];
}

/** What to look at when this circle is chosen: itself, or what holds it when it holds nothing. */
export function openedBy(circle: Circle): Circle {
  return circle.children.length > 0 ? circle : (circle.parent ?? circle);
}

/** Its page: the fiche of a place, the list of the places of a world. */
export function pagePath({ kind, id, world }: Circle): string {
  return kind === 'place' ? fichePath('place', id) : worldPath(world?.id ?? id);
}

/** Nobody knows any more where it was, or its world is lost. */
export function isLost({ place, world }: Circle): boolean {
  return !!place && (!place.hasCoord || !world?.map);
}

function worldBranch(
  { world, places }: CircledWorld,
  withShelves: boolean,
): Branch {
  const ids = new Set(places.map(({ id }) => id));
  const inside = new Map<string | null, CircledPlace[]>();
  for (const place of places) {
    const parent = place.parent && ids.has(place.parent) ? place.parent : null;
    inside.set(parent, [...(inside.get(parent) ?? []), place]);
  }

  const branchesIn = (parent: string | null): Branch[] => {
    const branches = (inside.get(parent) ?? []).map(placeBranch);
    return withShelves && branches.length >= SHELVES_FROM
      ? sortedOut(branches, parent ?? world.id, world)
      : branches;
  };
  const placeBranch = (place: CircledPlace): Branch => {
    const children = branchesIn(place.id);
    const content = {
      id: place.id,
      kind: 'place' as const,
      name: place.name,
      type: place.type,
      world,
      place,
    };
    // The layout only looks at the size of the circles that hold nothing
    const isAlone = children.length === 0;
    if (!isAlone && place.eventCount > 0) {
      children.push({
        ...content,
        size: place.eventCount,
        isFiller: true,
        children: [],
      });
    }
    return { ...content, size: isAlone ? 1 + place.eventCount : 0, children };
  };

  return {
    id: world.id,
    kind: 'world',
    name: world.shortName,
    type: null,
    world,
    place: null,
    size: 0,
    children: branchesIn(null),
  };
}

/** The places that hold others stay; those that stand alone go by type. */
function sortedOut(
  branches: readonly Branch[],
  parent: string,
  world: WorldCard,
): Branch[] {
  const kept = branches.filter(({ children }) => children.length > 0);
  const alone = new Map<PlaceType | null, Branch[]>();
  for (const branch of branches) {
    if (branch.children.length === 0) {
      alone.set(branch.type, [...(alone.get(branch.type) ?? []), branch]);
    }
  }
  for (const [type, places] of alone) {
    if (places.length < SHELF_FROM) {
      kept.push(...places);
    } else {
      kept.push({
        id: `${parent}:${type}`,
        kind: 'shelf',
        name: placeTypePlural(type),
        type,
        world,
        place: null,
        size: 0,
        children: places,
      });
    }
  }
  return kept;
}

function toCircle(
  node: HierarchyCircularNode<Branch>,
  parent: Circle | null,
): Circle {
  const { id, kind, name, type, world, place } = node.data;
  const { x, y, r, depth } = node;
  const children: Circle[] = [];
  const circle: Circle = {
    ...{ id, kind, name, type, world, place, x, y, r, depth, parent, children },
    placeCount: 0,
  };
  for (const child of node.children ?? []) {
    if (!child.data.isFiller) {
      children.push(toCircle(child, circle));
    }
  }
  circle.placeCount = children.reduce(
    (sum, child) => sum + child.placeCount + (child.place ? 1 : 0),
    0,
  );
  return circle;
}
