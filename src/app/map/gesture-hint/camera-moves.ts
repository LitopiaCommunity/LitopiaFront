import {
  filter,
  fromEvent,
  map,
  merge,
  switchMap,
  take,
  takeUntil,
} from 'rxjs';

/** In pixels: closer to where it was put down, a finger or a mouse only taps. */
const TAP = 8;
/** Those of the engine that move, turn or bring the camera closer. */
const KEYS =
  /^(Arrow(Up|Down|Left|Right)|Key[WASD]|Page(Up|Down)|Numpad(Add|Subtract)|Insert|Home)$/;

/**
 * Calls once the visitor himself has moved the camera of the map in this frame: he has dragged it, with one or
 * two fingers or a mouse, turned the wheel or pressed a key. Not on a tap, nor when the camera flies by itself.
 * Returns how to stop listening.
 */
export function onceCameraMoves(
  frame: HTMLElement,
  onMove: () => void,
): () => void {
  const pointer = (type: string) =>
    fromEvent<PointerEvent>(frame, type, LISTENING);

  // With two fingers, the second one is followed: a pinch moves both
  const drags = pointer('pointerdown').pipe(
    filter(({ target }) => isMap(target)),
    switchMap((start) =>
      pointer('pointermove').pipe(
        filter(({ pointerId }) => pointerId === start.pointerId),
        filter(({ clientX, clientY }) => {
          const x = clientX - start.clientX;
          const y = clientY - start.clientY;
          return Math.hypot(x, y) > TAP;
        }),
        takeUntil(merge(pointer('pointerup'), pointer('pointercancel'))),
      ),
    ),
  );
  const wheel = fromEvent(frame, 'wheel', LISTENING).pipe(
    filter(({ target }) => isMap(target)),
  );
  // On the document: a click on the map leaves the focus nowhere
  const keys = fromEvent<KeyboardEvent>(document, 'keydown', LISTENING).pipe(
    filter(({ code, target }) => KEYS.test(code) && isOnMap(target, frame)),
  );

  const moves = merge(drags, wheel, keys)
    .pipe(
      take(1),
      map(() => undefined),
    )
    .subscribe(onMove);
  return () => moves.unsubscribe();
}

/** Before the engine, which keeps some of them for itself. */
const LISTENING = { capture: true, passive: true };

function isMap(target: EventTarget | null): boolean {
  return target instanceof HTMLCanvasElement;
}

function isOnMap(target: EventTarget | null, frame: HTMLElement): boolean {
  const isField =
    target instanceof HTMLInputElement || target instanceof HTMLSelectElement;
  return (
    !isField && (target === document.body || frame.contains(target as Node))
  );
}
