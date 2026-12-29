/**
 * Whose the gestures are:
 * - `shared`: the page scrolls with one finger, and with the wheel once the circles cannot zoom any more;
 * - `circles`: all of them move the circles, that take the whole window;
 * - `page`: none does. A tap or a click is still heard.
 */
export type GestureOwner = 'shared' | 'circles' | 'page';

/** What the hand does on the circles, in pixels of the window. */
export interface CircleGestures {
  /** The mouse drags the circles, or two fingers, or a single one when it does not scroll the page. */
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
/** In milliseconds: at the end of a zoom, the page waits before the wheel scrolls it. */
const WHEEL_PAUSE = 400;

/**
 * Listens to the wheel, to a mouse or a finger that drags and to two fingers that pinch.
 * @param owner read at each gesture
 * @returns to stop listening
 */
export function listenToGestures(
  element: HTMLElement,
  gestures: CircleGestures,
  owner: () => GestureOwner = () => 'shared',
): () => void {
  const pointers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  let lastZoom = -Infinity;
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
      if (owner() === 'page') {
        return;
      }
      const delta =
        event.deltaY *
        (event.deltaMode === event.DOM_DELTA_LINE ? LINE_HEIGHT : 1);
      // Two fingers that pinch a touchpad come with the control key
      const speed = WHEEL_SPEED * (event.ctrlKey ? 4 : 1);
      const hasMoved = gestures.zoom(
        Math.exp(-delta * speed),
        event.clientX,
        event.clientY,
      );
      if (hasMoved) {
        lastZoom = event.timeStamp;
      }
      const isJustDone = event.timeStamp - lastZoom < WHEEL_PAUSE;
      if (isJustDone || event.ctrlKey || owner() === 'circles') {
        event.preventDefault();
      }
    },
    { passive: false },
  );

  listen(element, 'pointerdown', (event) => {
    travelled = 0;
    if (event.button === 0 && owner() !== 'page') {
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
    const isDragging = event.pointerType !== 'touch' || owner() === 'circles';
    if (isDragging && travelled > CLICK_DISTANCE) {
      gestures.move(to.x - from.x, to.y - from.y);
    }
  });

  for (const type of ['pointerup', 'pointercancel'] as const) {
    listen(window, type, ({ pointerId }) => pointers.delete(pointerId));
  }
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
