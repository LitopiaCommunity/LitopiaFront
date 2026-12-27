import { LiveMap } from './live-map';

describe('LiveMap', () => {
  it('ne laisse vivre qu’une carte', async () => {
    const liveMap = new LiveMap();
    const first = { freeze: vi.fn(async () => undefined) };
    const second = { freeze: vi.fn(async () => undefined) };

    await liveMap.take(first);
    await liveMap.take(first);
    expect(first.freeze).not.toHaveBeenCalled();

    await liveMap.take(second);
    expect(first.freeze).toHaveBeenCalledTimes(1);

    // The first one is already gone: it does not take the place from the second one
    liveMap.release(first);
    expect(liveMap.isTaken).toBe(true);
    liveMap.release(second);
    expect(liveMap.isTaken).toBe(false);
  });
});
