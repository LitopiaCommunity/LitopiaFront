import { CircleGestures, listenToGestures } from './circle-gestures';

function pointer(type: string, init: PointerEventInit = {}) {
  return new PointerEvent(type, {
    ...{ bubbles: true, button: 0, pointerId: 1, pointerType: 'mouse' },
    ...init,
  });
}

describe('les gestes sur les cercles', () => {
  let element: HTMLElement;
  let gestures: { [Name in keyof CircleGestures]: ReturnType<typeof vi.fn> };
  let stop: () => void;

  beforeEach(() => {
    element = document.body.appendChild(document.createElement('div'));
    gestures = { move: vi.fn(), zoom: vi.fn(() => true) };
    stop = listenToGestures(element, gestures as unknown as CircleGestures);
  });

  afterEach(() => {
    stop();
    element.remove();
  });

  const wheel = () => {
    const event = new WheelEvent('wheel', { deltaY: -100, cancelable: true });
    element.dispatchEvent(event);
    return event;
  };

  it('laisse la molette à la page tant que personne n’a cliqué', () => {
    expect(wheel().defaultPrevented).toBe(false);
    expect(gestures.zoom).not.toHaveBeenCalled();

    element.dispatchEvent(pointer('pointerdown'));
    expect(wheel().defaultPrevented).toBe(true);
    expect(gestures.zoom.mock.calls[0][0]).toBeGreaterThan(1);

    // At the end of the zoom, the page scrolls again
    gestures.zoom.mockReturnValue(false);
    expect(wheel().defaultPrevented).toBe(false);
  });

  it('fait glisser à la souris, sans prendre la fin du geste pour un clic', () => {
    const clicked = vi.fn();
    element.addEventListener('click', clicked);
    const click = () =>
      element.dispatchEvent(new MouseEvent('click', { detail: 1 }));

    element.dispatchEvent(pointer('pointerdown', { clientX: 0 }));
    window.dispatchEvent(pointer('pointermove', { clientX: 30 }));
    window.dispatchEvent(pointer('pointerup'));
    click();
    expect(gestures.move).toHaveBeenCalledWith(30, 0);
    expect(clicked).not.toHaveBeenCalled();

    element.dispatchEvent(pointer('pointerdown'));
    window.dispatchEvent(pointer('pointerup'));
    click();
    expect(clicked).toHaveBeenCalledTimes(1);
  });

  it('laisse un seul doigt à la page, et approche avec deux', () => {
    const touch = (id: number, clientX: number) => ({
      pointerId: id,
      clientX,
      pointerType: 'touch',
    });
    element.dispatchEvent(pointer('pointerdown', touch(1, 0)));
    window.dispatchEvent(pointer('pointermove', touch(1, 50)));
    expect(gestures.move).not.toHaveBeenCalled();

    element.dispatchEvent(pointer('pointerdown', touch(2, 150)));
    window.dispatchEvent(pointer('pointermove', touch(2, 250)));
    expect(gestures.zoom.mock.calls[0][0]).toBe(2);
  });
});
