import {
  ELYTRA_WORLDS,
  ElytraDimension,
  ElytraWorld,
} from '../../elytra/elytra-worlds';
import COURSES_OF_THE_GAME from './courses.json';

/** The most that gives each medal: gold, silver, bronze. */
type Medals = readonly number[];

/** An official course of the game, written by tools/elytra/import-game.mjs. */
export interface Course {
  id: string;
  name: string;
  world: string;
  dimension: ElytraDimension;
  gates: number;
  /** In blocks. */
  length: number;
  /** How many there are for the whole flight. */
  rockets: number;
  /** In milliseconds, but for the rockets. */
  medals: { time: Medals; rockets: Medals; balance: Medals };
  /** The start and the gates seen from above, in a square of 100: x, y, x, y… */
  route: readonly number[];
  /** The first places of the archive on the way. */
  places: readonly { slug: string; name: string }[];
}

export interface CourseWorld extends ElytraWorld {
  courses: readonly Course[];
}

// The tool only writes the dimensions that the game knows
export const COURSES = COURSES_OF_THE_GAME as readonly Course[];

export const COURSE_WORLDS: readonly CourseWorld[] = ELYTRA_WORLDS.map(
  (world) => ({
    ...world,
    courses: COURSES.filter((course) => course.world === world.id),
  }),
);

export const DIMENSION_NAMES: Record<ElytraDimension, string> = {
  overworld: 'Surface',
  nether: 'Nether',
  end: 'End',
  aether: 'Aether',
};

export function findCourse(id: string): Course | undefined {
  return COURSES.find((course) => course.id === id);
}

export function coursePicture(id: string): string {
  return `/assets/elytra/courses/${id}.webp`;
}

/** « 1:04 » */
export function formatTime(milliseconds: number): string {
  const seconds = Math.round(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** The gates of a route, one by one. */
export function gatesOf(route: readonly number[]): { x: number; y: number }[] {
  return route.flatMap((x, index) =>
    index % 2 === 0 ? [{ x, y: route[index + 1] }] : [],
  );
}

/** How much a route bends between two gates. */
const TENSION = 1 / 6;

/** A curve that goes through every gate, for « d » and « offset-path ». */
export function routePath(route: readonly number[]): string {
  const gates = gatesOf(route);
  const at = (index: number) =>
    gates[Math.max(0, Math.min(gates.length - 1, index))];
  const written = (value: number) => Number(value.toFixed(1));
  const curves = gates.slice(1).map((end, index) => {
    const [before, start, after] = [at(index - 1), at(index), at(index + 2)];
    return [
      start.x + (end.x - before.x) * TENSION,
      start.y + (end.y - before.y) * TENSION,
      end.x - (after.x - start.x) * TENSION,
      end.y - (after.y - start.y) * TENSION,
      end.x,
      end.y,
    ]
      .map(written)
      .join(' ');
  });
  return `M${gates[0].x} ${gates[0].y}C${curves.join(' ')}`;
}
