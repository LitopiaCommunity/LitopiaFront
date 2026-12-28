import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { FROG_LAMPS } from './frog-lamps';

describe('Gremouille & Luciole, la boutique de Jsepacoa', () => {
  itHoldsItsKeyPoses({ animation: FROG_LAMPS, aura: 'firefly' }, [
    'a-frog',
    'it-hops',
    'ponders',
    'glances',
    'decides',
    'like-a-frog',
    'lamps',
    'nothing-comes',
    'asks-the-frog',
    'here-you-are',
  ]);

  const { frames, seconds, timing } = FROG_LAMPS;
  const clock = new StoryClock(seconds, timing);
  const [frog, ...lamps] = FROG_LAMPS.props!;
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const heightsAt = (drawn: number) =>
    lamps.map(({ placeAt }) => placeAt(drawn)?.y ?? null);

  it('réfléchit deux bonnes secondes, sans rester figé', () => {
    expect(beatOf('decides').end - beatOf('ponders').start).toBeGreaterThan(2);
    const heads = ['ponders', 'glances', 'decides'].map(
      (name) => poseAt(frames, beatOf(name).until).head,
    );
    expect(heads[1][1]).toBeGreaterThan(heads[0][1] + 0.3);
    expect(heads[2][2]).toBeLessThan(heads[0][2] - 0.3);
  });

  it('se tapote deux fois le menton', () => {
    const { from, until } = beatOf('taps-his-chin');
    const hand = Array.from(
      { length: 41 },
      (_unused, step) =>
        poseAt(frames, from + ((until - from) * step) / 40).rightArm[0],
    );
    const away = hand.filter(
      (angle, step) => angle > hand[step - 1] && angle >= hand[step + 1],
    );
    expect(away).toHaveLength(2);
  });

  it('bondit d’un coup, comme la grenouille', () => {
    const { start } = beatOf('leaps');
    const heightAt = (image: number) =>
      poseAt(frames, clock.at(start + image / 60).drawn).y;
    const climbs = Array.from(
      { length: 10 },
      (_unused, image) => heightAt(image + 1) - heightAt(image),
    );
    const fastest = Math.max(...climbs);
    expect(climbs.indexOf(fastest)).toBeLessThan(3);
    expect(fastest).toBeGreaterThan(2.5);
  });

  it('ne laisse jamais la grenouille en l’air pendant une tenue', () => {
    const held = clock.beats.filter(({ holdsFrom, end }) => end > holdsFrom);
    for (const { until } of held) {
      expect(frog.placeAt(until)?.y).toBeCloseTo(0);
    }
  });

  it('attend les lampes en silence, puis la grenouille saute et elles tombent', () => {
    const silence = beatOf('it-answers').start - beatOf('nothing-comes').start;
    expect(silence).toBeGreaterThan(0.7);
    expect(silence).toBeLessThan(1.2);
    const { from, until } = beatOf('it-answers');
    expect(frog.placeAt((from + until) / 2)?.y).toBeGreaterThan(3);
    expect(frog.placeAt(until)?.y).toBeCloseTo(0);
    for (const height of heightsAt(until)) {
      expect(height).toBeGreaterThan(40);
    }
    // One, two, three
    const [first, second, third] = lamps
      .map(({ placeAt }) => placeAt(until + 0.2)!)
      .sort((one, other) => one.x - other.x);
    expect(first.y).toBeLessThan(20);
    expect(second.y).toBeGreaterThan(first.y);
    expect(third.y).toBeGreaterThan(40);
  });

  it('garde les lampes vivantes pendant les tenues', () => {
    const { until } = beatOf('here-you-are');
    const turnsAt = (onScreen: number) =>
      lamps.map(({ placeAt }) => placeAt(until, onScreen)?.turn);
    expect(turnsAt(11)).not.toEqual(turnsAt(10.8));
  });
});
