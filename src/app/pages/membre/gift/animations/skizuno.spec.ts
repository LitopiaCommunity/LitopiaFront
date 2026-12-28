import type { PropPlace } from '../../../../characters/animation/story';
import { STORY } from './skizuno';
import { CATCH, DANIEL, heldBy, PIERRICK } from './skizuno-guests';
import { GLASS } from './skizuno-props';

const { props = [], seconds } = STORY.animation;
const glasses = props.filter(({ model, on }) => model === GLASS && !on);

const distance = (from: PropPlace, to: PropPlace) =>
  Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);

describe('L’apéro de Pierrick et Daniel', () => {
  it('laisse la preuve dans les mains des invités : deux verres pour Daniel', () => {
    const moment = CATCH + 0.3;
    const hands = [
      heldBy(PIERRICK, moment),
      heldBy(DANIEL, moment),
      heldBy(DANIEL, moment, -1),
    ];
    expect(glasses).toHaveLength(hands.length);
    glasses.forEach(({ placeAt }, rank) => {
      const place = placeAt(moment) as PropPlace;
      expect(distance(place, hands[rank])).toBeCloseTo(0);
    });
  });

  it('ne fait jamais sauter un verre d’un endroit à un autre', () => {
    const image = 1 / 60;
    for (const { placeAt } of glasses) {
      for (let moment = 0; moment < seconds; moment += image) {
        const from = placeAt(moment);
        const to = placeAt(moment + image);
        if (from && to) {
          expect(distance(from, to)).toBeLessThan(5);
        }
      }
    }
  });
});
