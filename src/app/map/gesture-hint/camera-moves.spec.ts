import { onceCameraMoves } from './camera-moves';

describe('le premier déplacement de la caméra', () => {
  let frame: HTMLElement;
  let canvas: HTMLCanvasElement;
  let onMove: ReturnType<typeof vi.fn<() => void>>;
  let stop: () => void;

  beforeEach(() => {
    frame = document.createElement('div');
    canvas = document.createElement('canvas');
    frame.append(canvas, document.createElement('select'));
    document.body.append(frame);
    onMove = vi.fn<() => void>();
    stop = onceCameraMoves(frame, onMove);
  });

  afterEach(() => {
    stop();
    frame.remove();
  });

  function point(type: string, x: number, pointerId = 1, target = canvas) {
    target.dispatchEvent(
      new PointerEvent(type, { pointerId, clientX: x, bubbles: true }),
    );
  }

  const press = (code: string, target: EventTarget = document.body) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));

  it('est un glissé, une seule fois', () => {
    point('pointerdown', 100);
    point('pointermove', 104);
    expect(onMove).not.toHaveBeenCalled();
    point('pointermove', 120);
    point('pointermove', 140);
    expect(onMove).toHaveBeenCalledTimes(1);
  });

  it('est aussi un pincement, dont un seul doigt bouge', () => {
    point('pointerdown', 100, 1);
    point('pointerdown', 200, 2);
    point('pointermove', 240, 2);
    expect(onMove).toHaveBeenCalledTimes(1);
  });

  it('n’est ni un appui, ni un survol', () => {
    point('pointerdown', 100);
    point('pointerup', 100);
    point('pointermove', 300);
    expect(onMove).not.toHaveBeenCalled();
  });

  it('est la molette, ou une touche qui déplace la carte', () => {
    canvas.dispatchEvent(new WheelEvent('wheel', { bubbles: true }));
    expect(onMove).toHaveBeenCalledTimes(1);

    stop = onceCameraMoves(frame, onMove);
    press('KeyB');
    press('ArrowDown', frame.querySelector('select')!);
    expect(onMove).toHaveBeenCalledTimes(1);
    press('ArrowDown');
    expect(onMove).toHaveBeenCalledTimes(2);
  });
});
