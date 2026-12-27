/**
 * Gives the keyboard to the map, or takes it back. The engine listens to the keys from the moment the pointer
 * comes over the map until it is pressed elsewhere: someone who only has a keyboard never gets there, and the
 * others keep moving a map that they have left. It has no method for that, so these two events say it.
 */
export function listenToKeys(container: HTMLElement, isListening: boolean) {
  if (isListening) {
    const canvas = container.querySelector('canvas');
    canvas?.dispatchEvent(new PointerEvent('pointerenter'));
  } else {
    window.dispatchEvent(new PointerEvent('pointerdown'));
  }
}
