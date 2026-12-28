import { PlaceType } from '../../../apis/archive-api';
import { PLACE_TYPES, SLOT_COLORS } from '../place-icon/place-icons';

/** Where the colour of each type ends, from the left. */
const endOf = (type: PlaceType) => `--end-${type}`;

/**
 * The colours of the types side by side, for the styles of a number. Each one ends at its own variable: when the
 * numbers change, these glide, which a browser cannot do between two gradients.
 */
export const STRIPE: Readonly<Record<string, string>> = {
  '--types': `linear-gradient(90deg, ${PLACE_TYPES.map(
    (type) => `${SLOT_COLORS[type]} 0 var(${endOf(type)})`,
  ).join(', ')})`,
  '--types-glide': PLACE_TYPES.map(
    (type) => `${endOf(type)} var(--stripe-time) var(--motion-ease)`,
  ).join(', '),
};

/** Where each colour ends for these places: a type without any place ends where it starts. */
export function stripeEnds(
  types: readonly PlaceType[],
): Record<string, string> {
  let count = 0;
  return Object.fromEntries(
    PLACE_TYPES.map((type) => {
      count += types.filter((other) => other === type).length;
      const end = types.length > 0 ? (count / types.length) * 100 : 0;
      return [endOf(type), `${end.toFixed(1)}%`];
    }),
  );
}

let areKnown = false;

/** Tells the browser that these variables are lengths: otherwise they would jump. */
export function registerStripe() {
  if (areKnown || typeof CSS === 'undefined' || !CSS.registerProperty) {
    return;
  }
  areKnown = true;
  for (const type of PLACE_TYPES) {
    CSS.registerProperty({
      name: endOf(type),
      syntax: '<percentage>',
      inherits: false,
      initialValue: '0%',
    });
  }
}
