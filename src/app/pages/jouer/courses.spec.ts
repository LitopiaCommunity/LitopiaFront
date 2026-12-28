import {
  COURSE_WORLDS,
  COURSES,
  formatTime,
  gatesOf,
  routePath,
} from './courses';
import { FILMS } from './flight-reel/films';

describe('les parcours du jeu', () => {
  it('sont tous dans un monde connu, qui n’est jamais vide', () => {
    const inWorlds = COURSE_WORLDS.flatMap(({ courses }) => courses);
    expect(inWorlds).toHaveLength(COURSES.length);
    expect(COURSE_WORLDS.every(({ courses }) => courses.length > 0)).toBe(true);
  });

  it('ne passent que par les dimensions annoncées de leur monde', () => {
    for (const { dimensions, courses } of COURSE_WORLDS) {
      expect(new Set(courses.map(({ dimension }) => dimension))).toEqual(
        new Set(dimensions),
      );
    }
  });

  it('ont un tracé du départ à la dernière porte', () => {
    for (const { gates, route } of COURSES) {
      expect(gatesOf(route)).toHaveLength(gates + 1);
    }
  });

  it('ont chacun leur film quand il est annoncé', () => {
    expect(FILMS.every(({ world }) => world !== '')).toBe(true);
  });
});

describe('un tracé', () => {
  it('passe par chaque porte', () => {
    const path = routePath([0, 0, 50, 10, 100, 100]);
    expect(path.startsWith('M0 0C')).toBe(true);
    expect(path).toContain(' 50 10 ');
    expect(path.endsWith(' 100 100')).toBe(true);
  });
});

describe('un temps', () => {
  it.each([
    [9000, '0:09'],
    [64000, '1:04'],
    [102000, '1:42'],
  ])('%i ms s’écrit %s', (time, text) => expect(formatTime(time)).toBe(text));
});
