import { poseAt } from '../../../../characters/animation/keyframes';
import type { Pose } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './tanyuom';
import { CREEPER, FORGE, SWORD } from './tanyuom-props';

const { frames, props = [], shocks = [], seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const [firstBoom, secondBoom] = shocks;

const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
const poseOn = (onScreen: number) => poseAt(frames, clock.at(onScreen).drawn);
const valuesOf = (name: string, pick: (pose: Pose) => number) => {
  const { start, holdsFrom } = beatOf(name);
  return Array.from(
    { length: Math.floor((holdsFrom - start) * 60) + 1 },
    (_unused, image) => pick(poseOn(start + image / 60)),
  );
};
// The forge comes first, in the order of its parts
const forge = props.slice(0, FORGE.length);
const placesAt = (drawn: number) => forge.map(({ placeAt }) => placeAt(drawn)!);
const creepers = props.filter(({ model }) => model === CREEPER);

describe('La forge deux fois soufflée de tanyuom', () => {
  itHoldsItsKeyPoses(STORY, [
    'behind-him',
    'takes-fright',
    'looks-left',
    'looks-right',
    'vexed',
    'good-as-new',
    'back-to-work',
    'glances',
    'second-boom',
    'brandishes',
    'for-you',
  ]);

  it('garde ses coups vifs : le marteau, le sursaut, le pied par terre', () => {
    for (const [name, longest] of [
      ['last-strike', 0.17],
      ['takes-fright', 0.3],
      ['stamps', 0.26],
      ['puts-it-back', 0.3],
    ] as const) {
      const { start, holdsFrom } = beatOf(name);
      expect(holdsFrom - start).toBeLessThanOrEqual(longest);
    }
  });

  it('laisse voir chaque creeper au moins une seconde et demie', () => {
    creepers.forEach(({ placeAt }, rank) => {
      const seen = Array.from(
        { length: Math.ceil(clock.seconds * 60) },
        (_unused, image) => image / 60,
      ).filter((onScreen) => placeAt(clock.at(onScreen).drawn, onScreen));
      expect(seen.length / 60).toBeGreaterThan(1.5);
      expect(clock.at(seen[seen.length - 1]).drawn).toBeCloseTo(
        shocks[rank],
        1,
      );
    });
  });

  it('fait clignoter la mèche même pendant une tenue', () => {
    const [{ placeAt }] = creepers;
    const shades = [2, 2.1, 2.2].map(
      (onScreen) => placeAt(firstBoom - 0.4, onScreen)!.shade,
    );
    expect(new Set(shades).size).toBe(3);
  });

  it('saute en l’air la première fois, ne bouge pas la seconde', () => {
    expect(Math.max(...valuesOf('first-boom', ({ y }) => y))).toBeGreaterThan(
      8,
    );
    expect(Math.max(...valuesOf('second-boom', ({ y }) => y))).toBe(0);
    const places = valuesOf('second-boom', ({ x }) => x);
    expect(Math.max(...places) - Math.min(...places)).toBeCloseTo(0);
  });

  it.each([
    ['la première', firstBoom],
    ['la seconde', secondBoom],
  ])('retombe et ne bouge plus : %s explosion', (_which, boom) => {
    const lying = placesAt(boom + 1);
    expect(placesAt(boom + 1.1)).toEqual(lying);
    for (const { x, y } of lying) {
      expect(y).toBeLessThan(8);
      expect(Math.abs(x)).toBeLessThan(28);
    }
  });

  it('remet tout en place, un peu de travers', () => {
    const { holdsFrom } = beatOf('good-as-new');
    placesAt(clock.at(holdsFrom).drawn).forEach(({ x, y, spin = 0 }, rank) => {
      expect(x).toBeCloseTo(FORGE[rank].home[0]);
      expect(y).toBeCloseTo(FORGE[rank].home[1]);
      expect(Math.abs(spin)).toBeGreaterThan(0.05);
      expect(Math.abs(spin)).toBeLessThan(0.15);
    });
  });

  it('attrape l’épée sans qu’elle saute d’un endroit à l’autre', () => {
    const { placeAt } = props.find(({ model }) => model === SWORD)!;
    const { start } = beatOf('last-strike');
    const { end } = beatOf('gives');
    let last = null;
    for (let onScreen = start; onScreen < end; onScreen += 1 / 60) {
      const place = placeAt(clock.at(onScreen).drawn);
      if (place && last) {
        expect(Math.hypot(place.x - last.x, place.y - last.y)).toBeLessThan(4);
      }
      last = place;
    }
  });

  it('s’avance en deux pas, sans glisser sur le pied qui porte', () => {
    const { start, holdsFrom } = beatOf('steps-forward');
    const footOf = (onScreen: number, leg: 'rightLeg' | 'leftLeg') => {
      const pose = poseOn(onScreen);
      return pose.z - 12 * pose.size * Math.sin(pose[leg][0]);
    };
    const middle = (start + holdsFrom) / 2;
    expect(footOf(middle, 'leftLeg')).toBeCloseTo(footOf(start, 'leftLeg'), 0);
    expect(
      Math.abs(footOf(holdsFrom, 'rightLeg') - footOf(middle, 'rightLeg')),
    ).toBeLessThan(0.5);
    expect(footOf(holdsFrom, 'leftLeg')).toBeGreaterThan(10);
  });
});
