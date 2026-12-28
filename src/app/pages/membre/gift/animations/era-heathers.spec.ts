import { poseAt } from '../../../../characters/animation/keyframes';
import type { PropModel } from '../../../../characters/animation/prop-model';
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
  const { frames, props = [], seconds } = STORY.animation;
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
});
