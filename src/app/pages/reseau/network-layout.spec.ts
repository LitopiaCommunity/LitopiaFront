import { distanceToLine, Link, placeHeads } from './network-layout';

const BOX = { width: 1000, height: 700 };

/** Sixty invented players: a few know many others, most of them know one. */
const HEADS = Array.from({ length: 60 }, (_, rank) => ({
  size: rank < 5 ? 60 : 28,
}));
const LINKS: Link[] = HEADS.flatMap((_, rank) =>
  rank === 0
    ? []
    : [
        { from: rank, to: rank % 5 },
        { from: rank, to: (rank * 7) % 11 },
      ].filter(({ from, to }) => from !== to),
);

describe('la place des têtes dans le réseau', () => {
  const spots = placeHeads(HEADS, LINKS, BOX);

  it('est toujours la même', () => {
    expect(placeHeads(HEADS, LINKS, BOX)).toEqual(spots);
  });

  it('ne pose aucune tête sur une autre, ni hors du dessin', () => {
    const covered = spots.flatMap((one, i) =>
      spots.slice(i + 1).filter((other, k) => {
        const room = (HEADS[i].size + HEADS[i + 1 + k].size) / 2;
        return (
          Math.abs(one.x - other.x) < room && Math.abs(one.y - other.y) < room
        );
      }),
    );
    expect(covered).toEqual([]);
    spots.forEach(({ x, y }, i) => {
      const half = HEADS[i].size / 2;
      expect(x).toBeGreaterThanOrEqual(half);
      expect(x).toBeLessThanOrEqual(BOX.width - half);
      expect(y).toBeGreaterThanOrEqual(half);
      expect(y).toBeLessThanOrEqual(BOX.height - half);
    });
  });

  it('rapproche ceux qui sont liés', () => {
    const far = (i: number, j: number) =>
      Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y);
    const mean = (values: number[]) =>
      values.reduce((sum, value) => sum + value, 0) / values.length;
    const linked = mean(LINKS.map(({ from, to }) => far(from, to)));
    const all = mean(spots.flatMap((_, i) => spots.map((_, j) => far(i, j))));
    expect(linked).toBeLessThan(all * 0.8);
  });

  it('se passe de tout le monde', () => {
    expect(placeHeads([], [], BOX)).toEqual([]);
    expect(placeHeads([{ size: 30 }], [], BOX)).toHaveLength(1);
  });

  it('mesure la distance à un trait, et pas au-delà de ses bouts', () => {
    const from = { x: 0, y: 0 };
    const to = { x: 10, y: 0 };
    expect(distanceToLine({ x: 5, y: 3 }, from, to)).toBe(3);
    expect(distanceToLine({ x: 14, y: 3 }, from, to)).toBe(5);
  });
});
