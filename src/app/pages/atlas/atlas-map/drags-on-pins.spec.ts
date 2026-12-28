import { moveMapFromPins } from './drags-on-pins';

describe('un doigt posé sur un repère', () => {
  let canvas: HTMLCanvasElement;
  let pin: HTMLElement;
  let onCanvas: ReturnType<typeof vi.fn<(event: PointerEvent) => void>>;

  beforeEach(() => {
    const stage = document.createElement('div');
    canvas = document.createElement('canvas');
    const marker = document.createElement('div');
    marker.className = 'bluemap-marker';
    pin = document.createElement('i');
    marker.append(pin);
    stage.append(canvas, marker);
    moveMapFromPins(stage);
    onCanvas = vi.fn<(event: PointerEvent) => void>();
    canvas.addEventListener('pointerdown', onCanvas);
  });

  const point = (type: string, clientX: number, pointerId = 7) =>
    pin.dispatchEvent(
      new PointerEvent(type, { pointerId, clientX, bubbles: true }),
    );

  it('déplace la carte dès qu’il glisse, une seule fois', () => {
    point('pointerdown', 100);
    point('pointermove', 105);
    expect(onCanvas).not.toHaveBeenCalled();
    point('pointermove', 120);
    point('pointermove', 140);
    expect(onCanvas).toHaveBeenCalledTimes(1);
    expect(onCanvas.mock.calls[0][0]).toMatchObject({
      pointerId: 7,
      clientX: 100,
    });
  });

  it('donne aussi la molette à la carte, sans faire défiler la page', () => {
    const onWheel = vi.fn((event: WheelEvent) => event.preventDefault());
    canvas.addEventListener('wheel', onWheel);
    const wheel = new WheelEvent('wheel', {
      deltaY: 120,
      bubbles: true,
      cancelable: true,
    });
    pin.dispatchEvent(wheel);
    expect(onWheel).toHaveBeenCalledTimes(1);
    expect(onWheel.mock.calls[0][0].deltaY).toBe(120);
    expect(wheel.defaultPrevented).toBe(true);
  });

  it('laisse un appui choisir le lieu', () => {
    point('pointerdown', 100);
    point('pointerup', 101);
    point('pointermove', 300);
    expect(onCanvas).not.toHaveBeenCalled();
  });
});
