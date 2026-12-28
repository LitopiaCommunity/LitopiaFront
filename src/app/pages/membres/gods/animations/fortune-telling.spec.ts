import { poseAt } from '../../../../characters/animation/keyframes';
import type { CharacterStory } from '../../../../characters/animation/story';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import { FLASHES, FORTUNE_TELLING, POINTS, VISION } from './fortune-telling';
import { CRYSTAL_BALL, ORACLE_PIG } from './fortune-telling-props';

describe('La voyance de Kardi', () => {
  const story: CharacterStory = { animation: FORTUNE_TELLING, aura: 'rune' };
  const { frames, seconds, timing, caption, props, bursts, shocks } =
    story.animation;
  const clock = new StoryClock(seconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const poseOn = (onScreen: number) => poseAt(frames, clock.at(onScreen).drawn);
  const placeOf = (model: object, onScreen: number) =>
    props!
      .find((prop) => prop.model === model)!
      .placeAt(clock.at(onScreen).drawn, onScreen);

  itLeavesTimeToRead(story, { text: caption, from: 0, until: seconds });
  itHoldsItsKeyPoses(story, [
    'wonders',
    'nose-on-it',
    'stunned',
    'sees-the-pig',
    'looks-at-you',
    'points-at-you',
  ]);

  it('prend le temps de chercher l’avenir', () => {
    const searching = beatOf('nose-on-it').start - beatOf('peers').start;
    expect(searching).toBeGreaterThan(2.5);
  });

  it('n’est jamais inerte quand il cherche, réfléchit ou écoute', () => {
    for (const name of [
      'from-one-side',
      'from-the-other',
      'wonders',
      'pig-whispers',
    ]) {
      const { start, holdsFrom } = beatOf(name);
      let still = 0;
      let longest = 0;
      for (let image = 1; image <= (holdsFrom - start) * 60; image++) {
        const [before, now] = [image - 1, image]
          .map((count) => poseOn(start + count / 60))
          .map(({ head, bend, lean }) => [...head, bend, lean]);
        const moves = now.some(
          (angle, rank) => Math.abs(angle - before[rank]) >= 0.01,
        );
        still = moves ? 0 : still + 1;
        longest = Math.max(longest, still);
      }
      expect(longest / 60, name).toBeLessThanOrEqual(0.3);
    }
  });

  it('se rapproche du cochon à chaque mot, puis recule de surprise', () => {
    const { start, holdsFrom } = beatOf('pig-whispers');
    const bends = [0, 0.27, 0.55, 0.83, 1.05].map(
      (after) => poseOn(start + after).bend,
    );
    expect(bends[1]).toBeGreaterThan(bends[0] + 0.04);
    expect(bends[2]).toBeGreaterThan(bends[1] + 0.04);
    expect(bends[3]).toBeGreaterThan(bends[2] + 0.04);
    expect(bends[4]).toBeLessThan(bends[3] - 0.15);
    // Then he nods
    const nods = poseOn(start + 1.3).head[0] - poseOn(holdsFrom).head[0];
    expect(nods).toBeGreaterThan(0.3);
  });

  it('se penche d’un côté de la boule, puis de l’autre', () => {
    expect(poseOn(beatOf('from-one-side').holdsFrom).lean).toBeGreaterThan(0.1);
    expect(poseOn(beatOf('from-the-other').holdsFrom).lean).toBeLessThan(-0.1);
  });

  it('hésite, la main au menton, avant de regarder de tout près', () => {
    const { start, holdsFrom, end } = beatOf('wonders');
    expect(end - start).toBeGreaterThan(1);
    expect(poseOn(holdsFrom).rightArm[0]).toBeLessThan(-1.7);
    // His head goes from one shoulder to the other
    const tilts = [0.44, holdsFrom - start].map(
      (after) => poseOn(start + after).head[2],
    );
    expect(tilts[0]).toBeGreaterThan(0.2);
    expect(tilts[1]).toBeLessThan(-0.2);
  });

  it('ne bouge que la tête et les bras quand il aperçoit le cochon', () => {
    const { start, holdsFrom } = beatOf('sees-the-pig');
    expect(holdsFrom - start).toBeLessThan(0.2);
    expect(poseOn(holdsFrom).head[1]).toBeGreaterThan(0.6);
    expect(poseOn(holdsFrom).turn).toBeCloseTo(poseOn(start).turn);
  });

  it('laisse un silence avant la vision : la boule est éteinte, rien ne part', () => {
    const { holdsFrom, end } = beatOf('nose-on-it');
    expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    expect(placeOf(CRYSTAL_BALL, holdsFrom + 0.1)?.shade).toBeCloseTo(0);
    expect(placeOf(ORACLE_PIG, end - 0.01)?.size ?? 0).toBeCloseTo(0);
    // A burst at the cut would leave before the hold
    const flash = bursts!.find(({ kind }) => kind === 'flash')!;
    for (const at of [flash.at, ...shocks!]) {
      expect(at).toBe(FLASHES);
      expect(clock.screenAt(at)).toBeGreaterThan(end);
      expect(clock.screenAt(at) - end).toBeLessThan(0.05);
    }
  });

  it('sursaute d’un coup, juste après l’éclair', () => {
    const start = clock.screenAt(VISION + 0.001);
    const climbs = Array.from({ length: 20 }, (_unused, image) => {
      const heightAt = (count: number) => poseOn(start + count / 60).y;
      return heightAt(image + 1) - heightAt(image);
    });
    const leaves = climbs.findIndex((climb) => climb > 0.1);
    const fastest = Math.max(...climbs);
    expect(leaves).toBeLessThanOrEqual(6);
    expect(climbs.indexOf(fastest) - leaves).toBeLessThan(3);
    expect(fastest).toBeGreaterThan(1.5);
  });

  it('montre le visiteur d’un geste vif', () => {
    const { start, holdsFrom } = beatOf('points-at-you');
    expect(holdsFrom - start).toBeLessThan(0.2);
    expect(poseOn(start).rightArm[0]).toBeGreaterThan(0.5);
    expect(poseAt(frames, POINTS).rightArm[0]).toBeLessThan(-1.5);
  });

  it('ne tient jamais le cochon en l’air', () => {
    for (const { holdsFrom, end } of clock.beats) {
      if (end > holdsFrom) {
        expect(placeOf(ORACLE_PIG, holdsFrom)?.y ?? 0).toBeCloseTo(0);
      }
    }
  });

  it('garde la boule vivante pendant les tenues', () => {
    const { holdsFrom } = beatOf('stunned');
    const [first, later] = [0.05, 0.25].map((after) =>
      placeOf(CRYSTAL_BALL, holdsFrom + after),
    );
    expect(later!.turn).not.toBeCloseTo(first!.turn!);
  });
});
