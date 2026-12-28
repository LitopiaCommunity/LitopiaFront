import { PlaceType } from '../../../apis/archive-api';
import { PALETTE, PLACE_DRAWINGS } from './place-icon-drawings';
import { placeIconImage, placeIconLayers } from './place-icons';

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
    const outline = placeIconLayers('shop').find(
      ({ color }) => color === PALETTE.K,
    )!;
    // Above the first row of the emerald, six dots wide
    expect(outline.path).toContain('M5 0h6v1h-6z');
  });

  it('montrent un coffre pour un type que le site ne connaît pas encore', () => {
    expect(placeIconImage('phare' as PlaceType)).toBe(placeIconImage('autre'));
  });
});
