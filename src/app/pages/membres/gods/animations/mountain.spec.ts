import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import {
  FALLING,
  LAYERS,
  MOUNTAIN,
  MOVES,
  SHOUT,
  SINKING,
  TOP,
} from './mountain';

describe('La Montagne de Kirova51', () => {
  itHoldsItsKeyPoses({ animation: MOUNTAIN, aura: 'snow' }, [
    'ponders',
    'and-there',
    'idea',
    'silence',
    'admires',
    'the-other-side',
    'feels-it-move',
  ]);

  const { frames, seconds: drawnSeconds, timing, props } = MOUNTAIN;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const heightAt = (onScreen: number) =>
    poseAt(frames, clock.at(onScreen).drawn).y;

  it.each(['first-stone', 'second-stone', 'snow', 'hooray'])(
    'décolle d’un coup : %s',
    (name) => {
      const { start } = beatOf(name);
      // What he climbs from one image to the next, at 60 Hz
      const climbs = Array.from(
        { length: 8 },
        (_unused, image) =>
          heightAt(start + (image + 1) / 60) - heightAt(start + image / 60),
      );
      const fastest = Math.max(...climbs);
      expect(climbs.indexOf(fastest)).toBeLessThan(3);
      expect(fastest).toBeGreaterThan(1.5);
    },
  );

  it('réfléchit pour de bon avant la neige', () => {
    const thinks = beatOf('and-there').end - beatOf('ponders').start;
    expect(thinks).toBeGreaterThan(1.5);
    expect(thinks).toBeLessThan(2.5);
  });

  it('laisse un silence avant « ayéééé »', () => {
    const { start, end } = beatOf('silence');
    expect(end - start).toBeGreaterThanOrEqual(0.3);
    expect(end - start).toBeLessThanOrEqual(0.6);
    expect(clock.screenAt(SHOUT) - end).toBeLessThan(0.5);
  });

  it('fait la fête à la vitesse du dessin', () => {
    for (const { start, end, from, until } of ['hooray', 'dances'].map(
      beatOf,
    )) {
      expect(end - start).toBeCloseTo(until - from);
    }
  });

  it('retire la montagne avant de le laisser tomber, puis il tombe vite', () => {
    expect(props!.map(({ placeAt }) => placeAt(FALLING)?.size)).toEqual(
      LAYERS.map(() => 0),
    );
    expect(poseAt(frames, FALLING).y).toBeGreaterThanOrEqual(TOP);
    const { start, end } = beatOf('falls');
    expect(end - start).toBeLessThan(0.25);
  });

  it('fait trembler la montagne seulement quand elle va partir', () => {
    const shiftAt = (seconds: number, onScreen: number) =>
      props![0].placeAt(seconds, onScreen)!.x;
    expect(shiftAt(MOVES, 9.7)).toBe(0);
    expect(shiftAt(SINKING, 9.9)).not.toBe(shiftAt(SINKING, 9.95));
  });
});
