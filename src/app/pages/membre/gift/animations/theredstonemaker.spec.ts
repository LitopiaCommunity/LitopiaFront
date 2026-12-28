import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { PropModel } from '../../../../characters/animation/prop-model';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { STORY } from './theredstonemaker';
import { LEVER_HANDLE, MINECART, PAKO } from './theredstonemaker-props';

describe('Le « tadadam » de TheRedstoneMaker', () => {
  itHoldsItsKeyPoses(STORY, [
    'watch-this',
    'wait-for-it',
    'tadadam',
    'what-is-that',
    'oh-oh',
    'looks-around',
    'pako-rises',
    'et-voila',
    'who-did-that',
    'face-to-face',
    'both-look',
  ]);

  const { frames, seconds: drawnSeconds, timing, props } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const lasting = (name: string) => beatOf(name).holdsFrom - beatOf(name).start;
  const poseOn = (seconds: number) => poseAt(frames, clock.at(seconds).drawn);
  const placeOn = (model: PropModel, seconds: number) =>
    props!
      .find((prop) => prop.model === model)!
      .placeAt(clock.at(seconds).drawn, seconds);

  /** From one image to the next, at 60 Hz, over a beat. */
  const imagesOf = (name: string) => {
    const { start, holdsFrom } = beatOf(name);
    return Array.from(
      { length: Math.floor((holdsFrom - start) * 60) },
      (_unused, image) => start + image / 60,
    );
  };

  it('va vite quand il agit : le levier, le saut, la charge, l’éjection', () => {
    expect(lasting('pulls')).toBeLessThan(0.3);
    expect(lasting('dam')).toBeLessThan(0.35);
    expect(lasting('charges')).toBeLessThan(0.3);
    expect(lasting('flung')).toBeLessThan(0.3);
  });

  it('se tait avant « DAM », accroupi, puis décolle d’un coup', () => {
    const { holdsFrom, end } = beatOf('wait-for-it');
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    expect(poseOn(end - 0.01).bend).toBeGreaterThan(0.5);
    const climbs = imagesOf('dam').map(
      (at) => poseOn(at + 1 / 60).y - poseOn(at).y,
    );
    expect(Math.max(...climbs)).toBeGreaterThan(1.5);
  });

  it('voit le wagonnet avant d’être fauché : il ne bouge pas les pieds', () => {
    const { start } = beatOf('tadadam');
    for (let at = start; at < beatOf('charges').holdsFrom; at += 1 / 60) {
      expect(poseOn(at).x).toBeCloseTo(-13);
    }
    // Towards the minecart, then towards the visitor
    expect(poseOn(beatOf('what-is-that').end - 0.01).head[1]).toBeLessThan(
      -0.8,
    );
    expect(Math.abs(poseOn(beatOf('oh-oh').end - 0.01).head[1])).toBeLessThan(
      0.3,
    );
  });

  it('laisse le wagonnet trépigner, prendre son élan, puis charger', () => {
    const { holdsFrom, end } = beatOf('oh-oh');
    const heights = [0.05, 0.1, 0.15, 0.2].map(
      (after) => placeOn(MINECART, holdsFrom + after)!.y,
    );
    expect(new Set(heights).size).toBeGreaterThan(1);
    const waits = placeOn(MINECART, end - 0.01)!.x;
    const { holdsFrom: goes } = beatOf('draws-back');
    const back = placeOn(MINECART, goes - 0.001)!.x;
    expect(back).toBeLessThan(waits - 2);
    // It gathers itself for an instant, and he sees it coming
    expect(placeOn(MINECART, goes - 0.05)!.x).toBeCloseTo(back);
    expect(poseOn(goes - 0.001).head[1]).toBeLessThan(-0.4);
    const along = imagesOf('charges').map((at) => placeOn(MINECART, at)!.x);
    expect(along[along.length - 1]).toBeGreaterThan(waits + 1.5);
  });

  it('prend le temps de se prélasser, puis file autour du temple', () => {
    expect(lasting('lounges')).toBeGreaterThan(1.4);
    expect(lasting('around')).toBeLessThan(lasting('lounges') / 2);
  });

  it('bat la mesure du pied pendant qu’il se prélasse, puis arrête', () => {
    const lifted = (name: string) => {
      const foot = imagesOf(name).map((at) => poseOn(at).leftLeg[0]);
      const rest = poseOn(beatOf('lounges').holdsFrom).leftLeg[0];
      return foot.map((angle) => rest - angle > 0.2);
    };
    const beats = lifted('lounges').filter(
      (isUp, image, all) => isUp && image > 0 && !all[image - 1],
    );
    expect(beats.length).toBeGreaterThanOrEqual(3);
    expect(lifted('around')).not.toContain(true);
  });

  it('montre tout Pako, face à nous, avant que le wagonnet ne ressorte', () => {
    const { holdsFrom, end } = beatOf('pako-rises');
    const cart = placeOn(MINECART, holdsFrom)!;
    for (let at = holdsFrom; at < end - 0.01; at += 1 / 60) {
      expect(Math.abs(placeOn(PAKO, at)!.turn!)).toBeLessThan(0.3);
      expect(placeOn(MINECART, at)!.x).toBeCloseTo(cart.x);
    }
  });

  it('ne montre Pako qu’une fois le wagonnet caché', () => {
    const { start, end } = beatOf('nobody');
    // Nothing at all happens first
    for (let at = start; at < end - 0.01; at += 1 / 60) {
      expect(placeOn(PAKO, at)?.size ?? 0).toBe(0);
    }
    expect(end - start).toBeGreaterThanOrEqual(0.3);
    expect(end - start).toBeLessThanOrEqual(0.5);
    expect(placeOn(PAKO, end + 0.1)!.size).toBeCloseTo(1);
  });

  it('laisse Pako chercher : un côté, puis l’autre, le temps de regarder', () => {
    const turns = imagesOf('looks-around').map(
      (at) => placeOn(PAKO, at)!.turn!,
    );
    const looking = (side: (turn: number) => boolean) =>
      turns.filter(side).length / 60;
    expect(looking((turn) => turn < -0.5)).toBeGreaterThan(0.2);
    expect(looking((turn) => turn > 0.2)).toBeGreaterThan(0.2);
  });

  it('laisse comprendre le levier avant que tout s’en aille', () => {
    const cut = beatOf('click').holdsFrom;
    const up = placeOn(LEVER_HANDLE, cut)!.roll!;
    expect(up).toBeLessThan(placeOn(LEVER_HANDLE, cut - 0.3)!.roll! - 1);
    expect(beatOf('collapses').start - cut).toBeGreaterThan(0.5);
    expect(poseOn(beatOf('who-did-that').end - 0.01).head[1]).toBeGreaterThan(
      0.6,
    );
  });
});
