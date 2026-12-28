import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import type { CharacterStory } from '../../../../characters/animation/story';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { JUDGE, KNOCKS } from './judge';

const STORY: CharacterStory = { animation: JUDGE, aura: 'glint' };
const IMAGE = 1 / 60;

describe('Le juge de Litopia', () => {
  itHoldsItsKeyPoses(STORY, [
    'strains-his-ear',
    'glares-right',
    'very-well',
    'peeks',
    'peeks-again',
    'order-reigns',
  ]);

  const { frames, seconds, timing, props } = JUDGE;
  const clock = new StoryClock(seconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const onScreen = (at: number) => poseAt(frames, clock.at(at).drawn);

  it('abat son maillet d’un coup, à chaque fois', () => {
    for (const at of KNOCKS) {
      const hit = clock.screenAt(at);
      const swing =
        onScreen(hit).rightArm[0] - onScreen(hit - 0.13).rightArm[0];
      expect(swing).toBeGreaterThan(2);
    }
  });

  it('prend le temps d’écouter la salle avant le grand coup', () => {
    const listening = beatOf('very-well').end - beatOf('glares-left').start;
    expect(listening).toBeGreaterThan(3);
    expect(listening).toBeLessThan(5);
  });

  it('tend l’oreille sans jamais se figer longtemps', () => {
    const { start } = beatOf('glares-left');
    const { holdsFrom } = beatOf('very-well');
    for (const { end, holdsFrom: from } of clock.beats) {
      if (end > start && end < holdsFrom) {
        expect(end - from).toBeLessThanOrEqual(0.4);
      }
    }
  });

  it('se redresse d’un bond : ses pieds ne glissent pas', () => {
    const { from, until } = beatOf('order-reigns');
    const heights = Array.from(
      { length: 9 },
      (_unused, part) =>
        poseAt(frames, from + ((part + 1) / 10) * (until - from)).y,
    );
    expect(Math.min(...heights)).toBeGreaterThan(0.2);
  });

  it('se tait avant de s’élancer, ni trop peu ni trop longtemps', () => {
    const { holdsFrom, end } = beatOf('very-well');
    expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
  });

  it('décolle d’un coup', () => {
    const { start } = beatOf('leaps-and-smashes');
    const climbs = Array.from(
      { length: 10 },
      (_unused, image) =>
        onScreen(start + (image + 1) * IMAGE).y -
        onScreen(start + image * IMAGE).y,
    );
    const fastest = Math.max(...climbs);
    expect(climbs.indexOf(fastest)).toBeLessThan(3);
    expect(fastest).toBeGreaterThan(2);
  });

  it('ne tient jamais une pose en l’air', () => {
    for (const { until } of timing!.beats!.filter(({ hold }) => hold)) {
      expect(poseAt(frames, until).y).toBeCloseTo(0);
    }
  });

  it('garde son socle à frapper jusqu’au dernier coup', () => {
    const [, block] = props!;
    for (let at = 0.2; at <= KNOCKS[2]; at += IMAGE) {
      expect(block.placeAt(at)!.size).toBeGreaterThan(0.95);
    }
  });
});
