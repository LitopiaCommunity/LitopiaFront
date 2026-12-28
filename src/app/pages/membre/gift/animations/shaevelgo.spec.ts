import {
  blocksAt,
  MILLION,
  onRoad,
  roadLeft,
  START,
  STOPPED,
} from './shaevelgo-journey';
import { pilgrims } from './shaevelgo-pilgrims';

describe('Le million de blocs de Shaevelgo', () => {
  it('compte de plus en plus haut, et cale à un bloc du but', () => {
    expect(blocksAt(START)).toBe(0);
    let last = 0;
    for (let seconds = START; seconds < MILLION; seconds += 1 / 60) {
      expect(blocksAt(seconds)).toBeGreaterThanOrEqual(last);
      last = blocksAt(seconds);
    }
    expect(blocksAt(STOPPED)).toBe(999_999);
    expect(last).toBe(999_999);
    expect(blocksAt(MILLION)).toBe(1_000_000);
  });

  it('arrête la route là où il s’arrête', () => {
    expect(roadLeft(0)).toBeGreaterThan(150);
    expect(roadLeft(STOPPED)).toBeCloseTo(0);
    expect(roadLeft(STOPPED + 1)).toBeCloseTo(0);
    expect(onRoad(0)).toBe(1);
    expect(onRoad(-40)).toBe(0);
  });

  it('trouve deux pèlerins déjà sur place, qui n’étaient pas au départ', () => {
    const parts = pilgrims({ awake: 3, gone: 4.4 });
    expect(parts.every(({ placeAt }) => placeAt(START) === null)).toBe(true);
    expect(parts.every(({ placeAt }) => placeAt(STOPPED) !== null)).toBe(true);
  });
});
