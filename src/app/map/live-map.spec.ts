import { FreezableMap, LiveMap } from './live-map';

/** jsdom has no matchMedia of its own. */
function on(device: 'computer' | 'phone') {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: device === 'computer',
  } as MediaQueryList);
}

function fakeMap(isInSight?: boolean) {
  return {
    freeze: vi.fn(async () => undefined),
    ...(isInSight !== undefined && { isInSight: () => isInSight }),
  } satisfies FreezableMap;
}

describe('LiveMap', () => {
  afterEach(() => vi.restoreAllMocks());

  it('ne laisse vivre qu’une carte sur un téléphone', async () => {
    on('phone');
    const liveMap = new LiveMap();
    const [first, second] = [fakeMap(), fakeMap()];

    await liveMap.take(first);
    await liveMap.take(first);
    expect(first.freeze).not.toHaveBeenCalled();
    expect(liveMap.hasRoom()).toBe(false);

    await liveMap.take(second);
    expect(first.freeze).toHaveBeenCalledTimes(1);

    // The first one is already gone: it does not take the place from the second one
    liveMap.release(first);
    expect(liveMap.hasRoom()).toBe(false);
    liveMap.release(second);
    expect(liveMap.hasRoom()).toBe(true);
  });

  it('en fait vivre quatre sur un ordinateur, puis libère d’abord celles qu’on ne voit pas', async () => {
    on('computer');
    const liveMap = new LiveMap();
    const maps = [true, false, true, false].map(fakeMap);
    for (const map of maps) {
      await liveMap.take(map);
    }
    const frozen = () =>
      maps.flatMap(({ freeze }, index) =>
        freeze.mock.calls.length > 0 ? [index] : [],
      );
    expect(frozen()).toEqual([]);

    expect(liveMap.hasRoom()).toBe(true);
    await liveMap.take(fakeMap());
    expect(frozen()).toEqual([1]);
    await liveMap.take(fakeMap());
    expect(frozen()).toEqual([1, 3]);

    // All are seen: only a click can take the place of the oldest one
    expect(liveMap.hasRoom()).toBe(false);
    await liveMap.take(fakeMap());
    expect(frozen()).toEqual([0, 1, 3]);
  });

  it('attend toutes celles qui partent, même quand on en ouvre trois de suite', async () => {
    on('phone');
    const liveMap = new LiveMap();
    let leave!: () => void;
    const first = {
      freeze: () => new Promise<void>((resolve) => (leave = resolve)),
    };
    await liveMap.take(first);
    void liveMap.take(fakeMap());
    const opened = vi.fn();
    const opening = liveMap.take(fakeMap()).then(opened);
    await new Promise((resolve) => setTimeout(resolve));
    expect(opened).not.toHaveBeenCalled();
    leave();
    await opening;
    expect(opened).toHaveBeenCalled();
  });

  it('se repose tant que la page est couverte', () => {
    const liveMap = new LiveMap();
    const uncover = liveMap.cover();
    const uncoverAgain = liveMap.cover();
    uncover();
    uncover();
    expect(liveMap.isCovered()).toBe(true);
    uncoverAgain();
    expect(liveMap.isCovered()).toBe(false);
  });
});
