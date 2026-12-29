import {
  CircleGestures,
  GestureOwner,
  listenToGestures,
} from './circle-gestures';

function pointer(type: string, init: PointerEventInit = {}) {
  return new PointerEvent(type, {
    ...{ bubbles: true, button: 0, pointerId: 1, pointerType: 'mouse' },
    ...init,
  });
}

describe('les gestes sur les cercles', () => {
  let element: HTMLElement;
  let gestures: { [Name in keyof CircleGestures]: ReturnType<typeof vi.fn> };
  let owner: GestureOwner;
  let stop: () => void;

  beforeEach(() => {
    element = document.body.appendChild(document.createElement('div'));
    gestures = { move: vi.fn(), zoom: vi.fn(() => true) };
    owner = 'shared';
    stop = listenToGestures(
      element,
      gestures as unknown as CircleGestures,
      () => owner,
    );
  });

  afterEach(() => {
    stop();
    element.remove();
  });

  const wheel = (timeStamp = 0) => {
    const event = new WheelEvent('wheel', { deltaY: -100, cancelable: true });
    Object.defineProperty(event, 'timeStamp', { value: timeStamp });
    element.dispatchEvent(event);
    return event;
  };

  it('approche avec la molette, sans un clic avant', () => {
    expect(wheel().defaultPrevented).toBe(true);
    expect(gestures.zoom.mock.calls[0][0]).toBeGreaterThan(1);
  });

  it('rend la molette à la page au bout du zoom, après une pause', () => {
    wheel(1000);
    gestures.zoom.mockReturnValue(false);
    expect(wheel(1300).defaultPrevented).toBe(true);
    // Even when the wheel has not stopped
    expect(wheel(1500).defaultPrevented).toBe(false);
  });

  it('laisse la molette à la page quand le zoom est déjà au bout', () => {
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

  it('donne tout aux cercles quand ils ont la fenêtre', () => {
    owner = 'circles';
    const finger = { pointerId: 1, pointerType: 'touch' };
    element.dispatchEvent(pointer('pointerdown', { ...finger, clientY: 0 }));
    window.dispatchEvent(pointer('pointermove', { ...finger, clientY: 40 }));
    expect(gestures.move).toHaveBeenCalledWith(0, 40);

    // Without a click before, and even at the end of the zoom
    gestures.zoom.mockReturnValue(false);
    expect(wheel().defaultPrevented).toBe(true);
    expect(gestures.zoom).toHaveBeenCalledTimes(1);
  });

  it('laisse tout à la page quand ils ne sont qu’une image', () => {
    owner = 'page';
    element.dispatchEvent(pointer('pointerdown', { clientX: 0 }));
    window.dispatchEvent(pointer('pointermove', { clientX: 60 }));
    expect(wheel().defaultPrevented).toBe(false);
    expect(gestures.move).not.toHaveBeenCalled();
    expect(gestures.zoom).not.toHaveBeenCalled();
  });
});
