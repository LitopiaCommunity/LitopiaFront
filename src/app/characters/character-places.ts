import type { CharacterPlace } from './stage';

/**
 * Where the picture of a character is in the canvas, both of them inside `scene`. Without a picture, `box` is
 * what stands for him there.
 */
export function placeOf(
  box: HTMLElement,
  {
    scene,
    canvas,
    hasPicture = true,
  }: { scene: Element | null; canvas: HTMLElement; hasPicture?: boolean },
): CharacterPlace {
  const { x, y } = offsetIn(scene, box);
  const origin = offsetIn(scene, canvas);
  return {
    x: x + box.offsetWidth / 2 - origin.x,
    bottom: y + box.offsetHeight - origin.y,
    height: box.offsetHeight,
    hasPicture,
  };
}

/** Without the transforms: under the mouse, a picture can be raised for a moment. */
function offsetIn(scene: Element | null, element: HTMLElement) {
  let x = 0;
  let y = 0;
  let current: Element | null = element;
  while (current instanceof HTMLElement && current !== scene) {
    x += current.offsetLeft;
    y += current.offsetTop;
    current = current.offsetParent;
  }
  return { x, y };
}
