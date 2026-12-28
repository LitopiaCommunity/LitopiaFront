import type { GodPlace } from './stage';

/**
 * Where the pictures of the gods are, in the canvas that covers their row. A god without a picture keeps
 * his rank, with the size of his pedestal.
 */
export function placesIn(row: HTMLElement, canvas: HTMLElement): GodPlace[] {
  return [...row.querySelectorAll('li')].map((pedestal) => {
    // Not any picture: the small head that stands for a missing one says nothing of their size
    const picture = pedestal.querySelector<HTMLElement>('img.statue');
    const box = picture ?? pedestal;
    const { x, y } = offsetIn(row, box);
    return {
      x: x + box.offsetWidth / 2 - canvas.offsetLeft,
      bottom: y + box.offsetHeight - canvas.offsetTop,
      height: box.offsetHeight,
      hasPicture: picture !== null,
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
