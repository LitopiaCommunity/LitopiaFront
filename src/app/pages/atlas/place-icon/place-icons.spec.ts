import { PlaceType } from '../../../apis/archive-api';
import { PALETTE, PLACE_DRAWINGS } from './place-icon-drawings';
import {
  PLACE_TYPES,
  placeIconImage,
  placeIconLayers,
  SLOT_COLORS,
} from './place-icons';

describe('les icônes des types de lieu', () => {
  it.each(Object.entries(PLACE_DRAWINGS))(
    '%s tient dans son carré, avec plusieurs couleurs connues',
    (type, drawing) => {
      const rows = drawing.trim().split('\n');
      expect(rows).toHaveLength(14);
      expect(rows.every((row) => row.length === 14)).toBe(true);
      const letters = new Set(drawing.replace(/[.\n]/g, ''));
      expect([...letters].every((letter) => letter in PALETTE)).toBe(true);
      // With its outline
      expect(placeIconLayers(type as PlaceType).length).toBeGreaterThan(3);
    },
  );

  it('entourent le dessin d’un trait sombre', () => {
    // The first one is the edge of the slot
    const outline = placeIconLayers('shop')
      .filter(({ color }) => color === PALETTE.K)
      .at(-1)!;
    // Above the first row of the emerald, six dots wide
    expect(outline.path).toContain('M7 2h6v1h-6z');
  });

  it('ont chacune leur case, d’une couleur qui n’est qu’à elle', () => {
    expect(new Set(Object.values(SLOT_COLORS)).size).toBe(PLACE_TYPES.length);
    const [edge, ground] = placeIconLayers('shop');
    expect(edge).toEqual({ color: PALETTE.K, path: 'M0 0h20v20h-20z' });
    expect(ground).toEqual({
      color: SLOT_COLORS.shop,
      path: 'M1 1h18v18h-18z',
    });
  });

  it('montrent un coffre pour un type que le site ne connaît pas encore', () => {
    expect(placeIconImage('phare' as PlaceType)).toBe(placeIconImage('autre'));
  });
});
