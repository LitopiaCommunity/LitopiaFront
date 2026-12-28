import { STORY } from './shaevelgo';
import {
  blocksAt,
  MILLION,
  onRoad,
  roadLeft,
  START,
  STOPPED,
} from './shaevelgo-journey';
import { pilgrims } from './shaevelgo-pilgrims';
import { COUNTER_CASE } from './shaevelgo-props';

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

  it('laisse le million à sa pleine taille, le temps de le lire', () => {
    const [{ placeAt }] = STORY.animation.props!.filter(
      ({ model }) => model === COUNTER_CASE,
    );
    const sizeAt = (seconds: number) => placeAt(seconds)?.size ?? 0;
    // Before the million, nothing gives it away
    expect(sizeAt(MILLION - 0.01)).toBeCloseTo(sizeAt(STOPPED));
    expect(sizeAt(MILLION + 0.12)).toBeGreaterThan(sizeAt(STOPPED));
    expect(sizeAt(MILLION + 0.35)).toBeCloseTo(sizeAt(MILLION + 0.12));
  });

  it('arrête la route là où il s’arrête', () => {
    expect(roadLeft(0)).toBeGreaterThan(150);
    expect(roadLeft(STOPPED)).toBeCloseTo(0);
    expect(roadLeft(STOPPED + 1)).toBeCloseTo(0);
    expect(onRoad(0)).toBe(1);
    expect(onRoad(-40)).toBe(0);
  });

  it('trouve deux pèlerins déjà sur place, qui n’étaient pas au départ', () => {
    const parts = pilgrims({ thud: 3, up: 3.3 });
    expect(parts.every(({ placeAt }) => placeAt(START) === null)).toBe(true);
    expect(parts.every(({ placeAt }) => placeAt(STOPPED) !== null)).toBe(true);
  });

  it('range toute la scène avant la fin', () => {
    const { props, seconds } = STORY.animation;
    const left = props!.filter(({ placeAt }) => {
      const place = placeAt(seconds - 0.05);
      return place !== null && place.size !== 0;
    });
    expect(left).toEqual([]);
  });
});
