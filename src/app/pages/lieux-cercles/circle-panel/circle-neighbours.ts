import { Circle } from '../circle-tree';

/** Where to go from a circle: what it holds or, when it holds nothing, what is beside it. */
export interface Neighbours {
  title: string;
  circles: Circle[];
}

/** Null for a place that stands alone in what holds it. */
export function neighboursOf(circle: Circle): Neighbours | null {
  if (circle.children.length > 0) {
    return {
      title: circle.kind === 'world' ? 'Ses lieux' : 'À l’intérieur',
      circles: mostTellingFirst(circle.children),
    };
  }
  const { parent } = circle;
  const beside = parent?.children.filter(({ id }) => id !== circle.id) ?? [];
  return beside.length > 0
    ? { title: 'Juste à côté', circles: mostTellingFirst(beside) }
    : null;
}

/** The spawn of a season, if the archive knows where it is: the season is shown there in 3D. */
export function spawnOf({ kind, children }: Circle): Circle | null {
  if (kind !== 'world') {
    return null;
  }
  const events = ({ place }: Circle) => place?.eventCount ?? 0;
  return (
    children
      .filter(({ type, place }) => type === 'spawn' && place?.hasCoord)
      .sort((a, b) => events(b) - events(a))
      .at(0) ?? null
  );
}

/** The place to show for a circle: itself, or the spawn of a season. */
export function shownIn(circle: Circle): Circle | null {
  return circle.place ? circle : spawnOf(circle);
}

/** Those that hold others, the largest first, then those that have a picture. */
function mostTellingFirst(circles: readonly Circle[]): Circle[] {
  return [...circles].sort(
    (a, b) =>
      b.placeCount - a.placeCount ||
      Number(!!b.place?.thumb) - Number(!!a.place?.thumb) ||
      a.name.localeCompare(b.name, 'fr'),
  );
}
