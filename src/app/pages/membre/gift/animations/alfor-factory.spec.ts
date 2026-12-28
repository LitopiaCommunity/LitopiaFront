import {
  CAGE_FALLS_FROM,
  CAGE_LANDS,
  FACTORY_LEAVES,
  FIRST_VRM,
  FULL_THROTTLE,
  handlebarAt,
  hangingFromTheBar,
  LETS_GO,
  onFactory,
  partOfFactory,
  residentAt,
  SECOND_VRM,
  standingAtTheBar,
  throttle,
} from './alfor-factory';

describe('L’usine d’Alfor', () => {
  it('rugit de plus en plus fort, puis se tait', () => {
    const roars = [FIRST_VRM, SECOND_VRM, FULL_THROTTLE + 0.1].map(throttle);
    expect(roars).toEqual([...roars].sort((a, b) => a - b));
    expect(roars[2]).toBeCloseTo(1);
    expect(throttle(LETS_GO + 0.3)).toBeCloseTo(0);
  });

  it('se cabre à plein gaz, et retombe à plat', () => {
    expect(onFactory([-14, 0, 0], FULL_THROTTLE + 0.5).y).toBeGreaterThan(3);
    expect(onFactory([-14, 0, 0], LETS_GO + 0.1).y).toBeCloseTo(0);
  });

  it('tombe du ciel morceau par morceau, et s’en va', () => {
    const cage = partOfFactory(CAGE_LANDS, CAGE_FALLS_FROM);
    expect(cage(CAGE_LANDS - 0.1).y).toBeGreaterThan(10);
    expect(cage(CAGE_LANDS).y).toBeCloseTo(0);
    expect(cage(FACTORY_LEAVES).size).toBeCloseTo(0);
  });

  it('cache son habitant entre deux coups de gaz', () => {
    expect(residentAt(SECOND_VRM - 0.1).y).toBeLessThan(
      residentAt(FIRST_VRM + 0.15).y,
    );
  });

  it('garde Alfor les pieds au sol, puis à portée de guidon', () => {
    expect(standingAtTheBar({ bend: 0.4 }, FIRST_VRM - 0.5).y).toBe(0);
    const riding = FULL_THROTTLE + 0.5;
    const { x, y, lean } = hangingFromTheBar({ lean: -1 }, -Math.PI, riding);
    const bar = handlebarAt(riding);
    // Arms straight above his head: 12 for the legs, 10 for the chest, 9 for the arms
    expect(x - 31 * Math.sin(lean)).toBeCloseTo(bar.x);
    expect(y + 31 * Math.cos(lean)).toBeCloseTo(bar.y);
  });
});
