import {
  between,
  Frame,
  headTowards,
  inDrawing,
  lineAt,
  moved,
  onScreen,
  scaleOf,
  View,
  viewAround,
  WHOLE,
  zoomed,
} from './network-camera';
import { networkOf } from './network-view';
import { LISTS } from '../../../testing/archive/views';

const WIDE: Frame = { width: 900, height: 600 };
const UPRIGHT: Frame = { width: 375, height: 560 };
const { players, ties } = networkOf(LISTS.network);

describe('la caméra du réseau', () => {
  it.each([WIDE, UPRIGHT])('montre tout au départ (%o)', (frame) => {
    for (const player of players) {
      const { x, y } = onScreen(player, WHOLE, frame);
      expect(Math.abs(x)).toBeLessThan(frame.width / 2);
      expect(Math.abs(y)).toBeLessThan(frame.height / 2);
    }
  });

  it('retrouve dans le dessin un point de l’écran', () => {
    const view: View = { x: 300, y: 200, zoom: 2 };
    const point = { x: 40, y: -70 };
    for (const frame of [WIDE, UPRIGHT]) {
      const back = onScreen(inDrawing(point, view, frame), view, frame);
      expect(back.x).toBeCloseTo(point.x);
      expect(back.y).toBeCloseTo(point.y);
    }
  });

  it('garde sous la souris le point que la molette approche', () => {
    const around = { x: 520, y: 330 };
    const next = zoomed(WHOLE, 2, around);
    const before = onScreen(around, WHOLE, WIDE);
    const after = onScreen(around, next, WIDE);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
    expect(zoomed(WHOLE, 0.5, around).zoom).toBe(1);
    expect(zoomed(WHOLE, 100, around).zoom).toBe(4);
  });

  it('ne perd personne dans le vide', () => {
    const { x, y } = moved(WHOLE, 90000, -90000, WIDE);
    expect(x).toBeGreaterThan(0);
    expect(y).toBeLessThan(700);
  });

  it('montre un joueur et tous ceux qu’il connaît, au-dessus de la feuille', () => {
    const someone = { x: 100, y: 100 };
    const friends = [
      { x: 160, y: 130 },
      { x: 90, y: 180 },
    ];
    const covered = 200;
    const view = viewAround(someone, friends, WIDE, covered);
    expect(view.zoom).toBeGreaterThan(1);
    for (const spot of [someone, ...friends]) {
      const { x, y } = onScreen(spot, view, WIDE);
      expect(Math.abs(x)).toBeLessThan(WIDE.width / 2);
      expect(y).toBeGreaterThan(-WIDE.height / 2);
      expect(y).toBeLessThan(WIDE.height / 2 - covered);
    }
    expect(onScreen(someone, view, WIDE).y).toBeCloseTo(-covered / 2);
  });

  it('va d’une vue à l’autre sans détour', () => {
    const to: View = { x: 200, y: 300, zoom: 2 };
    expect(between(WHOLE, to, 0)).toEqual(WHOLE);
    const end = between(WHOLE, to, 1);
    expect(end.x).toBeCloseTo(to.x);
    expect(end.zoom).toBeCloseTo(to.zoom);
  });

  it('dit quel trait est sous la souris', () => {
    const [from, to] = [players[ties[0].from], players[ties[0].to]];
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const lines = [ties[0]];
    const at = onScreen(middle, WHOLE, WIDE);
    expect(lineAt(at, lines, players, WHOLE, WIDE, 6)).toBe(0);
    const beside = { x: at.x + 80, y: at.y + 80 };
    const isFar =
      lineAt(beside, lines, players, WHOLE, WIDE, 1 / scaleOf(WIDE)) === null;
    expect(isFar).toBe(true);
  });

  it('suit les flèches, comme elles sont à l’écran', () => {
    const ranks = players.map((_, rank) => rank);
    for (const frame of [WIDE, UPRIGHT]) {
      const next = headTowards('right', 0, players, ranks, frame);
      if (next !== null) {
        const from = onScreen(players[0], WHOLE, frame);
        expect(onScreen(players[next], WHOLE, frame).x).toBeGreaterThan(from.x);
      }
    }
    expect(headTowards('left', 0, players, [0], WIDE)).toBeNull();
  });
});
