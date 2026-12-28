import { poseAt } from '../../../../characters/animation/keyframes';
import type { PropModel } from '../../../../characters/animation/prop-model';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './era-heathers';
import {
  BLACK_CAT,
  bottle,
  BREW,
  CAULDRON,
  DIAMOND,
  GREEN,
  RED,
  VIOLET,
} from './era-heathers-props';

const HEAD = { top: 32, halfWidth: 5 };
const BOTTLE_HALF_WIDTH = 3;

describe('La sorcière à la baguette de sirop', () => {
  const { frames, props = [], seconds, timing } = STORY.animation;
  const clock = new StoryClock(seconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((beat) => beat.name === name)!;
  const lastingOf = (name: string) =>
    beatOf(name).holdsFrom - beatOf(name).start;

  itHoldsItsKeyPoses(STORY, [
    'raises-her-wand',
    'asks-you',
    'potions',
    'searches',
    'sighs',
    'silence',
    'stares',
    'holds-out',
    'so-proud',
  ]);

  const tracksOf = (model: PropModel) => {
    const drawing = JSON.stringify(model);
    const tracks = props.filter(
      (prop) => JSON.stringify(prop.model) === drawing,
    );
    if (tracks.length === 0) {
      throw new Error('Accessoire absent');
    }
    return tracks;
  };
  const [cauldron] = tracksOf(CAULDRON);
  const [brew] = tracksOf(BREW);
  const [cat] = tracksOf(BLACK_CAT);
  const potions = [RED, GREEN, VIOLET].map(
    (color) => tracksOf(bottle(color))[0],
  );
  const moments = Array.from(
    { length: Math.floor(seconds * 60) },
    (_unused, image) => image / 60,
  );

  it('garde la potion dans son chaudron, même soulevé', () => {
    for (const moment of moments) {
      expect(brew.placeAt(moment)).toMatchObject(
        cauldron.placeAt(moment) ?? {},
      );
    }
  });

  it('ne montre le chat qu’après les trois potions', () => {
    const catOut = moments.find((moment) => cat.placeAt(moment)) ?? 0;
    expect(catOut).toBeGreaterThan(0);
    for (const { placeAt } of potions) {
      const place = placeAt(catOut);
      expect(place?.size).toBeCloseTo(1);
      expect(place?.y).toBeGreaterThan(HEAD.top - 2);
    }
  });

  it('ne passe jamais une potion devant son visage', () => {
    for (const moment of moments) {
      const { x, y } = poseAt(frames, moment);
      for (const { placeAt } of potions) {
        const potion = placeAt(moment);
        const isBeside =
          !potion?.size ||
          Math.abs(potion.x - x) > HEAD.halfWidth + BOTTLE_HALF_WIDTH;
        expect(isBeside || potion.y > y + HEAD.top - 1).toBe(true);
      }
    }
  });

  it('fait passer un seul diamant du chat à la sorcière', () => {
    const [thrown, earned] = tracksOf(DIAMOND);
    expect(earned.on).toBe('left-hand');
    for (const moment of moments) {
      const shown = [thrown, earned].filter(({ placeAt }) => placeAt(moment));
      expect(shown).toHaveLength(cat.placeAt(moment) ? 1 : 0);
    }
  });

  it('prend son temps pour touiller et pour attendre un client', () => {
    // Two turns and a half, of a thick syrup
    expect(lastingOf('stirs') / 2.5).toBeGreaterThan(0.6);
    expect(beatOf('sighs').end - beatOf('looks-out').start).toBeGreaterThan(
      1.5,
    );
  });

  it('garde ses coups vifs : elle tire, elle lance son sort, elle sursaute', () => {
    for (const name of ['tugs', 'heaves', 'casts']) {
      expect(lastingOf(name)).toBeLessThan(0.16);
    }
    const { start } = beatOf('cat-out');
    const climbs = Array.from({ length: 8 }, (_unused, image) => {
      const heightAt = (count: number) =>
        poseAt(frames, clock.at(start + count / 60).drawn).y;
      return heightAt(image + 1) - heightAt(image);
    });
    const fastest = Math.max(...climbs);
    expect(climbs.indexOf(fastest)).toBeLessThan(4);
    expect(fastest).toBeGreaterThan(1.5);
  });

  it('la libère d’un coup : elle part en arrière, puis son tour s’éteint', () => {
    const { start, holdsFrom } = beatOf('pops-free');
    const poseOn = (onScreen: number) =>
      poseAt(frames, clock.at(onScreen).drawn);
    /** The middle of her head, about: `lean` turns her around her feet, `bend` around her hips. */
    const thrownBetween = (from: number, to: number) => {
      const [before, after] = [poseOn(from), poseOn(to)];
      return Math.hypot(
        after.x - before.x - 28 * (after.lean - before.lean),
        after.y - before.y,
      );
    };
    expect(thrownBetween(start, start + 1 / 60)).toBeGreaterThan(5);
    const turnedIn = (from: number) =>
      poseOn(from + 1 / 30).turn - poseOn(from).turn;
    expect(turnedIn(start + 0.12)).toBeGreaterThan(
      1.8 * turnedIn(holdsFrom - 1 / 30),
    );
  });

  it('cherche un client des deux côtés', () => {
    const sideOf = (name: string) => {
      const { turn, head } = poseAt(frames, clock.at(beatOf(name).end).drawn);
      return Math.sin(turn + head[1]);
    };
    expect(sideOf('looks-out')).toBeGreaterThan(0.6);
    expect(sideOf('searches')).toBeLessThan(-0.6);
  });

  it('réclame le diamant de tout son corps, deux fois', () => {
    const { start, end } = beatOf('gives-in');
    const bends = Array.from(
      { length: Math.floor((end - start) * 60) },
      (_unused, image) =>
        poseAt(frames, clock.at(start + image / 60).drawn).bend,
    );
    const nods = bends.filter(
      (bend, image) =>
        bend > 0.35 &&
        bend >= (bends[image - 1] ?? 0) &&
        bend > (bends[image + 1] ?? 0),
    );
    expect(nods).toHaveLength(2);
  });

  it('ne laisse rien bouger dans le chaudron, juste avant le chat', () => {
    const { start, end } = beatOf('silence');
    expect(end - start).toBeGreaterThanOrEqual(0.3);
    expect(end - start).toBeLessThanOrEqual(0.55);
    const placeAt = (onScreen: number) =>
      cauldron.placeAt(clock.at(onScreen).drawn, onScreen)!;
    const rumbling = beatOf('rumbles');
    const shakenIn = (from: number, to: number) =>
      Math.max(
        ...Array.from({ length: Math.floor((to - from) * 60) }, (_unused, i) =>
          Math.abs(placeAt(from + i / 60).spin!),
        ),
      );
    expect(shakenIn(rumbling.start, rumbling.end)).toBeGreaterThan(0.08);
    expect(shakenIn(start, end)).toBeCloseTo(0);
  });

  it('continue de tirer pendant tout l’effort : le chaudron tremble à l’écran', () => {
    const { start, holdsFrom } = beatOf('strains');
    const middle = (start + holdsFrom) / 2;
    const { drawn } = clock.at(middle);
    expect(cauldron.placeAt(drawn, middle)!.spin).not.toBeCloseTo(
      cauldron.placeAt(drawn, middle + 1 / 30)!.spin!,
    );
  });

  it('ne fait jamais se croiser les potions', () => {
    const landing = potions.map(({ placeAt }) =>
      moments.find((moment) => (placeAt(moment)?.size ?? 0) > 0),
    );
    const [red, green, violet] = landing.map((moment) => moment ?? 0);
    expect(violet).toBeLessThan(green);
    expect(green).toBeLessThan(red);
  });
});
