import { CanvasTexture, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './barbanice';
import { CACTUS, COLUMNS, ISLAND_HEIGHT, RED_HAT } from './barbanice-props';

describe('Les biomes de Barbanice', () => {
  itHoldsItsKeyPoses(STORY, [
    'idea',
    'it-works',
    'nice-and-warm',
    'leans',
    'glares',
    'finds-the-small-ones',
    'looks-up',
    'bump',
    'shows-round',
  ]);

  const { frames, props, seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const poseOnScreen = (seconds: number) =>
    poseAt(frames, clock.at(seconds).drawn);
  const placeOf = (model: unknown, seconds: number) =>
    props!
      .find((prop) => prop.model === model)!
      .placeAt(clock.at(seconds).drawn);

  it('réfléchit assez longtemps pour qu’on se demande à quoi', () => {
    const { start } = beatOf('nothing-here');
    const { end } = beatOf('only-this-plant');
    expect(end - start).toBeGreaterThan(2);
    expect(end - start).toBeLessThan(3);
  });

  it('se tapote le menton, sans s’arrêter, tant qu’il cherche', () => {
    const { start, end } = beatOf('ponders');
    for (let at = start; at < end - 0.2; at += 1 / 60) {
      const arms = Array.from(
        { length: 13 },
        (_unused, image) => poseOnScreen(at + image / 60).rightArm[0],
      );
      const heads = Array.from(
        { length: 13 },
        (_unused, image) => poseOnScreen(at + image / 60).head[0],
      );
      const moved =
        Math.max(...arms) -
        Math.min(...arms) +
        Math.max(...heads) -
        Math.min(...heads);
      expect(moved).toBeGreaterThan(0.1);
    }
  });

  it('va vite quand il tape du pied, se pique ou se cogne', () => {
    const lasting = (name: string) =>
      beatOf(name).holdsFrom - beatOf(name).start;
    expect(lasting('stamps-snow')).toBeLessThan(0.15);
    expect(lasting('stamps-desert')).toBeLessThan(0.15);
    expect(lasting('stung')).toBeLessThan(0.3);
    expect(lasting('jumps-for-joy')).toBeLessThan(0.3);
  });

  it('laisse un silence, appuyé au cactus, avant la piqûre', () => {
    const { holdsFrom, end } = beatOf('leans');
    expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    const { y } = poseOnScreen(end + 0.08);
    expect(y).toBeGreaterThan(ISLAND_HEIGHT + 5);
  });

  it('ne touche pas le cactus avant de s’y appuyer', () => {
    const body = new CharacterBody(
      new CanvasTexture(document.createElement('canvas')),
      'classic',
    );
    const reachAt = (seconds: number) => {
      body.take(poseOnScreen(seconds));
      body.root.updateMatrixWorld(true);
      return body.holders['left-hand'].getWorldPosition(new Vector3()).x;
    };
    const cactusSide = placeOf(CACTUS, beatOf('leans').end)!.x - 2.3;
    const { holdsFrom } = beatOf('nice-and-warm');
    for (let at = holdsFrom; at < beatOf('too-hot').end; at += 1 / 60) {
      expect(reachAt(at)).toBeLessThan(cactusSide);
    }
    expect(reachAt(beatOf('leans').end)).toBeGreaterThan(cactusSide);
  });

  it('change toute l’île avant qu’il ne la regarde', () => {
    ['it-works', 'nice-and-warm', 'finds-the-small-ones'].forEach(
      (name, rank) => {
        const { holdsFrom } = beatOf(name);
        for (const { model } of COLUMNS) {
          expect(placeOf(model, holdsFrom)!.shade).toBeCloseTo(rank + 1);
        }
      },
    );
  });

  it('se cogne en plein élan, et le chapeau rebondit', () => {
    const { end } = beatOf('jumps-for-joy');
    const climb = poseOnScreen(end - 0.001).y - poseOnScreen(end - 1 / 60).y;
    expect(climb).toBeGreaterThan(0.6);
    const heightAt = (seconds: number) => placeOf(RED_HAT, seconds)!.y;
    expect(heightAt(end + 0.04)).toBeGreaterThan(heightAt(end - 0.1) + 3);
  });

  it('garde les pieds au sol quand il grelotte', () => {
    const { start, end } = beatOf('shivers');
    for (let at = start; at < end; at += 1 / 60) {
      expect(poseOnScreen(at).x).toBeCloseTo(0);
      expect(poseOnScreen(at).y).toBeCloseTo(ISLAND_HEIGHT);
    }
  });

  it('secoue tout son corps avec sa main piquée', () => {
    const { start, end } = beatOf('shakes-his-hand');
    const leans = Array.from(
      { length: Math.floor((end - start) * 60) },
      (_unused, image) => poseOnScreen(start + image / 60).lean,
    );
    expect(Math.max(...leans)).toBeGreaterThan(0.04);
    expect(Math.min(...leans)).toBeLessThan(-0.04);
  });

  it('monte d’un seul élan, puis retombe', () => {
    const { start, end } = beatOf('leaps');
    const heights = Array.from(
      { length: Math.floor((end - start) * 60) },
      (_unused, image) => poseOnScreen(start + image / 60).y,
    );
    const top = heights.indexOf(Math.max(...heights));
    heights.slice(1).forEach((height, rank) => {
      const climb = height - heights[rank];
      expect(rank < top ? climb : -climb).toBeGreaterThan(0);
    });
  });

  it('se frotte la bosse assez longtemps pour qu’on en rie', () => {
    const { start, end } = beatOf('rubs-his-head');
    expect(end - start).toBeGreaterThanOrEqual(0.7);
    const leans = Array.from(
      { length: Math.floor((end - start) * 60) },
      (_unused, image) => poseOnScreen(start + image / 60).lean,
    );
    const swings = leans.filter(
      (lean, rank) =>
        rank > 0 && Math.sign(lean) !== Math.sign(leans[rank - 1]),
    );
    expect(swings.length).toBeGreaterThanOrEqual(4);
  });

  it('ne se fige pas en l’air pendant son grand saut', () => {
    const { start, end } = beatOf('leaps');
    for (let at = start; at < end - 0.1; at += 1 / 60) {
      const now = poseOnScreen(at);
      const soon = poseOnScreen(at + 0.1);
      const moved =
        Math.abs(soon.y - now.y) +
        Math.abs(soon.rightLeg[0] - now.rightLeg[0]) * 12;
      expect(moved).toBeGreaterThan(0.25);
    }
  });
});
