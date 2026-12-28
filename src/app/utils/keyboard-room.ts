import { WritableSignal } from '@angular/core';

/** In pixels: less than that is a bar of the browser that comes or goes. */
const SMALLEST_KEYBOARD = 100;

/**
 * Keeps in `room` the pixels that the keyboard of a phone hides at the bottom of the window: it covers what is
 * `fixed` there, whose size does not change. In a browser only; returns what stops it.
 */
export function followKeyboard(room: WritableSignal<number>): () => void {
  const viewport = window.visualViewport;
  if (!viewport) {
    return () => undefined;
  }
  const measure = () => {
    const { height, offsetTop, scale } = viewport;
    const hidden = window.innerHeight - offsetTop - height;
    // Two fingers that enlarge the page hide a part of it too
    const isKeyboard = scale === 1 && hidden >= SMALLEST_KEYBOARD;
    room.set(isKeyboard ? Math.round(hidden) : 0);
  };
  viewport.addEventListener('resize', measure);
  viewport.addEventListener('scroll', measure);
  measure();
  return () => {
    viewport.removeEventListener('resize', measure);
    viewport.removeEventListener('scroll', measure);
  };
}
