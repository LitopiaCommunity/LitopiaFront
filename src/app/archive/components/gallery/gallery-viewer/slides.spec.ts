import { jump, slidesOf, step } from './slides';

const START = { position: 0, index: 0, from: null };

describe('la bande des images', () => {
  it('tourne : avant la première vient la dernière', () => {
    expect(slidesOf(START, 5).map(({ index }) => index)).toEqual([
      3, 4, 0, 1, 2,
    ]);
    expect(step(START, -1, 5)).toEqual({
      position: -1,
      index: 4,
      from: { position: 0, index: 0 },
    });
  });

  it('ne bouge pas pour une seule image', () => {
    expect(slidesOf(START, 1)).toEqual([{ position: 0, index: 0 }]);
  });

  it('saute loin en un seul pas, sans remplacer celle qui part', () => {
    const turn = jump(START, 30);
    expect(turn).toMatchObject({ position: 1, index: 30 });
    expect(slidesOf(turn, 40)).toContainEqual({ position: 0, index: 0 });
    expect(slidesOf({ ...turn, from: null }, 40)).toContainEqual({
      position: 0,
      index: 29,
    });
    expect(jump(turn, 2).position).toBe(0);
    // Among other pictures, the same rank is still another one
    expect(jump(turn, 30, 1).position).toBe(2);
  });
});
