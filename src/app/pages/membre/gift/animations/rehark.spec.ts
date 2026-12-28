import { poseAt } from '../../../../characters/animation/keyframes';
import { cast, seededRandom } from '../../../../characters/animation/particles';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import {
  CAUGHT,
  LAID,
  LANDED,
  LANDINGS,
  ON_THE_EDGE,
  POF,
  READY,
  STORY,
  TIPPED,
} from './rehark';
import { EGG, PO, YO } from './rehark-props';

describe('La « POYO PARTY !!! » de RehArk', () => {
  itHoldsItsKeyPoses(STORY, [
    'sulks',
    'something-up-there',
    'he-tilts',
    'silence',
    'as-if-nothing',
    'checks-left',
    'checks-right',
    'nobody-saw',
    'did-not-look',
    'it-admires',
  ]);

  const { frames, seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const onScreen = (from: number, until: number) =>
    clock.screenAt(until) - clock.screenAt(from);

  /** From one image to the next at 60 Hz, how fast he goes up. */
  const climbs = (from: number, images: number) =>
    Array.from({ length: images }, (_unused, image) => {
      const heightAt = (count: number) =>
        poseAt(frames, clock.at(from + count / 60).drawn).y;
      return heightAt(image + 1) - heightAt(image);
    });

  it('laisse les gestes vifs : les chutes, le bond et la main', () => {
    const lasting = (name: string) =>
      beatOf(name).holdsFrom - beatOf(name).start;
    expect(lasting('chicken-falls')).toBeLessThan(0.35);
    expect(lasting('crouches')).toBeLessThan(0.2);
    expect(lasting('poyo')).toBeLessThan(0.45);
    expect(onScreen(TIPPED, CAUGHT)).toBeLessThan(0.25);
  });

  it('bondit d’un coup', () => {
    const jump = climbs(beatOf('poyo').start, 10);
    const fastest = Math.max(...jump);
    expect(jump.indexOf(fastest)).toBeLessThan(3);
    expect(fastest).toBeGreaterThan(1.5);
  });

  it('laisse les invitées arriver de plus en plus vite', () => {
    const [second, third, fourth] = LANDINGS.map((at) => clock.screenAt(at));
    expect(second - clock.screenAt(POF)).toBeGreaterThan(third - second);
    expect(third - second).toBeGreaterThan(fourth - third);
  });

  it('se tait avant la fête, ni trop peu ni trop longtemps', () => {
    const { start, end } = beatOf('silence');
    expect(end - start).toBeGreaterThanOrEqual(0.4);
    expect(end - start).toBeLessThanOrEqual(0.65);
  });

  it('danse à la vitesse du dessin', () => {
    const { start, end, from, until } = beatOf('party');
    expect(end - start).toBeCloseTo(until - from);
  });

  it('laisse le temps de lire « POYO » à chaque fois', () => {
    const letters = STORY.animation.bursts!.filter(
      ({ kind }) => kind === PO || kind === YO,
    );
    expect(letters).toHaveLength(6);
    for (let rank = 0; rank < letters.length; rank += 2) {
      const [po, yo] = letters.slice(rank, rank + 2);
      expect([po.kind, yo.kind]).toEqual([PO, YO]);
      // They fly at their own speed, and shrink over the last third of their life
      const [{ life }] = cast([po], seededRandom(1));
      const both = life * 0.65 - onScreen(po.at, yo.at);
      expect(both).toBeGreaterThanOrEqual(0.6 - 1e-6);
    }
  });

  it('fait hésiter l’œuf deux fois au bord de la capuche, puis tomber', () => {
    const [{ placeAt }] = STORY.animation.props!.filter(
      ({ model }) => model === EGG,
    );
    expect(placeAt(LAID - 0.1)?.size ?? 0).toBe(0);
    expect(onScreen(ON_THE_EDGE, TIPPED)).toBeGreaterThanOrEqual(0.7);
    const edge = placeAt(ON_THE_EDGE)!.x;
    const leaning: number[] = [];
    for (let at = ON_THE_EDGE; at < TIPPED - 0.04; at += 1 / 60) {
      leaning.push(placeAt(at)!.x - edge);
    }
    const half = leaning.length / 2;
    const [first, last] = [leaning.slice(0, half), leaning.slice(half)].map(
      (part) => Math.min(...part),
    );
    expect(first).toBeLessThan(-0.4);
    expect(last).toBeLessThan(first);
    expect(placeAt(CAUGHT)!.y).toBeLessThan(placeAt(TIPPED)!.y - 10);
  });

  it('attrape l’œuf sans tourner la tête', () => {
    const headAt = (at: number) => poseAt(frames, at).head;
    expect(headAt(CAUGHT)).toEqual(headAt(TIPPED - 0.1));
  });

  it('finit la fête avant de faire comme si de rien n’était', () => {
    const { until } = beatOf('as-if-nothing');
    const big = STORY.animation.props!.filter(({ placeAt, on }) => {
      const place = placeAt(until);
      return !on && place && (place.size ?? 1) > 0.01;
    });
    expect(big).toHaveLength(0);
    expect(LANDED).toBeGreaterThan(READY);
  });
});
