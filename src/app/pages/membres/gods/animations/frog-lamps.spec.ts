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
    'wonders',
    'tries-it',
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

  /** The highest that a lamp goes between two seconds of the screen. */
  const summitOf = (name: string) => {
    const { start, holdsFrom } = beatOf(name);
    const heights = Array.from(
      { length: Math.round((holdsFrom - start) * 60) },
      (_unused, image) => heightsAt(clock.at(start + image / 60).drawn),
    );
    return lamps.map((_lamp, rank) =>
      Math.max(...heights.map((row) => row[rank]!)),
    );
  };

  it('réfléchit deux bonnes secondes, sans rester figé', () => {
    const { start } = beatOf('ponders');
    const { end } = beatOf('decides');
    expect(end - start).toBeGreaterThan(2);
    const poses = Array.from(
      { length: Math.round((end - start) * 60) },
      (_unused, image) =>
        Object.values(
          poseAt(frames, clock.at(start + image / 60).drawn),
        ).flat(),
    );
    let still = 0;
    let longest = 0;
    let all = 0;
    poses.slice(1).forEach((pose, rank) => {
      const isStill = pose.every(
        (value, part) => Math.abs(value - poses[rank][part]) < 0.002,
      );
      still = isStill ? still + 1 : 0;
      all += isStill ? 1 : 0;
      longest = Math.max(longest, still);
    });
    expect(longest / 60).toBeLessThan(0.4);
    expect(all / poses.length).toBeLessThan(0.5);
  });

  it('dit oui de la tête, deux fois', () => {
    const { from, until } = beatOf('why-not');
    const headAt = (seconds: number) => poseAt(frames, seconds).head[0];
    expect(headAt(from + 0.12)).toBeGreaterThan(headAt(from) + 0.4);
    expect(headAt(from + 0.22)).toBeLessThan(headAt(from + 0.12) - 0.4);
    expect(headAt(until)).toBeGreaterThan(headAt(from + 0.22) + 0.3);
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

  it('laisse sa place à la grenouille tant qu’ils sautent', () => {
    const { from } = beatOf('coils');
    const { until } = beatOf('lands');
    for (let seconds = from; seconds < until; seconds += 1 / 60) {
      expect(poseAt(frames, seconds).x).toBeLessThanOrEqual(-4);
    }
  });

  it('jongle vivement : une lampe ne flotte pas d’une main à l’autre', () => {
    const { start, holdsFrom, from, until } = beatOf('juggles');
    const flight = 0.54;
    expect((flight * (holdsFrom - start)) / (until - from)).toBeLessThan(0.7);
  });

  it('prend son élan, puis lance les lampes plus haut que jamais', () => {
    const { from, until } = beatOf('winds-up');
    expect(poseAt(frames, until).bend).toBeGreaterThan(
      poseAt(frames, from).bend + 0.2,
    );
    const juggled = Math.max(...summitOf('juggles'));
    for (const summit of summitOf('throws-them-high')) {
      expect(summit).toBeGreaterThan(juggled + 4);
    }
    // They start to fall, then stay there
    for (const height of heightsAt(beatOf('they-hang').until)) {
      expect(height).toBeLessThan(juggled + 3);
    }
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
