import { placeOf } from '../../../characters/character-places';
import type { CharacterPlace } from '../../../characters/stage';

/**
 * Where the pictures of the gods are, in the canvas that covers their row. A god without a picture keeps
 * his rank, with the size of his pedestal.
 */
export function placesIn(
  scene: HTMLElement,
  canvas: HTMLElement,
): CharacterPlace[] {
  return [...scene.querySelectorAll('li')].map((pedestal) => {
    // Not any picture: the small head that stands for a missing one says nothing of their size
    const picture = pedestal.querySelector<HTMLElement>('img.statue');
    return placeOf(picture ?? pedestal, {
      scene,
      canvas,
      hasPicture: picture !== null,
    });
  });
}
