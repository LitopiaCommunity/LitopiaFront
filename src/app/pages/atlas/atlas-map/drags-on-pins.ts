/** In pixels: closer to where it was put down, a finger or a mouse chooses the pin. */
const TAP = 8;

/**
 * The engine only follows what is put down on its canvas: on a phone, a finger lands on a pin half of the time,
 * and the map would not move. Once it has gone farther than a tap, the pin hands it over to the map. The wheel
 * of a mouse goes there at once.
 */
export function moveMapFromPins(stage: HTMLElement) {
  const starts = new Map<number, PointerEvent>();
  const options = { capture: true, passive: true };
  const isOnPin = ({ target }: Event) =>
    target instanceof Element && !!target.closest('.bluemap-marker');

  stage.addEventListener(
    'pointerdown',
    (event) => {
      // The finger of an old gesture may never have been lifted here
      starts.delete(event.pointerId);
      if (isOnPin(event)) {
        starts.set(event.pointerId, event);
      }
    },
    options,
  );
  stage.addEventListener(
    'pointermove',
    (event) => {
      const start = starts.get(event.pointerId);
      const canvas = stage.querySelector('canvas');
      if (!start || !canvas) {
        return;
      }
      const { clientX, clientY } = event;
      const x = clientX - start.clientX;
      const y = clientY - start.clientY;
      if (Math.hypot(x, y) > TAP) {
        starts.delete(event.pointerId);
        // The engine captures the pointer: what follows goes to the canvas, and the pin is not chosen
        canvas.dispatchEvent(copyOf(start));
      }
    },
    options,
  );
  stage.addEventListener(
    'wheel',
    (event) => {
      const canvas = stage.querySelector('canvas');
      if (!canvas || !isOnPin(event)) {
        return;
      }
      const { deltaX, deltaY, deltaMode, clientX, clientY } = event;
      const isFree = canvas.dispatchEvent(
        new WheelEvent('wheel', {
          bubbles: true,
          cancelable: true,
          deltaX,
          deltaY,
          deltaMode,
          clientX,
          clientY,
        }),
      );
      // The map has taken it: the page does not scroll too
      if (!isFree) {
        event.preventDefault();
      }
    },
    { capture: true, passive: false },
  );
  for (const end of ['pointerup', 'pointercancel'] as const) {
    stage.addEventListener(
      end,
      ({ pointerId }) => starts.delete(pointerId),
      options,
    );
  }
}

/** The events of the browser cannot be sent twice. */
function copyOf({
  type,
  pointerId,
  pointerType,
  isPrimary,
  button,
  buttons,
  clientX,
  clientY,
}: PointerEvent): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    pointerId,
    pointerType,
    isPrimary,
    button,
    buttons,
    clientX,
    clientY,
  });
}
