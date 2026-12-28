import { AtlasPlace, Dimension, PlaceType } from '../../../apis/archive-api';
import { simplified } from '../../../archive/french-text';
import { DIMENSIONS } from '../../../archive/labels';
import { Children, childrenOf, importanceOf, isTown } from '../atlas-places';

/** A place of the list, with everything that it holds, at every level. */
export interface PlaceNode {
  place: AtlasPlace;
  children: readonly PlaceNode[];
  /** How many places it holds, at every level. */
  inside: number;
  /** It is only there to show where the others are: it is not what the list is about. */
  isContext: boolean;
  /** Where it is, when that is not on the map that is shown. */
  detail: string;
}

/** A line of the list: a node whose parents are all open. */
export interface PlaceLine {
  node: PlaceNode;
  /** From 1. */
  level: number;
  position: number;
  siblings: number;
  isOpen: boolean;
}

export interface PlaceForest {
  /** The towns, and what holds other places. */
  main: readonly PlaceNode[];
  others: readonly PlaceNode[];
  /** Those that nobody can put on the map any more, and that no place above holds. */
  lost: readonly PlaceNode[];
}

interface ForestOptions {
  /** The map that is shown. Null: there is none, all the places go together. */
  dimension: Dimension | null;
  hiddenTypes: ReadonlySet<PlaceType>;
}

/**
 * The places of a map, each one under the one that holds it. What a place holds comes with it, even when it is
 * in another dimension; and what holds it too, so that nobody wonders where « Afficheur 7 segments » is.
 */
export function placeForest(
  places: readonly AtlasPlace[],
  { dimension, hiddenTypes }: ForestOptions,
): PlaceForest {
  const children = childrenOf(places);
  const isShown = ({ type }: AtlasPlace) => !hiddenTypes.has(type);
  const here = growTrees(places, children, dimension, (place, isInside) => {
    const isHere = !dimension || place.coord?.dimension === dimension;
    return isShown(place) && (isHere || isInside);
  });
  const known = new Set(here.flatMap(idsIn));
  const lost = growTrees(
    places,
    children,
    null,
    (place) => !place.coord && !known.has(place.id) && isShown(place),
  );
  const isMain = ({ place, children: inside }: PlaceNode) =>
    isTown(place) || inside.length > 0;
  return {
    main: here
      .filter(isMain)
      .sort(
        (a, b) =>
          importanceOf(b.place, children) - importanceOf(a.place, children),
      ),
    others: here.filter((node) => !isMain(node)),
    lost,
  };
}

/** The places whose name holds every word, in any order, under those that hold them. */
export function searchForest(
  places: readonly AtlasPlace[],
  search: string,
  dimension: Dimension | null,
): PlaceNode[] {
  const words = wordsOf(search);
  return growTrees(places, childrenOf(places), dimension, ({ name }) => {
    const simpleName = simplified(name);
    return words.every((word) => simpleName.includes(word));
  });
}

/** How many of these places are really what the list is about. */
export function countPlaces(nodes: readonly PlaceNode[]): number {
  return nodes.reduce(
    (sum, { inside, isContext }) => sum + inside + Number(!isContext),
    0,
  );
}

/** The lines to draw, from top to bottom. */
export function linesOf(
  nodes: readonly PlaceNode[],
  isOpen: (node: PlaceNode) => boolean,
  level = 1,
): PlaceLine[] {
  return nodes.flatMap((node, index) => {
    const isNodeOpen = node.children.length > 0 && isOpen(node);
    return [
      {
        node,
        level,
        position: index + 1,
        siblings: nodes.length,
        isOpen: isNodeOpen,
      },
      ...(isNodeOpen ? linesOf(node.children, isOpen, level + 1) : []),
    ];
  });
}

/** Those that can be opened, at every level. */
export function holdersIn(nodes: readonly PlaceNode[]): string[] {
  return nodes.flatMap(({ place, children }) =>
    children.length > 0 ? [place.id, ...holdersIn(children)] : [],
  );
}

/** The place itself, then the one that holds it, up to the largest one. */
export function wayUp(
  id: string | null,
  places: readonly AtlasPlace[],
): AtlasPlace[] {
  const byId = new Map(places.map((place) => [place.id, place]));
  const way: AtlasPlace[] = [];
  let place = id ? byId.get(id) : undefined;
  while (place && !way.includes(place)) {
    way.push(place);
    place = place.parent ? byId.get(place.parent) : undefined;
  }
  return way;
}

/** The name cut around the words that a search has found in it. */
export function highlighted(
  name: string,
  search: string,
): { text: string; isFound: boolean }[] {
  const words = wordsOf(search);
  // Letter by letter: without its accents, a name could be shorter
  const letters = [...name];
  const simple = letters.map((letter) => simplified(letter) || ' ');
  const isFound = letters.map(() => false);
  for (const word of words) {
    for (let start = 0; start < letters.length; start++) {
      let end = start;
      let text = '';
      while (end < letters.length && text.length < word.length) {
        text += simple[end++];
      }
      if (text === word) {
        isFound.fill(true, start, end);
      }
    }
  }
  const parts: { text: string; isFound: boolean }[] = [];
  letters.forEach((letter, index) => {
    const last = parts.at(-1);
    if (last?.isFound === isFound[index]) {
      last.text += letter;
    } else {
      parts.push({ text: letter, isFound: isFound[index] });
    }
  });
  return parts;
}

function wordsOf(search: string): string[] {
  return simplified(search).split(/\s+/).filter(Boolean);
}

/** The trees that hold a wanted place. What holds others comes first in each of them. */
function growTrees(
  places: readonly AtlasPlace[],
  children: Children,
  dimension: Dimension | null,
  isWanted: (place: AtlasPlace, isInside: boolean) => boolean,
): PlaceNode[] {
  const grow = (place: AtlasPlace, isInside: boolean): PlaceNode[] => {
    const wanted = isWanted(place, isInside);
    const nodes = (children.get(place.id) ?? [])
      .flatMap((child) => grow(child, isInside || wanted))
      .sort((a, b) => b.inside - a.inside);
    return wanted || nodes.length > 0
      ? [
          {
            place,
            children: nodes,
            inside: countPlaces(nodes),
            isContext: !wanted,
            detail: detailOf(place, dimension),
          },
        ]
      : [];
  };
  const ids = new Set(places.map(({ id }) => id));
  return places
    .filter(({ parent }) => !parent || !ids.has(parent))
    .flatMap((place) => grow(place, false));
}

function detailOf({ coord }: AtlasPlace, dimension: Dimension | null): string {
  if (!dimension || coord?.dimension === dimension) {
    return '';
  }
  return coord ? DIMENSIONS[coord.dimension] : 'Position inconnue';
}

function idsIn({ place, children }: PlaceNode): string[] {
  return [place.id, ...children.flatMap(idsIn)];
}
