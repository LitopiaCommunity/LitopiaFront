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

  it('attend toutes celles qui partent, même quand on en ouvre trois de suite', async () => {
    const liveMap = new LiveMap();
    let leave!: () => void;
    const first = {
      freeze: () => new Promise<void>((resolve) => (leave = resolve)),
    };
    const second = { freeze: async () => undefined };
    const third = { freeze: async () => undefined };
    await liveMap.take(first);
    void liveMap.take(second);
    const opened = vi.fn();
    const opening = liveMap.take(third).then(opened);
    await new Promise((resolve) => setTimeout(resolve));
    expect(opened).not.toHaveBeenCalled();
    leave();
    await opening;
    expect(opened).toHaveBeenCalled();
  });
});
