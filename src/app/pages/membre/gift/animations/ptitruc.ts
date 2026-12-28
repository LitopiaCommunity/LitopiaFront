import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** Ptitruc: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('Ptitruc vous salue'),
  aura: 'glint',
};
