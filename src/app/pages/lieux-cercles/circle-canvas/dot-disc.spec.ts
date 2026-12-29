import {
  dashDisc,
  discOf,
  DotGrid,
  fillDisc,
  inside,
  outlineOf,
  paintDisc,
} from './dot-disc';
import { Circle } from '../circle-tree';

const at = (x: number, y: number, r: number) => ({ x, y, r }) as Circle;

function gridOf(width: number, height = width): DotGrid {
  return { dots: new Uint32Array(width * height), width, height };
}

/** One letter by dot: « . » where nothing is painted. */
function drawn({ dots, width, height }: DotGrid): string[] {
  return Array.from({ length: height }, (_, line) =>
    [...dots.slice(line * width, (line + 1) * width)]
      .map((dot) => '.abc'[dot])
      .join(''),
  );
}

describe('les cercles en gros points', () => {
  it('ont des bords en marches, et le jour en haut à gauche', () => {
    const grid = gridOf(7);

    fillDisc(grid, { left: 0, top: 0, size: 7 }, 1, 2);

    expect(drawn(grid)).toEqual([
      '..aaa..',
      '.aaaab.',
      'aaaabbb',
      'aaabbbb',
      'aabbbbb',
      '.bbbbb.',
      '..bbb..',
    ]);
  });

  it('portent des anneaux autour de leur fond', () => {
    const grid = gridOf(6);

    paintDisc(
      grid,
      { left: 0, top: 0, size: 6 },
      [{ width: 1, lit: 1, shade: 1 }],
      3,
    );

    expect(drawn(grid)).toEqual([
      '.aaaa.',
      'aaccaa',
      'acccca',
      'acccca',
      'aaccaa',
      '.aaaa.',
    ]);
  });

  it('s’arrêtent aux bords du dessin', () => {
    const grid = gridOf(4);

    fillDisc(grid, { left: -10, top: -10, size: 24 }, 1);
    dashDisc(grid, { left: -3, top: 1, size: 9 }, 2, 2);
    fillDisc(grid, { left: 9, top: 9, size: 5 }, 3);

    expect(drawn(grid).join('')).toMatch(/^[ab]{16}$/);
  });

  it('gardent leur centre quand un anneau est retiré', () => {
    const grid = gridOf(20);
    const disc = { left: 0, top: 0, size: 20 };

    dashDisc(grid, disc, 2, 1);

    const { left, size } = inside(disc, 2);
    expect(left + size / 2).toBe(10);
    const dashes = drawn(grid).join('');
    expect(dashes).toContain('a');
    // Nothing in the middle, and gaps on the ring
    expect(drawn(grid)[10].slice(2, 18)).toBe('.'.repeat(16));
    expect(dashes.match(/a/g)!.length).toBeLessThan(20 * 20 - 16 * 16);
  });

  it('ont la même forme où qu’ils soient, et jamais moins d’un point', () => {
    expect(discOf(at(10.3, 20.4, 2), 1).size).toBe(4);
    expect(discOf(at(99.9, 5.1, 2), 1).size).toBe(4);
    expect(discOf(at(5, 5, 0.1), 1).size).toBe(1);
  });

  it('découpent une photo avec les mêmes marches', () => {
    expect(outlineOf(2)).toMatch(/^M1 0L1 0\.5L.*Z$/);
    expect(outlineOf(9)).not.toContain('NaN');
  });
});
