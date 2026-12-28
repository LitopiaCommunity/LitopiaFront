import { STORY } from './era-heathers';
import { BLACK_CAT, BREW, CAULDRON } from './era-heathers-props';

describe('La sorcière à la baguette de sirop', () => {
  const { props = [], seconds } = STORY.animation;
  const trackOf = (model: unknown) => {
    const track = props.find((prop) => prop.model === model);
    if (!track) {
      throw new Error('Accessoire absent');
    }
    return track;
  };
  const moments = Array.from(
    { length: Math.floor(seconds * 30) },
    (_unused, image) => image / 30,
  );

  it('garde la potion dans son chaudron, même soulevé', () => {
    for (const moment of moments) {
      expect(trackOf(BREW).placeAt(moment)).toMatchObject(
        trackOf(CAULDRON).placeAt(moment) ?? {},
      );
    }
  });

  it('ne montre le chat qu’après les trois potions', () => {
    expect(trackOf(BLACK_CAT).placeAt(2.7)).toBeNull();
    expect(trackOf(BLACK_CAT).placeAt(3.5)?.size).toBeGreaterThan(1);
  });
});
