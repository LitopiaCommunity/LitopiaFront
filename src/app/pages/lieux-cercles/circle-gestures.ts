/** What the hand does on the circles, in pixels of the window. */
export interface CircleGestures {
  /** The mouse drags the circles, or two fingers. */
  move(dx: number, dy: number): void;
  /**
   * Closer when `factor` is over 1, around the point under the pointer.
   * @returns false when nothing can move any more: the wheel then scrolls the page
   */
  zoom(factor: number, clientX: number, clientY: number): boolean;
}

/** In pixels: a hand that clicks trembles. */
const CLICK_DISTANCE = 5;
const WHEEL_SPEED = 0.0018;
/** Firefox can count in lines. */
const LINE_HEIGHT = 18;

/**
 * Listens to the wheel, to a mouse that drags and to two fingers that pinch. The page still scrolls: with
 * one finger, and with the wheel as long as the visitor has not clicked on the circles.
 * @returns to stop listening
 */
export function listenToGestures(
  element: HTMLElement,
  gestures: CircleGestures,
): () => void {
  const pointers = new Map<number, { x: number; y: number }>();
  let isEngaged = false;
  let travelled = 0;
  const stops: (() => void)[] = [];
  const listen = <Type extends keyof HTMLElementEventMap>(
    target: HTMLElement | Window,
    type: Type,
    react: (event: HTMLElementEventMap[Type]) => void,
    options?: AddEventListenerOptions,
  ) => {
    const listener = react as EventListener;
    target.addEventListener(type, listener, options);
    stops.push(() => target.removeEventListener(type, listener, options));
  };

  const spread = () => {
    const [a, b] = [...pointers.values()];
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  };

  listen(
    element,
    'wheel',
    (event) => {
      // Two fingers that pinch a touchpad come with the control key
      if (!isEngaged && !event.ctrlKey) {
        return;
      }
      const delta =
        event.deltaY *
        (event.deltaMode === event.DOM_DELTA_LINE ? LINE_HEIGHT : 1);
      const speed = WHEEL_SPEED * (event.ctrlKey ? 4 : 1);
      const hasMoved = gestures.zoom(
        Math.exp(-delta * speed),
        event.clientX,
        event.clientY,
      );
      if (hasMoved || event.ctrlKey) {
        event.preventDefault();
      }
    },
    { passive: false },
  );

  listen(element, 'pointerdown', (event) => {
    isEngaged = true;
    travelled = 0;
    if (event.button === 0) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
  });

  // On the window: the mouse can leave the circles while it drags them
  listen(window, 'pointermove', (event) => {
    const from = pointers.get(event.pointerId);
    if (!from) {
      return;
    }
    const to = { x: event.clientX, y: event.clientY };
    if (pointers.size === 2) {
      const before = spread();
      pointers.set(event.pointerId, to);
      const after = spread();
      travelled = Infinity;
      gestures.move(after.x - before.x, after.y - before.y);
      gestures.zoom(after.distance / before.distance, after.x, after.y);
      return;
    }
    travelled += Math.hypot(to.x - from.x, to.y - from.y);
    pointers.set(event.pointerId, to);
    // A single finger scrolls the page
    if (event.pointerType !== 'touch' && travelled > CLICK_DISTANCE) {
      gestures.move(to.x - from.x, to.y - from.y);
    }
  });

  for (const type of ['pointerup', 'pointercancel'] as const) {
    listen(window, type, ({ pointerId }) => pointers.delete(pointerId));
  }
  listen(element, 'pointerleave', () => (isEngaged = false));
  // A link that is dragged would take its address with it
  listen(element, 'dragstart', (event) => event.preventDefault());
  // Before the circles hear it: the end of a drag is not a click. Zero: the keyboard
  listen(
    element,
    'click',
    (event) => {
      if (event.detail > 0 && travelled > CLICK_DISTANCE) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    { capture: true },
  );

  return () => stops.forEach((stop) => stop());
}
