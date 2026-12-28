import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { CharacterStory } from '../../../../characters/animation/story';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { heatAt, ICE_CUBES } from './ice-cubes';

const STORY: CharacterStory = { animation: ICE_CUBES, aura: 'snow' };
const IMAGE = 1 / 60;

describe('Les glaçons de MrSolarius', () => {
  itHoldsItsKeyPoses(STORY, [
    'looks-at-his-hand',
    'idea',
    'ice',
    'does-it-work',
    'it-works',
    'fist',
  ]);
  itLeavesTimeToRead(STORY, {
    text: ICE_CUBES.caption,
    from: 0,
    until: ICE_CUBES.seconds,
  });

  const { frames, seconds: drawnSeconds, timing, props } = ICE_CUBES;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const poseOn = (screen: number) => poseAt(frames, clock.at(screen).drawn);
  const [machine, ice] = props!;

  it('réfléchit assez longtemps, sans jamais rester figé', () => {
    const { start } = beatOf('ponders');
    const { holdsFrom } = beatOf('looks-at-his-hand');
    expect(holdsFrom - start).toBeGreaterThanOrEqual(3);
    for (let at = start; at < holdsFrom - 0.2; at += 0.05) {
      expect(poseOn(at + 0.2)).not.toEqual(poseOn(at));
    }
  });

  it('laisse un silence avant l’idée et avant le verdict', () => {
    for (const name of ['looks-at-his-hand', 'does-it-work']) {
      const { holdsFrom, end } = beatOf(name);
      expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
      expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    }
  });

  it('ne change de place qu’en l’air : ses pieds ne glissent pas', () => {
    for (let at = 0; at < beatOf('fist').end; at += IMAGE) {
      const [before, after] = [poseOn(at), poseOn(at + IMAGE)];
      if (before.y === 0 && after.y === 0) {
        expect(after.x).toBeCloseTo(before.x);
      }
    }
  });

  it('écrase le glaçon d’un coup', () => {
    const { start, holdsFrom } = beatOf('slams');
    expect(holdsFrom - start).toBeLessThan(0.15);
  });

  it.each(['burnt', 'idea', 'conjures', 'cheers'])(
    'décolle d’un coup : %s',
    (name) => {
      const { start } = beatOf(name);
      expect(poseOn(start + 4 * IMAGE).y - poseOn(start).y).toBeGreaterThan(2);
    },
  );

  it('ne reste jamais suspendu en l’air', () => {
    for (const { holdsFrom, end, until } of clock.beats) {
      if (end > holdsFrom) {
        expect(poseAt(frames, until).y).toBeCloseTo(0);
      }
    }
  });

  it('retient le verdict : encore rouge pendant le silence, puis vert', () => {
    const { end } = beatOf('does-it-work');
    const heatOn = (screen: number) => heatAt(clock.at(screen).drawn);
    expect(heatOn(beatOf('panics').end)).toBeCloseTo(1);
    expect(heatOn(end - IMAGE)).toBeGreaterThan(0.5);
    expect(heatOn(beatOf('it-works').holdsFrom)).toBeCloseTo(0);
  });

  it('fait encore trembler la machine pendant qu’il guette', () => {
    const { until } = beatOf('does-it-work');
    const [first, later] = [7.4, 7.42].map((onScreen) =>
      machine.placeAt(until, onScreen),
    );
    expect(first!.x).not.toBeCloseTo(later!.x);
  });

  it('ne sort le glaçon que dans son dos, bras déjà levés', () => {
    const appears = Array.from(
      { length: Math.ceil(clock.seconds * 60) },
      (_unused, image) => image * IMAGE,
    ).find((at) => (ice.placeAt(clock.at(at).drawn)?.size ?? 0) > 0)!;
    const { turn, rightArm } = poseOn(appears);
    expect(Math.cos(turn)).toBeLessThan(-0.7);
    expect(rightArm[0]).toBeLessThan(-2.5);
  });
});
