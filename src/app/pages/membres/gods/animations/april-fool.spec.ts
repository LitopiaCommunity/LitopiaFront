import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { LimbAngles, Pose } from '../../../../characters/animation/pose';
import type { CharacterStory } from '../../../../characters/animation/story';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { APRIL_FOOL } from './april-fool';

const STORY: CharacterStory = { animation: APRIL_FOOL, aura: 'glint' };
const IMAGE = 1 / 60;

describe('Le faux départ de mumix', () => {
  itHoldsItsKeyPoses(STORY, [
    'the-keys',
    'keeps-them',
    'hands-them-over',
    'empty-handed',
    'sighs',
    'peeks',
    'looks-closer',
    'giggles',
    'april-fool',
    'got-you',
  ]);

  const { frames, seconds, timing, props } = APRIL_FOOL;
  const clock = new StoryClock(seconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const poseOnScreen = (at: number) => poseAt(frames, clock.at(at).drawn);

  it('s’en va d’un pas lourd, sans que ses pieds glissent', () => {
    const { start, end } = beatOf('walks-away');
    let steps = 0;
    for (let at = start; at + IMAGE < end; at += IMAGE) {
      const [before, after] = [at, at + IMAGE].map(poseOnScreen);
      const slides = (['rightLeg', 'leftLeg'] as const).map((leg) =>
        Math.abs(footX(after, after[leg]) - footX(before, before[leg])),
      );
      expect(Math.min(...slides)).toBeLessThan(0.1);
      if (before.rightLeg[0] * after.rightLeg[0] < 0) {
        steps++;
      }
    }
    expect((end - start) / (steps + 1)).toBeGreaterThan(0.4);
    expect(poseOnScreen(end).x).toBeGreaterThan(9);
  });

  it('hésite avant de rendre les clés', () => {
    const armAt = (name: string) => poseOnScreen(beatOf(name).end).rightArm[1];
    expect(armAt('keeps-them') - armAt('offers-them')).toBeGreaterThan(0.6);
    expect(armAt('hands-them-over')).toBeCloseTo(armAt('offers-them'), 1);
  });

  it('les reprend contre lui, à deux mains', () => {
    const { rightArm, leftArm } = poseOnScreen(beatOf('keeps-them').end);
    for (const [forward] of [rightArm, leftArm]) {
      expect(forward).toBeLessThan(-0.9);
    }
    // Each one goes across his chest, towards the other
    expect(rightArm[1]).toBeGreaterThan(0.3);
    expect(leftArm[1]).toBeLessThan(-0.3);
  });

  it('soupire de tout son corps', () => {
    const { start, holdsFrom } = beatOf('sighs');
    const bends: number[] = [];
    for (let at = start; at < holdsFrom; at += IMAGE) {
      bends.push(poseOnScreen(at).bend);
    }
    const breathedOut = poseOnScreen(holdsFrom).bend;
    expect(breathedOut - Math.min(...bends)).toBeGreaterThan(0.5);
    expect(breathedOut - bends[0]).toBeGreaterThan(0.1);
  });

  it('lâche les clés là où sa main les tenait', () => {
    const [, left] = props!;
    const { until } = beatOf('hands-them-over');
    expect(left.placeAt(until)).toBeNull();
    const place = left.placeAt(until + 0.001)!;
    // From his shoulder, at arm's length: his arm is horizontal, and so are they
    expect(place.x).toBeCloseTo(-13, 1);
    expect(place.y).toBeCloseTo(23, 1);
    expect(place.spin).toBeCloseTo(Math.PI / 2, 1);
    expect(poseAt(frames, until).rightArm[1]).toBeCloseTo(-Math.PI / 2);
  });

  it('les plante dans le sol, où elles l’attendent', () => {
    const [, left] = props!;
    const planted = left.placeAt(beatOf('turns-away').until)!;
    const later = left.placeAt(beatOf('got-you').until)!;
    expect(later.x).toBeCloseTo(planted.x);
    expect(later.y).toBeCloseTo(planted.y);
    expect(later.size).toBeCloseTo(1);
  });

  it('ne montre son visage qu’un instant avant la surprise', () => {
    const { start } = beatOf('peeks');
    const { end } = beatOf('looks-closer');
    expect(end - start).toBeLessThan(1.2);
    const facing = (at: number) => {
      const { turn, head } = poseOnScreen(at);
      return Math.cos(turn + head[1]);
    };
    expect(facing(beatOf('sighs').end)).toBeLessThan(-0.9);
    expect(facing(end - IMAGE)).toBeGreaterThan(0.5);
    expect(facing(beatOf('giggles').end - IMAGE)).toBeLessThan(-0.9);
  });

  it('se fige avant de bondir, ni trop peu ni trop longtemps', () => {
    const { holdsFrom, end } = beatOf('giggles');
    expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
  });

  it('ne reste pas planté, le doigt levé, avant de se ranger', () => {
    const { until } = beatOf('got-you');
    const { end } = beatOf('nods');
    expect(end - beatOf('got-you').holdsFrom).toBeLessThan(0.65);
    const nodding = poseOnScreen(beatOf('nods').start + 0.13).bend;
    expect(nodding - poseAt(frames, until).bend).toBeGreaterThan(0.2);
  });

  it('bondit d’un coup', () => {
    const { start, holdsFrom } = beatOf('leaps');
    expect(holdsFrom - start).toBeLessThan(0.4);
    const heightAt = (image: number) => poseOnScreen(start + image * IMAGE).y;
    for (const image of [0, 1, 2]) {
      expect(heightAt(image + 1) - heightAt(image)).toBeGreaterThan(2.4);
    }
  });
});

/** Where a foot is, from the left to the right of the screen. */
function footX({ x, turn, size }: Pose, [forward]: LimbAngles): number {
  return x - size * 12 * Math.sin(forward) * Math.sin(turn);
}
