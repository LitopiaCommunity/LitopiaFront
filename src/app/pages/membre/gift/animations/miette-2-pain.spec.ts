import { poseAt } from '../../../../characters/animation/keyframes';
import { STORY } from './miette-2-pain';
import { GROUND, HOLE } from './miette-2-pain-props';

const { frames, seconds, props = [] } = STORY.animation;
const moments = Array.from(
  { length: Math.floor(seconds * 120) },
  (_, image) => image / 120,
);

describe('Le deuxième trou de Miette', () => {
  it('passe d’un trou à l’autre sans qu’on le voie', () => {
    const between = moments.filter((moment) => {
      const { x } = poseAt(frames, moment);
      return moment > 1.5 && moment < 2.4 && Math.abs(x) < HOLE - 0.01;
    });
    expect(between.length).toBeGreaterThan(0);
    for (const moment of between) {
      const { y, size } = poseAt(frames, moment);
      expect(y + 32 * size).toBeLessThan(GROUND);
    }
  });

  it('montre un seul cube à la fois, du trou à sa tête', () => {
    const cubes = props.slice(-4);
    for (const moment of moments) {
      const shown = cubes.filter(({ placeAt }) => placeAt(moment) !== null);
      expect(shown.length).toBeLessThanOrEqual(1);
    }
    expect(cubes.every(({ placeAt }) => placeAt(3) === null)).toBe(true);
    expect(cubes[0].placeAt(3.3)).not.toBeNull();
    expect(cubes[3].placeAt(4)).not.toBeNull();
  });
});
