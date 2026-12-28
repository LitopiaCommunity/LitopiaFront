import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { CLUCKS, HEN_LANDS, HEN_LEAPS, HUSH, PLEASED, STORY } from './xevilior';
import { CAKE, CAT, COW, HEN, PIG, SHEEP } from './xevilior-props';

describe('La Ferme Tagueule de Xevilior', () => {
  itHoldsItsKeyPoses(STORY, [
    'hush',
    'peers',
    'checks-right',
    'doubts',
    'lands',
    'gives-up',
    'serves',
    'licks',
  ]);

  const { frames, props, seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  /** Where a prop is at that second of the screen; she has two bodies, one on the ground and one on his head. */
  const placesOf = (model: unknown, onScreen: number) =>
    props!
      .filter((prop) => prop.model === model)
      .map(({ placeAt }) => placeAt(clock.at(onScreen).drawn, onScreen))
      .filter((place) => place !== null);
  const loudest = (onScreen: number) =>
    Math.max(
      ...[COW, PIG, SHEEP, HEN].flatMap(({ mouth }) =>
        placesOf(mouth, onScreen).map(({ size = 1 }) => size),
      ),
    );

  it('garde vifs le bond, l’envol et le tour', () => {
    const lasting = (name: string) =>
      beatOf(name).holdsFrom - beatOf(name).start;
    expect(lasting('hush')).toBeLessThan(0.3);
    expect(lasting('flies')).toBeLessThan(0.4);
    expect(lasting('lands')).toBeLessThan(0.25);
    expect(lasting('spins')).toBeLessThan(0.45);
  });

  it('se redresse d’un coup pour demander le silence', () => {
    const { start } = beatOf('hush');
    const heightAt = (image: number) =>
      poseAt(frames, clock.at(start + image / 60).drawn).y;
    expect(heightAt(1)).toBeGreaterThan(2);
    expect(heightAt(3)).toBeGreaterThan(5);
  });

  it('fait taire toute la ferme, de son geste à l’envol de la poule', () => {
    const last = clock.screenAt(HEN_LEAPS);
    for (let at = clock.screenAt(HUSH); at < last; at += 1 / 60) {
      expect(loudest(at)).toBeCloseTo(0);
    }
    expect(loudest(clock.screenAt(HUSH) - 0.15)).toBeGreaterThan(0.5);
    expect(loudest(beatOf('choir').start + 0.15)).toBeGreaterThan(0.9);
  });

  it('prend le temps de vérifier, puis laisse la poule craquer', () => {
    const since = (name: string) =>
      clock.screenAt(PLEASED) - beatOf(name).start;
    expect(since('checks-left')).toBeGreaterThan(2.5);
    const struggle = clock.screenAt(HEN_LEAPS) - clock.screenAt(PLEASED);
    expect(struggle).toBeGreaterThan(0.5);
    expect(struggle).toBeLessThan(0.9);
  });

  it('ne se fige jamais longtemps pendant qu’il vérifie', () => {
    for (const name of ['checks-left', 'peers', 'checks-right', 'doubts']) {
      const { holdsFrom, end } = beatOf(name);
      expect(end - holdsFrom).toBeLessThanOrEqual(0.35);
    }
  });

  it('fait reculer le mouton et détourner la tête au cochon, pris sur le fait', () => {
    const sheep = beatOf('peers');
    const [near] = placesOf(SHEEP.head, sheep.holdsFrom);
    const [far] = placesOf(SHEEP.head, sheep.end - 0.02);
    expect(near.z! - far.z!).toBeGreaterThan(1.5);
    const pig = beatOf('checks-right');
    const [staring] = placesOf(PIG.head, pig.holdsFrom);
    const [innocent] = placesOf(PIG.head, pig.end - 0.02);
    expect(innocent.turn! - staring.turn!).toBeGreaterThan(0.6);
  });

  it('soupire longuement, puis retombe d’un coup', () => {
    const lasting = (name: string) =>
      beatOf(name).holdsFrom - beatOf(name).start;
    expect(lasting('sighs')).toBeGreaterThanOrEqual(0.4);
    expect(lasting('gives-up')).toBeLessThan(0.25);
  });

  it('laisse le chat se lécher deux fois, puis plus rien avant le vacarme', () => {
    const { start, holdsFrom, end } = beatOf('licks');
    const tongueAt = (at: number) => placesOf(CAT.mouth, at)[0].size!;
    const quarter = (holdsFrom - start) / 4;
    expect(tongueAt(start + quarter)).toBeGreaterThan(0.6);
    expect(tongueAt(start + 2 * quarter)).toBeCloseTo(0);
    expect(tongueAt(start + 3 * quarter)).toBeGreaterThan(0.6);
    expect(tongueAt((holdsFrom + end) / 2)).toBeCloseTo(0);
  });

  it('crie sans traîner, et se tait avant de se ranger', () => {
    const { start, end } = beatOf('choir');
    expect(end - start).toBeLessThanOrEqual(1.3);
    for (let at = end; at < clock.seconds; at += 1 / 60) {
      expect(loudest(at)).toBeCloseTo(0);
    }
  });

  it('regarde vraiment d’un côté, de l’autre, puis encore du premier', () => {
    const gazeAt = (name: string) => {
      const { turn, head } = poseAt(frames, beatOf(name).until);
      return turn + head[1];
    };
    expect(gazeAt('peers')).toBeLessThan(-0.6);
    expect(gazeAt('checks-right')).toBeGreaterThan(0.6);
    expect(gazeAt('doubts')).toBeLessThan(-0.6);
  });

  it('laisse un silence entre la poule sur sa tête et son « cot »', () => {
    const { holdsFrom, end } = beatOf('lands');
    expect(end - holdsFrom).toBeLessThanOrEqual(0.55);
    for (let at = holdsFrom; at < end; at += 1 / 60) {
      expect(loudest(at)).toBeCloseTo(0);
      // His face is up: she does not hide it
      const { bend, head } = poseAt(frames, clock.at(at).drawn);
      expect(bend + head[0]).toBeLessThan(0);
    }
    expect(loudest(clock.screenAt(CLUCKS))).toBeGreaterThan(0.9);
  });

  it('pose la poule au sommet de sa tête, sans saut d’image', () => {
    const before = placesOf(HEN.body, clock.screenAt(HEN_LANDS) - 0.001);
    const after = placesOf(HEN.body, clock.screenAt(HEN_LANDS) + 0.001);
    expect(before).toHaveLength(1);
    expect(after).toHaveLength(1);
    expect(before[0].y).toBeGreaterThan(30);
  });

  it('garde le gâteau sur ses mains quand le vacarme le fait sursauter', () => {
    const calm = beatOf('choir').start;
    const cakeAt = (at: number) => placesOf(CAKE, at)[0].y;
    const heightAt = (at: number) => poseAt(frames, clock.at(at).drawn).y;
    let highest = 0;
    for (let at = calm; at < calm + 0.3; at += 1 / 60) {
      expect(cakeAt(at) - cakeAt(calm)).toBeCloseTo(heightAt(at));
      highest = Math.max(highest, heightAt(at));
    }
    expect(highest).toBeGreaterThan(2);
  });
});
