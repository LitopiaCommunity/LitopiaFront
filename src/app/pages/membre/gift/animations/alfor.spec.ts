import type { PropModel } from '../../../../characters/animation/prop-model';
import { STORY } from './alfor';
import { VRM, VRRM } from './alfor-props';

/** Between 751 and 1200 pixels wide, the window ends about there, in pixels of a skin. */
const EDGE_OF_WINDOW = 34;

const rightEdge = (model: PropModel) =>
  Math.max(...model.map(({ at, size }) => at[0] + size[0] / 2));

describe('Le cadeau d’Alfor', () => {
  it('garde les mots du moteur entiers dans une fenêtre étroite', () => {
    const { props = [], seconds } = STORY.animation;
    const words = props.filter(({ model }) => model === VRM || model === VRRM);
    expect(words.length).toBe(3);
    for (const { model, placeAt } of words) {
      for (let image = 0; image < seconds * 60; image++) {
        const { x = 0, size = 1 } = placeAt(image / 60) ?? { size: 0 };
        expect(size === 0 ? 0 : x + size * rightEdge(model)).toBeLessThan(
          EDGE_OF_WINDOW,
        );
      }
    }
  });
});
