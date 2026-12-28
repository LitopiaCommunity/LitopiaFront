/** What the hand does over the time, in pixels of the window. */
export interface StageGestures {
  /** The mouse or a finger takes the time with it. */
  drag(dx: number, dy: number): void;
  /** The hand lets go: its last speed, in pixels per millisecond. */
  release(speed: number): void;
  /**
   * The wheel: closer when `factor` is over 1, around the point under the pointer.
   * @returns false when it cannot move any more: the next turn of the wheel then scrolls the page
   */
  wheel(factor: number, clientX: number): boolean;
  /** Two fingers: the time follows them at once. */
  pinch(factor: number, clientX: number): void;
}

/** In pixels: a hand that clicks trembles. */
const CLICK_DISTANCE = 5;
const WHEEL_SPEED = 0.0022;
/** Two fingers that pinch a touchpad send much smaller steps. */
const TOUCHPAD_SPEED = 0.01;
/** Firefox can count in lines. */
const LINE_HEIGHT = 18;
/** In milliseconds: a hand that has stopped before letting go does not throw. */
const STILL = 80;
/** In milliseconds: after that, the wheel starts another gesture. */
const WHEEL_PAUSE = 400;

/**
 * Listens to the wheel, to a mouse or a finger that drags and to two fingers that pinch. The style of the
 * element lets a finger scroll up and down (touch-action: pan-y).
 * @returns to stop listening
 */
export function listenToStage(
  element: HTMLElement,
  gestures: StageGestures,
): () => void {
  const pointers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  let speed = 0;
  let lastMove = 0;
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

  listen(
    element,
    'wheel',
    (event) => {
      const unit = event.deltaMode === event.DOM_DELTA_LINE ? LINE_HEIGHT : 1;
      const isAcross =
        event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (isAcross && !event.ctrlKey) {
        event.preventDefault();
        gestures.drag(-(event.deltaX || event.deltaY) * unit, 0);
        return;
      }
      const speedOfWheel = event.ctrlKey ? TOUCHPAD_SPEED : WHEEL_SPEED;
      const hasMoved = gestures.wheel(
        Math.exp(-event.deltaY * unit * speedOfWheel),
        event.clientX,
      );
      // At the end of a zoom, the same gesture does not go on with the page
      const isGoingOn = event.timeStamp - lastZoom < WHEEL_PAUSE;
      if (hasMoved || isGoingOn) {
        lastZoom = event.timeStamp;
      }
      if (hasMoved || isGoingOn || event.ctrlKey) {
        event.preventDefault();
      }
    },
    { passive: false },
  );

  listen(element, 'pointerdown', (event) => {
    if (event.button !== 0) {
      return;
    }
    if (pointers.size === 0) {
      travelled = 0;
    }
    speed = 0;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // What was thrown stops under the hand
    gestures.release(0);
  });

  // On the window: the mouse can leave the time while it drags it
  listen(window, 'pointermove', (event) => {
    const from = pointers.get(event.pointerId);
    if (!from) {
      return;
    }
    const to = { x: event.clientX, y: event.clientY };
    const before = spread(pointers);
    pointers.set(event.pointerId, to);
    if (pointers.size === 2) {
      const after = spread(pointers);
      travelled = Infinity;
      gestures.drag(after.x - before.x, 0);
      gestures.pinch(after.distance / before.distance, after.x);
      return;
    }
    travelled += Math.hypot(to.x - from.x, to.y - from.y);
    if (travelled > CLICK_DISTANCE) {
      const time = Math.max(1, event.timeStamp - lastMove);
      speed = 0.6 * speed + 0.4 * ((to.x - from.x) / time);
      gestures.drag(to.x - from.x, to.y - from.y);
    }
    lastMove = event.timeStamp;
  });

  for (const type of ['pointerup', 'pointercancel'] as const) {
    listen(window, type, ({ pointerId, timeStamp }) => {
      const wasDragging = pointers.delete(pointerId);
      if (
        wasDragging &&
        pointers.size === 0 &&
        type === 'pointerup' &&
        travelled > CLICK_DISTANCE &&
        travelled < Infinity &&
        timeStamp - lastMove < STILL
      ) {
        gestures.release(speed);
      }
    });
  }
  // A link that is dragged would take its address with it
  listen(element, 'dragstart', (event) => event.preventDefault());
  // Before the events hear it: the end of a drag is not a click. Zero: the keyboard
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

/** The middle of the fingers, and how far they are from each other. */
function spread(pointers: ReadonlyMap<number, { x: number; y: number }>) {
  const [one, other = one] = [...pointers.values()];
  return {
    x: (one.x + other.x) / 2,
    distance: Math.max(1, Math.hypot(one.x - other.x, one.y - other.y)),
  };
}
