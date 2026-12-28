import type { GodPlace } from './stage';

/**
 * Where the pictures of the gods are, in the canvas that covers their row. A god without a picture keeps
 * his rank, with the size of his box.
 */
export function placesIn(row: HTMLElement, canvas: HTMLElement): GodPlace[] {
  return [...row.querySelectorAll('li')].map((pedestal) => {
    const picture = pedestal.querySelector('img') ?? pedestal;
    const { x, y } = offsetIn(row, picture);
    return {
      x: x + picture.offsetWidth / 2 - canvas.offsetLeft,
      bottom: y + picture.offsetHeight - canvas.offsetTop,
      height: picture.offsetHeight,
    };
  });
}

/** Without the transforms: under the mouse, a pedestal can be raised for a moment. */
function offsetIn(row: HTMLElement, element: HTMLElement) {
  let x = 0;
  let y = 0;
  let current: Element | null = element;
  while (current instanceof HTMLElement && current !== row) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent;
  }
  return { x, y };
}
