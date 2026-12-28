import { Keyframe, poseAt } from '../keyframes';
import { isFalling } from '../particles';
import { jump, laugh, spin, strike, turned, walk, wave } from './gestures';
import { ball, cube, grassBlock, lit, moved, scaled } from './models';
import { BRANDISHING, CHEERING } from './poses';
import { shower } from './showers';
import { arc, pulse, sizeBetween } from './timing';
import { carried, standing, thrown } from './tracks';

describe('Les gestes', () => {
  const start: Keyframe = { at: 0, pose: {} };

  it.each<[string, Keyframe[]]>([
    ['sauter', jump(1)],
    ['saluer', wave(1)],
    ['tourner', spin({ from: 1, to: 2 })],
    ['frapper', strike(1, BRANDISHING, { bend: 0.4 })],
    ['rire', laugh(1)],
    ['marcher', walk({ from: 1, steps: 4, endX: 8, turn: 1 })],
  ])('%s : les images clés se suivent', (_, frames) => {
    frames.reduce((before, frame) => {
      expect(frame.at).toBeGreaterThan(before.at);
      return frame;
    }, start);
  });

  it('font sauter haut, puis retomber où il était', () => {
    const frames = [start, ...jump(1, { height: 8, floor: 4 })];
    expect(poseAt(frames, 1.34).y).toBeCloseTo(12);
    expect(poseAt(frames, 1.54).y).toBeCloseTo(4);
  });

  it('font un tour complet, sans le défaire', () => {
    const frames = [start, ...spin({ from: 0.5, to: 1 }, { turns: -1 })];
    expect(poseAt(frames, 1).turn).toBeCloseTo(-2 * Math.PI);
    expect(turned(CHEERING, -1).turn).toBeCloseTo(-2 * Math.PI);
  });

  it('frappent à la seconde dite', () => {
    const frames = [start, ...strike(1, BRANDISHING, { bend: 0.4 })];
    expect(poseAt(frames, 1).bend).toBeCloseTo(0.4);
  });

  it('font marcher jusqu’au bout', () => {
    const frames = [start, ...walk({ from: 0, steps: 5, endX: 9, turn: 1 })];
    expect(poseAt(frames, 9).x).toBeCloseTo(9);
  });
});

describe('Les accessoires', () => {
  it('ne sont là qu’entre deux moments', () => {
    const { placeAt } = standing(
      cube(4, 0xffffff),
      { from: 1, to: 3 },
      {
        x: 5,
        y: 0,
        z: 0,
        size: 2,
      },
    );
    expect(placeAt(0.9)?.size).toBe(0);
    expect(placeAt(2)).toEqual({ x: 5, y: 0, z: 0, size: 2 });
    expect(placeAt(3)?.size).toBeCloseTo(0);
  });

  it('suivent ce qui les porte', () => {
    expect(carried(cube(4, 0), 'left-hand', { from: 0, to: 1 }).on).toBe(
      'left-hand',
    );
  });

  it('volent d’un point à l’autre, en passant plus haut', () => {
    const { placeAt } = thrown(cube(4, 0), {
      from: [0, 20, 0],
      to: [10, 0, 4],
      leaves: 1,
      lands: 2,
      gone: 3,
      height: 12,
      turns: 1,
    });
    expect(placeAt(1)).toMatchObject({ x: 0, y: 20, z: 0 });
    expect(placeAt(1.5)).toMatchObject({ x: 5, y: 22, z: 2, roll: Math.PI });
    expect(placeAt(2.5)).toMatchObject({ x: 10, y: 0, z: 4, size: 1 });
  });

  it('se composent de boîtes', () => {
    expect(ball(8, 0xffffff)).toHaveLength(3);
    expect(lit(grassBlock(8)).every(({ isLit }) => isLit)).toBe(true);
    const [box] = scaled(moved(cube(2, 0), [1, 2, 3]), 2);
    expect(box).toMatchObject({ at: [2, 4, 6], size: [4, 4, 4] });
  });
});

describe('Le rythme', () => {
  it('monte puis redescend', () => {
    expect([1, 1.5, 2].map((at) => arc(at, 1, 2))).toEqual([0, 1, 0]);
    expect([0.5, 1, 1.1].map((at) => pulse(at, 1))).toEqual([
      0,
      1,
      expect.closeTo(0.5),
    ]);
    expect(sizeBetween(1.05, 1, 1.2)).toBeGreaterThanOrEqual(0);
  });

  it('fait pleuvoir de haut ce qui tombe', () => {
    const height = (kind: 'snow' | 'firefly') =>
      shower(kind, { from: 0, to: 1, count: 20 })[0].from[1];
    expect(isFalling('snow')).toBe(true);
    expect(height('snow')).toBeGreaterThan(height('firefly'));
    const all = shower('snow', { from: 0, to: 1, count: 21 });
    expect(all.reduce((sum, { count }) => sum + count, 0)).toBe(21);
  });
});
