import { PLACE_TYPES } from '../place-icon/place-icons';
import { STRIPE, stripeEnds } from './pin-stripe';

describe('la bande de couleurs d’un nombre', () => {
  it('donne à chaque type une largeur selon son nombre de lieux', () => {
    const ends = stripeEnds(['ferme', 'base', 'base', 'base']);
    const widths = PLACE_TYPES.map((type, index) => {
      const before = PLACE_TYPES[index - 1];
      const start = before ? parseFloat(ends[`--end-${before}`]) : 0;
      return [type, parseFloat(ends[`--end-${type}`]) - start] as const;
    }).filter(([, width]) => width > 0);
    expect(new Map(widths)).toEqual(
      new Map([
        ['base', 75],
        ['ferme', 25],
      ]),
    );
    expect(ends[`--end-${PLACE_TYPES.at(-1)}`]).toBe('100.0%');
  });

  it('a la place de tous les types, pour glisser de l’un à l’autre', () => {
    for (const type of PLACE_TYPES) {
      expect(STRIPE['--types']).toContain(`var(--end-${type})`);
      expect(STRIPE['--types-glide']).toContain(`--end-${type} `);
    }
  });
});
