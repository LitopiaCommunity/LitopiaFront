import { listenToStage } from './stage-gestures';

describe('listenToStage', () => {
  let element: HTMLElement;
  let stop: () => void;
  const gestures = {
    drag: vi.fn(),
    release: vi.fn(),
    wheel: vi.fn(() => true),
    pinch: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    element = document.body.appendChild(document.createElement('div'));
    stop = listenToStage(element, gestures);
  });

  afterEach(() => {
    stop();
    element.remove();
  });

  const point = (type: string, clientX: number, pointerId = 1) =>
    (type === 'pointerdown' ? element : window).dispatchEvent(
      new PointerEvent(type, { clientX, clientY: 0, pointerId, bubbles: true }),
    );
  const click = () => {
    const event = new MouseEvent('click', { detail: 1, cancelable: true });
    element.dispatchEvent(event);
    return event;
  };
  const wheel = (init: WheelEventInit, timeStamp = 0) => {
    const event = new WheelEvent('wheel', { cancelable: true, ...init });
    Object.defineProperty(event, 'timeStamp', { value: timeStamp });
    element.dispatchEvent(event);
    return event;
  };

  it('fait glisser le temps, et ce n’est pas un clic', () => {
    point('pointerdown', 100);
    point('pointermove', 160);
    point('pointerup', 160);
    expect(gestures.drag).toHaveBeenCalledWith(60, 0);
    expect(click().defaultPrevented).toBe(true);
  });

  it('pardonne une main qui tremble', () => {
    point('pointerdown', 100);
    point('pointermove', 102);
    point('pointerup', 102);
    expect(gestures.drag).not.toHaveBeenCalled();
    expect(click().defaultPrevented).toBe(false);
  });

  it('approche avec deux doigts', () => {
    point('pointerdown', 100, 1);
    point('pointerdown', 200, 2);
    point('pointermove', 300, 2);
    expect(gestures.pinch).toHaveBeenCalledWith(2, 200);
  });

  it('approche avec la molette, et rend la page quand rien ne bouge', () => {
    expect(wheel({ deltaY: -100 }).defaultPrevented).toBe(true);
    const [[factor]] = gestures.wheel.mock.calls as unknown as [[number]];
    expect(factor).toBeGreaterThan(1);
    gestures.wheel.mockReturnValueOnce(false);
    expect(wheel({ deltaY: 100 }, 1000).defaultPrevented).toBe(false);
  });

  it('ne fait pas descendre la page à la fin d’un même geste', () => {
    wheel({ deltaY: 100 }, 1000);
    gestures.wheel.mockReturnValue(false);
    expect(wheel({ deltaY: 100 }, 1300).defaultPrevented).toBe(true);
    expect(wheel({ deltaY: 100 }, 1600).defaultPrevented).toBe(true);
    expect(wheel({ deltaY: 100 }, 2100).defaultPrevented).toBe(false);
    gestures.wheel.mockReturnValue(true);
  });

  it('arrête le temps lancé dès que la main se pose', () => {
    point('pointerdown', 100);
    expect(gestures.release).toHaveBeenCalledWith(0);
  });

  it('se déplace avec une molette de côté', () => {
    wheel({ deltaX: 40, deltaY: 2 });
    expect(gestures.drag).toHaveBeenCalledWith(-40, 0);
    expect(gestures.wheel).not.toHaveBeenCalled();
  });

  it('n’écoute plus après', () => {
    stop();
    wheel({ deltaY: -100 });
    expect(gestures.wheel).not.toHaveBeenCalled();
  });
});
