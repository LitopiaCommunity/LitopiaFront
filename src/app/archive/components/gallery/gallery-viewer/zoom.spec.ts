import {
  bounded,
  closerScale,
  fitted,
  isInside,
  WHOLE,
  zoomedAt,
} from './zoom';

const STAGE = { width: 1000, height: 500 };
/** A wide picture, shown whole on the stage. */
const WIDE = { width: 1000, height: 400 };

describe('le zoom d’une image', () => {
  it('la montre entière, aussi grande que possible', () => {
    expect(fitted({ width: 200, height: 200 }, STAGE)).toEqual({
      width: 500,
      height: 500,
    });
    expect(fitted({ width: 5000, height: 2000 }, STAGE)).toEqual(WIDE);
  });

  it('garde en place le point visé', () => {
    const point = { x: 200, y: -100 };
    const zoom = zoomedAt(point, WHOLE, 2);
    expect(zoom).toEqual({ scale: 2, x: -200, y: 100 });
    expect(zoomedAt(point, zoom, 1)).toEqual(WHOLE);
  });

  it('ne laisse pas de vide au bord, et revient à l’image entière', () => {
    // 2000 × 800 on a stage of 1000 × 500
    expect(bounded({ scale: 2, x: 900, y: -900 }, WIDE, STAGE)).toEqual({
      scale: 2,
      x: 500,
      y: -150,
    });
    // Still lower than the stage: it stays in the middle
    expect(bounded({ scale: 1.2, x: 0, y: 40 }, WIDE, STAGE).y).toBe(0);
    expect(bounded({ scale: 1.005, x: 30, y: 0 }, WIDE, STAGE)).toEqual(WHOLE);
    expect(bounded({ scale: 50, x: 0, y: 0 }, WIDE, STAGE).scale).toBe(8);
  });

  it('remplit la fenêtre d’une image toute en hauteur', () => {
    expect(closerScale(WIDE, STAGE)).toBe(2.5);
    expect(closerScale({ width: 200, height: 500 }, STAGE)).toBe(5);
  });

  it('sait si un point est sur l’image', () => {
    expect(isInside({ x: 0, y: 190 }, WHOLE, WIDE)).toBe(true);
    expect(isInside({ x: 0, y: 210 }, WHOLE, WIDE)).toBe(false);
    expect(isInside({ x: 0, y: 210 }, { scale: 2, x: 0, y: 0 }, WIDE)).toBe(
      true,
    );
  });
});
