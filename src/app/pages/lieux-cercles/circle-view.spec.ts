import { Circle, SIDE } from './circle-tree';
import {
  aimedAt,
  circleAround,
  closestTo,
  flight,
  moved,
  neighbour,
  reframed,
  View,
  viewOf,
  zoomed,
} from './circle-view';

function circle(
  id: string,
  [x, y, r]: [number, number, number],
  children: Circle[] = [],
): Circle {
  const made = {
    ...{ id, x, y, r, children, name: id, parent: null, depth: 0 },
  } as unknown as Circle;
  children.forEach((child) => (child.parent = made));
  return made;
}

const house = circle('maison', [200, 200, 5]);
const farm = circle('ferme', [260, 210, 5]);
const mill = circle('moulin', [205, 260, 5]);
const town = circle('ville', [230, 230, 80], [house, farm, mill]);
const season = circle('saison', [250, 250, 200], [town]);
const root = circle('', [500, 500, 500], [season]);

describe('la vue sur les cercles', () => {
  it('vole d’une vue à l’autre en prenant du recul', () => {
    const from: View = { x: 100, y: 100, width: 50 };
    const to: View = { x: 900, y: 500, width: 80 };
    const at = flight(from, to);

    expect(at(0).x).toBeCloseTo(from.x);
    expect(at(0).width).toBeCloseTo(from.width);
    expect(at(0.999).x).toBeCloseTo(to.x, 0);
    expect(at(1)).toEqual(to);
    expect(at(0.5).width).toBeGreaterThan(300);
  });

  it('approche sur place sans détour', () => {
    const at = flight({ x: 5, y: 5, width: 100 }, { x: 5, y: 5, width: 25 });

    expect(at(0.5)).toEqual({ x: 5, y: 5, width: 50 });
  });

  it('approche autour du point visé, entre deux limites', () => {
    const view: View = { x: 500, y: 500, width: 400 };
    const closer = zoomed(view, 2, { x: 600, y: 500 }, 5);

    expect(closer).toEqual({ x: 550, y: 500, width: 200 });
    expect(zoomed(view, 1e6, { x: 500, y: 500 }, 5).width).toBe(20);
    expect(zoomed(view, 1e-6, { x: 500, y: 500 }, 5).width).toBe(SIDE * 1.25);
  });

  it('ne se perd pas hors du grand cercle', () => {
    const { x, y } = moved({ x: 500, y: 500, width: 100 }, 5000, 0);

    expect([x, y]).toEqual([1000, 500]);
  });

  it('sait ce qui remplit l’écran', () => {
    expect(circleAround(root, viewOf(root))).toBe(root);
    expect(circleAround(root, viewOf(season))).toBe(season);
    expect(circleAround(root, viewOf(town))).toBe(town);
  });

  it('vise la saison tant que la maison n’est qu’un point', () => {
    const isLarge = ({ r }: Circle) => r > 100;

    expect(aimedAt(house, root, isLarge)).toBe(season);
    expect(aimedAt(house, season, isLarge)).toBe(town);
    expect(aimedAt(house, root, () => true)).toBe(house);
    expect(aimedAt(season, season, isLarge)).toBe(season);
  });

  it('comprend un doigt posé juste à côté d’un petit cercle', () => {
    const inside = [house, farm, mill];

    expect(closestTo(inside, { x: 208, y: 200 }, 10)).toBe(house);
    expect(closestTo(inside, { x: 230, y: 230 }, 10)).toBeNull();
  });

  it('laisse les cercles où ils sont quand leur cadre change', () => {
    const before: View = { x: 500, y: 500, width: 400 };
    // 100 pixels less at the bottom: the centre goes up by 50, and the square is as wide as before
    const after = reframed(before, 0, -50, 400, 400);
    expect(after).toEqual({ x: 500, y: 450, width: 400 });
    // The scale stays the same in a smaller square
    expect(reframed(before, 0, 0, 400, 200).width).toBe(200);
  });

  it('passe au voisin du côté de la flèche', () => {
    expect(neighbour(house, 'right')).toBe(farm);
    expect(neighbour(house, 'down')).toBe(mill);
    expect(neighbour(house, 'left')).toBeNull();
    expect(neighbour(season, 'up')).toBeNull();
  });
});
